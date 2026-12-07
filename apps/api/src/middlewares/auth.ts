import crypto from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import { UserRole, AttributionLevel } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../infrastructure/prisma.js';

export interface AuthenticatedUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  assignedLevel: AttributionLevel | null;
  assignedProvince: string | null;
  assignedPool: string | null;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const SESSION_COOKIE_NAME = 'igter_session';

interface TokenPayload {
  uid: number;
  jti: string;
  exp: number;
}

export function signSessionToken(userId: number): string {
  const payload: TokenPayload = {
    uid: userId,
    jti: crypto.randomUUID(),
    exp: Date.now() + env.SESSION_INACTIVITY_MINUTES * 60_000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', env.SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded.uid || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: env.SESSION_INACTIVITY_MINUTES * 60_000,
    path: '/',
  });
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const token = cookieToken || bearerToken;

  if (!token) {
    res.status(401).json({ error: 'Authentification requise.' });
    return;
  }

  const verified = verifySessionToken(token);
  if (!verified) {
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.status(401).json({ error: 'Session expiree ou invalide.' });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: verified.uid },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      assignedLevel: true,
      assignedProvince: true,
      assignedPool: true,
      isSuspended: true,
      lastActivityAt: true,
    },
  });

  // Verification immediate de suspension et expiration d'inactivite (EB-06, SE-03)
  if (!user || user.isSuspended) {
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.status(403).json({ error: 'Compte suspendu ou inexistant.' });
    return;
  }

  if (
    user.lastActivityAt &&
    Date.now() - user.lastActivityAt.getTime() > env.SESSION_INACTIVITY_MINUTES * 60_000
  ) {
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.status(401).json({ error: "Session expiree suite a une periode d'inactivite." });
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastActivityAt: new Date() },
  });

  // Glissement de session (renouvellement du cookie)
  if (cookieToken) {
    setSessionCookie(res, signSessionToken(user.id));
  }

  req.user = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    assignedLevel: user.assignedLevel,
    assignedProvince: user.assignedProvince,
    assignedPool: user.assignedPool,
  };

  next();
}
