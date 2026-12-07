import nodemailer from 'nodemailer';
import { prisma } from './prisma.js';
import { env } from '../config/env.js';

export async function enqueueEmail(toEmail: string, subject: string, bodyText: string): Promise<void> {
  await prisma.emailQueue.create({
    data: {
      toEmail,
      subject,
      bodyText,
      status: 'PENDING',
    },
  });
}

// Traitement asynchrone de la file d'attente (ET-12) afin qu'une panne SMTP ne bloque jamais une saisine
export async function processEmailQueueBatch(): Promise<{ processed: number; sent: number; failed: number }> {
  const pending = await prisma.emailQueue.findMany({
    where: { status: 'PENDING', attempts: { lt: 5 } },
    orderBy: { createdAt: 'asc' },
    take: 20,
  });

  if (pending.length === 0) {
    return { processed: 0, sent: 0, failed: 0 };
  }

  const transporter = env.SMTP_HOST
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      })
    : null;

  let sent = 0;
  let failed = 0;

  for (const item of pending) {
    if (!transporter) {
      // Aucun serveur SMTP configure : ne pas marquer comme envoye en production, logger seulement
      continue;
    }

    try {
      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: item.toEmail,
        subject: item.subject,
        text: item.bodyText,
      });

      await prisma.emailQueue.update({
        where: { id: item.id },
        data: { status: 'SENT', sentAt: new Date(), attempts: { increment: 1 } },
      });
      sent += 1;
    } catch (err) {
      const nextAttempts = item.attempts + 1;
      await prisma.emailQueue.update({
        where: { id: item.id },
        data: {
          attempts: nextAttempts,
          status: nextAttempts >= 5 ? 'FAILED' : 'PENDING',
          lastError: err instanceof Error ? err.message : 'Erreur SMTP inconnue',
        },
      });
      failed += 1;
    }
  }

  return { processed: pending.length, sent, failed };
}
