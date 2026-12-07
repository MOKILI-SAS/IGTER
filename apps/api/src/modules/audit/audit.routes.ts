import { Router } from 'express';
import { UserRole } from '@prisma/client';
import { prisma } from '../../infrastructure/prisma.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireRoles } from '../../middlewares/rbac.js';

export const auditRouter = Router();

// Journal d'audit strictement en lecture seule (EB-05)
auditRouter.get(
  '/',
  requireAuth,
  requireRoles(UserRole.DANTIC_ADMIN, UserRole.HIERARCHIE),
  async (req, res, next) => {
    try {
      const limit = Math.min(200, Math.max(10, Number(req.query.limit) || 50));
      const logs = await prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          actor: { select: { id: true, fullName: true, role: true } },
        },
      });
      res.json({ logs });
    } catch (err) {
      next(err);
    }
  }
);
