import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import { z } from 'zod';
import { prisma } from '../../infrastructure/prisma.js';
import { env } from '../../config/env.js';
import { authLoginLimiter } from '../../middlewares/rateLimit.js';
import {
  requireAuth,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  signSessionToken,
} from '../../middlewares/auth.js';
import { issueCsrfToken, verifyCsrfForMutations } from '../../middlewares/security.js';
import { writeAuditLog } from '../audit/audit.service.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  totpCode: z.string().optional(),
});

authRouter.post('/login', authLoginLimiter, async (req, res, next) => {
  try {
    const { email, password, totpCode } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

    if (!user) {
      await writeAuditLog({
        actorEmail: email,
        action: 'AUTH_LOGIN_FAILED_UNKNOWN',
        entityType: 'User',
        req,
      });
      res.status(401).json({ error: 'Identifiants invalides.' });
      return;
    }

    if (user.isSuspended) {
      res.status(403).json({ error: 'Compte suspendu par l’administrateur technique.' });
      return;
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      res.status(429).json({
        error: 'Compte temporairement verrouille suite a plusieurs echecs. Reessayez plus tard.',
      });
      return;
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      const nextAttempts = user.failedLoginAttempts + 1;
      const shouldLock = nextAttempts >= 5;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextAttempts,
          lockedUntil: shouldLock ? new Date(Date.now() + 15 * 60_000) : null,
        },
      });
      await writeAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: shouldLock ? 'AUTH_ACCOUNT_LOCKED' : 'AUTH_LOGIN_FAILED',
        entityType: 'User',
        entityId: user.id,
        req,
      });
      res.status(401).json({ error: 'Identifiants invalides.' });
      return;
    }

    if (user.twoFactorEnabled) {
      if (!totpCode || !user.twoFactorSecret || !authenticator.check(totpCode, user.twoFactorSecret)) {
        res.status(401).json({
          error: 'Code de double authentification (2FA) requis ou invalide.',
          requiresTwoFactor: true,
        });
        return;
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastActivityAt: new Date(),
      },
    });

    const token = signSessionToken(user.id);
    setSessionCookie(res, token);
    const csrfToken = issueCsrfToken(res);

    await writeAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user.id,
      req,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
      },
      csrfToken,
      token,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', requireAuth, verifyCsrfForMutations, async (req, res) => {
  await writeAuditLog({
    actorId: req.user?.id,
    actorEmail: req.user?.email,
    action: 'AUTH_LOGOUT',
    entityType: 'User',
    entityId: req.user?.id,
    req,
  });
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const csrfToken = issueCsrfToken(res);
  res.json({ user: req.user, csrfToken });
});

authRouter.post('/2fa/setup', requireAuth, verifyCsrfForMutations, async (req, res, next) => {
  try {
    if (!req.user) return;
    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(req.user.email, env.TOTP_ISSUER, secret);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { twoFactorSecret: secret },
    });

    res.json({ secret, otpauthUrl });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/2fa/enable', requireAuth, verifyCsrfForMutations, async (req, res, next) => {
  try {
    if (!req.user) return;
    const { code } = z.object({ code: z.string().length(6) }).parse(req.body);
    const dbUser = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!dbUser?.twoFactorSecret || !authenticator.check(code, dbUser.twoFactorSecret)) {
      res.status(400).json({ error: 'Code TOTP invalide.' });
      return;
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: { twoFactorEnabled: true },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'AUTH_2FA_ENABLED',
      entityType: 'User',
      entityId: req.user.id,
      req,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
