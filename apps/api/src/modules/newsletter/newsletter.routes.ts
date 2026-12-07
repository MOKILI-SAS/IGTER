import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../../infrastructure/prisma.js';
import { enqueueEmail } from '../../infrastructure/emailQueue.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireRoles } from '../../middlewares/rbac.js';
import { verifyCsrfForMutations } from '../../middlewares/security.js';
import { writeAuditLog } from '../audit/audit.service.js';

export const newsletterRouter = Router();

newsletterRouter.post('/subscribe', async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const normalized = email.toLowerCase().trim();
    const confirmToken = crypto.randomBytes(24).toString('hex');
    const unsubscribeToken = crypto.randomBytes(24).toString('hex');

    await prisma.newsletterSubscriber.upsert({
      where: { email: normalized },
      update: {
        confirmed: false,
        confirmToken,
        unsubscribedAt: null,
      },
      create: {
        email: normalized,
        confirmed: false,
        confirmToken,
        unsubscribeToken,
      },
    });

    await enqueueEmail(
      normalized,
      "IGTER — Confirmation d'inscription a la lettre d'information",
      `Merci pour votre inscription. Jeton de confirmation : ${confirmToken} | Lien de desinscription : /newsletter/desinscription?token=${unsubscribeToken}`
    );

    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

newsletterRouter.post('/confirm', async (req, res, next) => {
  try {
    const { token } = z.object({ token: z.string().min(10) }).parse(req.body);
    const sub = await prisma.newsletterSubscriber.findFirst({ where: { confirmToken: token } });
    if (!sub) {
      res.status(404).json({ error: 'Jeton invalide.' });
      return;
    }
    await prisma.newsletterSubscriber.update({
      where: { id: sub.id },
      data: { confirmed: true, confirmToken: null },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

newsletterRouter.post('/unsubscribe', async (req, res, next) => {
  try {
    const { token } = z.object({ token: z.string().min(10) }).parse(req.body);
    const sub = await prisma.newsletterSubscriber.findUnique({ where: { unsubscribeToken: token } });
    if (!sub) {
      res.status(404).json({ error: 'Jeton introuvable.' });
      return;
    }
    await prisma.newsletterSubscriber.update({
      where: { id: sub.id },
      data: { unsubscribedAt: new Date(), confirmed: false },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Liste consultable uniquement par les agents habilites (EF-18)
newsletterRouter.get(
  '/subscribers',
  requireAuth,
  verifyCsrfForMutations,
  requireRoles(UserRole.DANTIC_ADMIN, UserRole.VALIDATEUR, UserRole.HIERARCHIE),
  async (req, res, next) => {
    try {
      const subscribers = await prisma.newsletterSubscriber.findMany({
        where: { unsubscribedAt: null },
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, confirmed: true, createdAt: true },
      });

      await writeAuditLog({
        actorId: req.user?.id,
        actorEmail: req.user?.email,
        action: 'NEWSLETTER_LIST_VIEWED',
        entityType: 'NewsletterSubscriber',
        req,
      });

      res.json({ subscribers });
    } catch (err) {
      next(err);
    }
  }
);
