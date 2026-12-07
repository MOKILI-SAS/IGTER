import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AttributionLevel, UserRole } from '@prisma/client';
import { prisma } from '../../infrastructure/prisma.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireRoles } from '../../middlewares/rbac.js';
import { verifyCsrfForMutations } from '../../middlewares/security.js';
import { writeAuditLog } from '../audit/audit.service.js';

export const usersRouter = Router();

usersRouter.use(requireAuth, verifyCsrfForMutations, requireRoles(UserRole.DANTIC_ADMIN));

const createUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(3).max(160),
  password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caracteres (SE-02).'),
  role: z.nativeEnum(UserRole),
  assignedLevel: z.nativeEnum(AttributionLevel).nullable().optional(),
  assignedProvince: z.string().max(100).nullable().optional(),
  assignedPool: z.string().max(100).nullable().optional(),
});

usersRouter.get('/', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        assignedLevel: true,
        assignedProvince: true,
        assignedPool: true,
        isSuspended: true,
        twoFactorEnabled: true,
        lastActivityAt: true,
        createdAt: true,
      },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

usersRouter.post('/', async (req, res, next) => {
  try {
    const payload = createUserSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(payload.password, 12);

    const created = await prisma.user.create({
      data: {
        email: payload.email.toLowerCase().trim(),
        fullName: payload.fullName.trim(),
        passwordHash,
        role: payload.role,
        assignedLevel: payload.assignedLevel ?? null,
        assignedProvince: payload.assignedProvince ?? null,
        assignedPool: payload.assignedPool ?? null,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isSuspended: true,
        createdAt: true,
      },
    });

    await writeAuditLog({
      actorId: req.user?.id,
      actorEmail: req.user?.email,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: created.id,
      req,
      details: { targetRole: created.role },
    });

    res.status(201).json({ user: created });
  } catch (err) {
    next(err);
  }
});

usersRouter.patch('/:id/suspend', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { isSuspended } = z.object({ isSuspended: z.boolean() }).parse(req.body);

    if (id === req.user?.id && isSuspended) {
      res.status(400).json({ error: 'Impossible de suspendre votre propre compte.' });
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isSuspended },
      select: { id: true, email: true, isSuspended: true },
    });

    await writeAuditLog({
      actorId: req.user?.id,
      actorEmail: req.user?.email,
      action: isSuspended ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
      entityType: 'User',
      entityId: id,
      req,
    });

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

usersRouter.patch('/:id/reset-password', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { newPassword } = z
      .object({ newPassword: z.string().min(12, 'Minimum 12 caracteres requis (SE-02).') })
      .parse(req.body);

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id },
      data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null },
    });

    await writeAuditLog({
      actorId: req.user?.id,
      actorEmail: req.user?.email,
      action: 'USER_PASSWORD_RESET',
      entityType: 'User',
      entityId: id,
      req,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
