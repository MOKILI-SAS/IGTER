import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentification requise.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Permissions insuffisantes pour cette operation.' });
      return;
    }

    next();
  };
}
