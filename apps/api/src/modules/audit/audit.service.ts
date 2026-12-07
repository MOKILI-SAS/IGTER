import { Request } from 'express';
import { prisma } from '../../infrastructure/prisma.js';

export interface AuditInput {
  actorId?: number | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  req?: Request;
  details?: Record<string, unknown>;
}

// Journalisation append-only : aucune route ne permet de modifier ou supprimer un AuditLog (EB-05, SE-09)
export async function writeAuditLog(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId != null ? String(input.entityId) : null,
        ipAddress: input.req?.ip ?? null,
        details: input.details ? (input.details as object) : undefined,
      },
    });
  } catch (err) {
    console.error('Echec ecriture journal audit :', err);
  }
}
