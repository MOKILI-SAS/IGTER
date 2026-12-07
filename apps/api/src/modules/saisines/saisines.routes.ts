import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { z } from 'zod';
import {
  AttributionLevel,
  DeclarantType,
  FactType,
  PriorityLevel,
  SaisineChannel,
  SaisineQualification,
  SaisineStatus,
  UserRole,
} from '@prisma/client';
import { env } from '../../config/env.js';
import { prisma } from '../../infrastructure/prisma.js';
import { enqueueEmail } from '../../infrastructure/emailQueue.js';
import {
  readPrivateSaisineAttachment,
  savePrivateSaisineAttachment,
} from '../../infrastructure/storage.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireRoles } from '../../middlewares/rbac.js';
import { saisineSubmitLimiter, trackLimiter } from '../../middlewares/rateLimit.js';
import { verifyCsrfForMutations } from '../../middlewares/security.js';
import { writeAuditLog } from '../audit/audit.service.js';

export const publicSaisinesRouter = Router();
export const adminSaisinesRouter = Router();

const uploadSaisine = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
});

async function saveSaisineAttachments(files: Express.Multer.File[]) {
  const saved: Array<Awaited<ReturnType<typeof savePrivateSaisineAttachment>>> = [];
  for (const file of files) {
    saved.push(await savePrivateSaisineAttachment(file));
  }
  return saved;
}

const TRACK_MAX_FAILED_ATTEMPTS = 5;
const TRACK_LOCK_MINUTES = 15;

export function countBusinessDaysBetween(start: Date, end: Date): number {
  if (end <= start) return 0;
  let days = 0;
  const cursor = new Date(start.getTime());
  cursor.setHours(0, 0, 0, 0);
  const target = new Date(end.getTime());
  target.setHours(0, 0, 0, 0);

  while (cursor < target) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      days += 1;
    }
  }
  return days;
}

export function isSlaBreached(createdAt: Date, attributedAt: Date | null): boolean {
  if (attributedAt) return false;
  return countBusinessDaysBetween(createdAt, new Date()) > env.ATTRIBUTION_SLA_BUSINESS_DAYS;
}

function generateDossierNumber(): string {
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  const suffix = Math.floor(100 + Math.random() * 900);
  return `IGTER-${year}-${token}${suffix}`;
}

function generateSecretCode(): string {
  const raw = crypto.randomBytes(5).toString('hex').toUpperCase();
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 10)}`;
}

const createSaisineSchema = z
  .object({
    declarantType: z.nativeEnum(DeclarantType),
    fullName: z.string().trim().max(160).optional(),
    organizationName: z.string().trim().max(190).optional(),
    representativeName: z.string().trim().max(160).optional(),
    address: z.string().trim().max(300).optional(),
    phone: z.string().trim().max(60).optional(),
    email: z.string().trim().email().max(190).optional().or(z.literal('')),
    factType: z.nativeEnum(FactType),
    theme: z.string().trim().min(3).max(220),
    targetEntity: z.string().trim().min(2).max(220),
    province: z.string().trim().min(2).max(100),
    territory: z.string().trim().max(120).optional(),
    period: z.string().trim().max(120).optional(),
    description: z.string().trim().min(20).max(15000),
    honestyAccepted: z.union([z.literal(true), z.literal('true')]),
  })
  .superRefine((data, ctx) => {
    if (data.declarantType === DeclarantType.PHYSIQUE && !data.fullName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fullName'],
        message: 'Le nom complet est requis pour une personne physique.',
      });
    }
    if (data.declarantType === DeclarantType.MORALE && !data.organizationName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['organizationName'],
        message: 'La raison sociale est requise pour une personne morale.',
      });
    }
  });

// Depot public d'une saisine (ES-01 a ES-06, D-01 a D-06)
publicSaisinesRouter.post(
  '/',
  saisineSubmitLimiter,
  uploadSaisine.array('attachments', 10),
  async (req, res, next) => {
    try {
      const payload = createSaisineSchema.parse(req.body);
      const files = (req.files as Express.Multer.File[] | undefined) || [];
      const storedAttachments = await saveSaisineAttachments(files);

      const dossierNumber = generateDossierNumber();
      const secretCode = generateSecretCode();
      const secretCodeHash = await bcrypt.hash(secretCode, 12);
      const cleanEmail = payload.email ? payload.email : null;

      const created = await prisma.saisine.create({
        data: {
          dossierNumber,
          secretCodeHash,
          channel: SaisineChannel.ONLINE,
          declarantType: payload.declarantType,
          fullName: payload.declarantType === DeclarantType.ANONYME ? null : payload.fullName || null,
          organizationName:
            payload.declarantType === DeclarantType.MORALE ? payload.organizationName || null : null,
          representativeName:
            payload.declarantType === DeclarantType.MORALE
              ? payload.representativeName || null
              : null,
          address: payload.declarantType === DeclarantType.ANONYME ? null : payload.address || null,
          phone: payload.phone || null,
          email: cleanEmail,
          factType: payload.factType,
          theme: payload.theme,
          targetEntity: payload.targetEntity,
          province: payload.province,
          territory: payload.territory || null,
          period: payload.period || null,
          description: payload.description,
          status: SaisineStatus.RECUE,
          qualification: SaisineQualification.EN_ATTENTE,
          attachments: {
            create: storedAttachments,
          },
          history: {
            create: {
              action: 'DEPOT_EN_LIGNE',
              statusAfter: SaisineStatus.RECUE,
              publicNote:
                'Saisine enregistree au guichet central de reception. Attribution en attente sous 5 jours ouvrables.',
            },
          },
        },
        select: {
          id: true,
          dossierNumber: true,
          status: true,
          createdAt: true,
        },
      });

      if (cleanEmail) {
        await enqueueEmail(
          cleanEmail,
          `[IGTER] Accuse de reception - Dossier ${created.dossierNumber}`,
          [
            `Votre saisine a bien ete enregistree sous le numero : ${created.dossierNumber}.`,
            `Conservez precieusement votre code secret pour consulter le suivi de votre dossier : ${secretCode}`,
            `Ce code ne peut pas etre regenere apres fermeture de l'ecran de confirmation.`,
            `Inspection Generale de la Territoriale (IGTER) - Kinshasa, Gombe.`,
          ].join('\n\n')
        );
      }

      await writeAuditLog({
        action: 'SAISINE_SUBMITTED',
        entityType: 'Saisine',
        entityId: created.dossierNumber,
        req,
        details: {
          channel: 'ONLINE',
          declarantType: payload.declarantType,
          province: payload.province,
          attachmentsCount: storedAttachments.length,
        },
      });

      res.status(201).json({
        dossierNumber: created.dossierNumber,
        secretCode,
        status: created.status,
        createdAt: created.createdAt,
        slaBusinessDays: env.ATTRIBUTION_SLA_BUSINESS_DAYS,
      });
    } catch (err) {
      next(err);
    }
  }
);

const trackSchema = z.object({
  dossierNumber: z.string().trim().min(5).max(40),
  secretCode: z.string().trim().min(4).max(60),
});

// Suivi public securise par numero de dossier + code secret (ES-07 a ES-09)
publicSaisinesRouter.post('/track', trackLimiter, async (req, res, next) => {
  try {
    const { dossierNumber, secretCode } = trackSchema.parse(req.body);
    const saisine = await prisma.saisine.findUnique({
      where: { dossierNumber: dossierNumber.toUpperCase() },
      include: {
        history: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            action: true,
            statusAfter: true,
            publicNote: true,
            createdAt: true,
          },
        },
        complements: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            message: true,
            createdAt: true,
          },
        },
      },
    });

    if (!saisine) {
      res.status(401).json({ error: 'Numero de dossier ou code secret invalide.' });
      return;
    }

    if (saisine.trackLockedUntil && saisine.trackLockedUntil > new Date()) {
      res.status(429).json({
        error: 'Acces au dossier temporairement verrouille apres plusieurs echecs.',
      });
      return;
    }

    const codeValid = await bcrypt.compare(secretCode.toUpperCase(), saisine.secretCodeHash);
    if (!codeValid) {
      const nextAttempts = saisine.trackFailedAttempts + 1;
      const shouldLock = nextAttempts >= TRACK_MAX_FAILED_ATTEMPTS;

      await prisma.saisine.update({
        where: { id: saisine.id },
        data: {
          trackFailedAttempts: nextAttempts,
          trackLockedUntil: shouldLock
            ? new Date(Date.now() + TRACK_LOCK_MINUTES * 60_000)
            : null,
        },
      });

      await writeAuditLog({
        action: 'SAISINE_TRACK_FAILED',
        entityType: 'Saisine',
        entityId: saisine.dossierNumber,
        req,
        details: { attempts: nextAttempts, locked: shouldLock },
      });

      res.status(401).json({ error: 'Numero de dossier ou code secret invalide.' });
      return;
    }

    if (saisine.trackFailedAttempts > 0 || saisine.trackLockedUntil) {
      await prisma.saisine.update({
        where: { id: saisine.id },
        data: { trackFailedAttempts: 0, trackLockedUntil: null },
      });
    }

    // Ne jamais exposer les notes internes ni l'identite d'autres personnes
    res.json({
      dossier: {
        dossierNumber: saisine.dossierNumber,
        channel: saisine.channel,
        factType: saisine.factType,
        theme: saisine.theme,
        province: saisine.province,
        status: saisine.status,
        qualification: saisine.qualification,
        attributionLevel: saisine.attributionLevel,
        createdAt: saisine.createdAt,
        updatedAt: saisine.updatedAt,
        history: saisine.history,
        complements: saisine.complements,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Ajout d'un complement par le declarant depuis l'espace de suivi (ES-08)
publicSaisinesRouter.post(
  '/:dossierNumber/complements',
  trackLimiter,
  uploadSaisine.array('attachments', 10),
  async (req, res, next) => {
    try {
      const dossierNumber = String(req.params.dossierNumber || '').toUpperCase();
      const body = z
        .object({
          secretCode: z.string().trim().min(4).max(60),
          message: z.string().trim().min(5).max(5000),
        })
        .parse(req.body);

      const saisine = await prisma.saisine.findUnique({ where: { dossierNumber } });
      if (!saisine) {
        res.status(401).json({ error: 'Numero de dossier ou code secret invalide.' });
        return;
      }

      if (saisine.trackLockedUntil && saisine.trackLockedUntil > new Date()) {
        res.status(429).json({ error: 'Acces au dossier temporairement verrouille.' });
        return;
      }

      const valid = await bcrypt.compare(body.secretCode.toUpperCase(), saisine.secretCodeHash);
      if (!valid) {
        res.status(401).json({ error: 'Numero de dossier ou code secret invalide.' });
        return;
      }

      const files = (req.files as Express.Multer.File[] | undefined) || [];
      const savedFiles = await saveSaisineAttachments(files);

      const nextStatus =
        saisine.status === SaisineStatus.COMPLEMENT_DEMANDE
          ? SaisineStatus.EN_COURS_EXAMEN
          : saisine.status;

      const complement = await prisma.$transaction(async (tx) => {
        const createdComplement = await tx.saisineComplement.create({
          data: {
            saisineId: saisine.id,
            message: body.message,
          },
        });

        if (savedFiles.length > 0) {
          await tx.saisineAttachment.createMany({
            data: savedFiles.map((f) => ({
              saisineId: saisine.id,
              complementId: createdComplement.id,
              originalName: f.originalName,
              storedName: f.storedName,
              mimeType: f.mimeType,
              sizeBytes: f.sizeBytes,
            })),
          });
        }

        await tx.saisine.update({
          where: { id: saisine.id },
          data: { status: nextStatus },
        });

        await tx.saisineHistory.create({
          data: {
            saisineId: saisine.id,
            action: 'COMPLEMENT_DECLARANT',
            statusAfter: nextStatus,
            publicNote: `Complement transmis par le declarant (${savedFiles.length} piece(s) jointe(s)).`,
          },
        });

        return createdComplement;
      });

      await writeAuditLog({
        action: 'SAISINE_COMPLEMENT_ADDED',
        entityType: 'Saisine',
        entityId: saisine.dossierNumber,
        req,
        details: { attachmentsCount: savedFiles.length },
      });

      res.status(201).json({ complement, status: nextStatus });
    } catch (err) {
      next(err);
    }
  }
);

// === BACK-OFFICE SAISINES ===
// Section 7.1 : DANTIC_ADMIN, REDACTEUR et VALIDATEUR n'ont AUCUN acces aux saisines
adminSaisinesRouter.use(
  requireAuth,
  verifyCsrfForMutations,
  requireRoles(UserRole.AGENT_RECEPTION, UserRole.AGENT_TRAITANT, UserRole.HIERARCHIE)
);

function buildAgentScopeFilter(user: Express.Request['user']) {
  if (!user || user.role !== UserRole.AGENT_TRAITANT) {
    return {};
  }

  const orFilters: Record<string, unknown>[] = [{ assignedToId: user.id }];
  if (user.assignedProvince) {
    orFilters.push({
      attributionLevel: AttributionLevel.INSPECTION_PROVINCIALE,
      province: user.assignedProvince,
    });
  }
  if (user.assignedPool) {
    orFilters.push({
      attributionLevel: AttributionLevel.POOL_ZONAL,
      attributionTarget: user.assignedPool,
    });
  }
  if (user.assignedLevel === AttributionLevel.ADMINISTRATION_CENTRALE) {
    orFilters.push({ attributionLevel: AttributionLevel.ADMINISTRATION_CENTRALE });
  }
  return { OR: orFilters };
}

adminSaisinesRouter.get('/', async (req, res, next) => {
  try {
    const status = req.query.status as SaisineStatus | undefined;
    const qualification = req.query.qualification as SaisineQualification | undefined;
    const province = (req.query.province as string | undefined)?.trim();
    const channel = req.query.channel as SaisineChannel | undefined;
    const q = (req.query.q as string | undefined)?.trim();
    const onlyLate = req.query.onlyLate === 'true';

    const where = {
      ...buildAgentScopeFilter(req.user),
      ...(status ? { status } : {}),
      ...(qualification ? { qualification } : {}),
      ...(province ? { province } : {}),
      ...(channel ? { channel } : {}),
      ...(q
        ? {
            OR: [
              { dossierNumber: { contains: q } },
              { targetEntity: { contains: q } },
              { theme: { contains: q } },
            ],
          }
        : {}),
    };

    const rows = await prisma.saisine.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        dossierNumber: true,
        channel: true,
        declarantType: true,
        factType: true,
        theme: true,
        targetEntity: true,
        province: true,
        status: true,
        qualification: true,
        attributionLevel: true,
        attributionTarget: true,
        attributionValidated: true,
        priority: true,
        attributedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const items = rows
      .map((item) => ({
        ...item,
        slaBreached: isSlaBreached(item.createdAt, item.attributedAt),
        businessDaysElapsed: countBusinessDaysBetween(item.createdAt, new Date()),
      }))
      .filter((item) => (onlyLate ? item.slaBreached : true));

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// Tableau de bord statistique Hierarchie (ES-20, D-06)
adminSaisinesRouter.get(
  '/dashboard',
  requireRoles(UserRole.HIERARCHIE, UserRole.AGENT_RECEPTION),
  async (_req, res, next) => {
    try {
      const all = await prisma.saisine.findMany({
        select: {
          status: true,
          qualification: true,
          province: true,
          theme: true,
          channel: true,
          attributedAt: true,
          createdAt: true,
        },
      });

      const byStatus: Record<string, number> = {};
      const byProvince: Record<string, number> = {};
      const byTheme: Record<string, number> = {};
      let unattributedCount = 0;
      let slaBreachedCount = 0;

      for (const item of all) {
        byStatus[item.status] = (byStatus[item.status] || 0) + 1;
        byProvince[item.province] = (byProvince[item.province] || 0) + 1;
        byTheme[item.theme] = (byTheme[item.theme] || 0) + 1;
        if (!item.attributedAt) {
          unattributedCount += 1;
          if (isSlaBreached(item.createdAt, null)) {
            slaBreachedCount += 1;
          }
        }
      }

      res.json({
        total: all.length,
        unattributedCount,
        slaBreachedCount,
        slaBusinessDays: env.ATTRIBUTION_SLA_BUSINESS_DAYS,
        byStatus,
        byProvince,
        byTheme,
      });
    } catch (err) {
      next(err);
    }
  }
);

adminSaisinesRouter.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Identifiant invalide.' });
      return;
    }

    const saisine = await prisma.saisine.findFirst({
      where: { id, ...buildAgentScopeFilter(req.user) },
      include: {
        attachments: true,
        complements: { include: { attachments: true }, orderBy: { createdAt: 'asc' } },
        history: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!saisine) {
      res.status(404).json({ error: 'Saisine introuvable ou hors perimetre.' });
      return;
    }

    const { secretCodeHash: _omitted, ...safeSaisine } = saisine;
    await writeAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'SAISINE_CONSULTED',
      entityType: 'Saisine',
      entityId: saisine.dossierNumber,
      req,
    });

    res.json({
      saisine: {
        ...safeSaisine,
        slaBreached: isSlaBreached(saisine.createdAt, saisine.attributedAt),
      },
    });
  } catch (err) {
    next(err);
  }
});

// Enregistrement d'une saisine papier (ES-19)
adminSaisinesRouter.post(
  '/paper',
  requireRoles(UserRole.AGENT_RECEPTION, UserRole.HIERARCHIE),
  uploadSaisine.array('attachments', 10),
  async (req, res, next) => {
    try {
      const payload = createSaisineSchema.parse({ ...req.body, honestyAccepted: true });
      const files = (req.files as Express.Multer.File[] | undefined) || [];
      const savedFiles = await saveSaisineAttachments(files);

      const dossierNumber = generateDossierNumber();
      const secretCode = generateSecretCode();
      const secretCodeHash = await bcrypt.hash(secretCode, 12);

      const created = await prisma.saisine.create({
        data: {
          dossierNumber,
          secretCodeHash,
          channel: SaisineChannel.PAPER,
          declarantType: payload.declarantType,
          fullName: payload.declarantType === DeclarantType.ANONYME ? null : payload.fullName || null,
          organizationName:
            payload.declarantType === DeclarantType.MORALE ? payload.organizationName || null : null,
          representativeName:
            payload.declarantType === DeclarantType.MORALE
              ? payload.representativeName || null
              : null,
          address: payload.declarantType === DeclarantType.ANONYME ? null : payload.address || null,
          phone: payload.phone || null,
          email: payload.email || null,
          factType: payload.factType,
          theme: payload.theme,
          targetEntity: payload.targetEntity,
          province: payload.province,
          territory: payload.territory || null,
          period: payload.period || null,
          description: payload.description,
          status: SaisineStatus.RECUE,
          qualification: SaisineQualification.EN_ATTENTE,
          attachments: { create: savedFiles },
          history: {
            create: {
              actorId: req.user!.id,
              action: 'ENREGISTREMENT_PAPIER',
              statusAfter: SaisineStatus.RECUE,
              publicNote: 'Dossier depose en format physique et numerise au guichet central.',
              internalNote: `Enregistre par ${req.user!.fullName}`,
            },
          },
        },
        select: { id: true, dossierNumber: true, status: true, createdAt: true },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        action: 'SAISINE_PAPER_CREATED',
        entityType: 'Saisine',
        entityId: created.dossierNumber,
        req,
      });

      res.status(201).json({ ...created, secretCode });
    } catch (err) {
      next(err);
    }
  }
);

// Pre-qualification et proposition d'attribution par AGENT_RECEPTION (ES-15)
adminSaisinesRouter.patch(
  '/:id/qualify',
  requireRoles(UserRole.AGENT_RECEPTION, UserRole.HIERARCHIE),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const body = z
        .object({
          qualification: z.nativeEnum(SaisineQualification),
          priority: z.nativeEnum(PriorityLevel).optional(),
          attributionLevel: z.nativeEnum(AttributionLevel).optional(),
          attributionTarget: z.string().trim().max(150).optional(),
          publicNote: z.string().trim().max(1000).optional(),
          internalNote: z.string().trim().max(1000).optional(),
        })
        .parse(req.body);

      const existing = await prisma.saisine.findUnique({ where: { id } });
      if (!existing) {
        res.status(404).json({ error: 'Saisine introuvable.' });
        return;
      }

      const nextStatus =
        body.qualification === SaisineQualification.INCOMPLETE
          ? SaisineStatus.COMPLEMENT_DEMANDE
          : existing.status === SaisineStatus.RECUE
            ? SaisineStatus.EN_COURS_EXAMEN
            : existing.status;

      const updated = await prisma.saisine.update({
        where: { id },
        data: {
          qualification: body.qualification,
          priority: body.priority ?? existing.priority,
          attributionLevel: body.attributionLevel ?? existing.attributionLevel,
          attributionTarget: body.attributionTarget ?? existing.attributionTarget,
          status: nextStatus,
          history: {
            create: {
              actorId: req.user!.id,
              action: 'QUALIFICATION_RECEPTION',
              statusAfter: nextStatus,
              publicNote:
                body.publicNote ||
                `Qualification mise a jour : ${body.qualification}.`,
              internalNote: body.internalNote || null,
            },
          },
        },
        select: {
          id: true,
          dossierNumber: true,
          qualification: true,
          status: true,
          priority: true,
          attributionLevel: true,
          attributionTarget: true,
        },
      });

      await writeAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        action: 'SAISINE_QUALIFIED',
        entityType: 'Saisine',
        entityId: updated.dossierNumber,
        req,
        details: { qualification: body.qualification },
      });

      res.json({ saisine: updated });
    } catch (err) {
      next(err);
    }
  }
);

// Validation d'attribution par la HIERARCHIE (ES-16, D-06)
adminSaisinesRouter.patch(
  '/:id/attribute',
  requireRoles(UserRole.HIERARCHIE),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const body = z
        .object({
          attributionLevel: z.nativeEnum(AttributionLevel),
          attributionTarget: z.string().trim().min(2).max(150),
          assignedToId: z.number().int().positive().optional(),
          publicNote: z.string().trim().max(1000).optional(),
          internalNote: z.string().trim().max(1000).optional(),
        })
        .parse(req.body);

      const existing = await prisma.saisine.findUnique({ where: { id } });
      if (!existing) {
        res.status(404).json({ error: 'Saisine introuvable.' });
        return;
      }

      const nextStatus =
        existing.status === SaisineStatus.RECUE || existing.status === SaisineStatus.EN_COURS_EXAMEN
          ? SaisineStatus.ORIENTEE
          : existing.status;

      const updated = await prisma.saisine.update({
        where: { id },
        data: {
          attributionLevel: body.attributionLevel,
          attributionTarget: body.attributionTarget,
          assignedToId: body.assignedToId ?? null,
          attributionValidated: true,
          attributedAt: new Date(),
          status: nextStatus,
          history: {
            create: {
              actorId: req.user!.id,
              action: 'ATTRIBUTION_VALIDEE',
              statusAfter: nextStatus,
              publicNote:
                body.publicNote ||
                `Dossier oriente vers : ${body.attributionLevel} (${body.attributionTarget}).`,
              internalNote: body.internalNote || null,
            },
          },
        },
        select: {
          id: true,
          dossierNumber: true,
          status: true,
          attributionLevel: true,
          attributionTarget: true,
          attributionValidated: true,
          attributedAt: true,
        },
      });

      if (existing.email) {
        await enqueueEmail(
          existing.email,
          `[IGTER] Orientation de votre dossier ${existing.dossierNumber}`,
          `Votre dossier ${existing.dossierNumber} a ete oriente pour traitement vers ${body.attributionTarget}. Consultez le suivi avec votre code secret sur le portail IGTER.`
        );
      }

      await writeAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        action: 'SAISINE_ATTRIBUTED',
        entityType: 'Saisine',
        entityId: updated.dossierNumber,
        req,
        details: {
          level: body.attributionLevel,
          target: body.attributionTarget,
        },
      });

      res.json({ saisine: updated });
    } catch (err) {
      next(err);
    }
  }
);

// Mise a jour de statut et historique immutable (ES-17, ES-18)
adminSaisinesRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = z
      .object({
        status: z.nativeEnum(SaisineStatus),
        publicNote: z.string().trim().min(3).max(1500),
        internalNote: z.string().trim().max(1500).optional(),
      })
      .parse(req.body);

    const existing = await prisma.saisine.findFirst({
      where: { id, ...buildAgentScopeFilter(req.user) },
    });
    if (!existing) {
      res.status(404).json({ error: 'Saisine introuvable ou hors perimetre.' });
      return;
    }

    const updated = await prisma.saisine.update({
      where: { id },
      data: {
        status: body.status,
        history: {
          create: {
            actorId: req.user!.id,
            action: 'MISE_A_JOUR_STATUT',
            statusAfter: body.status,
            publicNote: body.publicNote,
            internalNote: body.internalNote || null,
          },
        },
      },
      select: { id: true, dossierNumber: true, status: true, updatedAt: true },
    });

    if (existing.email) {
      await enqueueEmail(
        existing.email,
        `[IGTER] Mise a jour de votre dossier ${existing.dossierNumber}`,
        `Le statut de votre dossier ${existing.dossierNumber} est desormais : ${body.status}.\n\nObservation publique : ${body.publicNote}`
      );
    }

    await writeAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'SAISINE_STATUS_UPDATED',
      entityType: 'Saisine',
      entityId: updated.dossierNumber,
      req,
      details: { from: existing.status, to: body.status },
    });

    res.json({ saisine: updated });
  } catch (err) {
    next(err);
  }
});

// Telechargement trace d'une piece jointe privee (SE-06, ES-18)
adminSaisinesRouter.get('/:id/attachments/:attachmentId', async (req, res, next) => {
  try {
    const saisineId = Number(req.params.id);
    const attachmentId = Number(req.params.attachmentId);

    const saisine = await prisma.saisine.findFirst({
      where: { id: saisineId, ...buildAgentScopeFilter(req.user) },
      include: { attachments: { where: { id: attachmentId } } },
    });

    if (!saisine || saisine.attachments.length === 0) {
      res.status(404).json({ error: 'Piece jointe introuvable ou acces refuse.' });
      return;
    }

    const attachment = saisine.attachments[0];
    const buffer = await readPrivateSaisineAttachment(attachment.storedName);

    await writeAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'SAISINE_ATTACHMENT_DOWNLOAD',
      entityType: 'SaisineAttachment',
      entityId: attachment.id,
      req,
      details: { dossierNumber: saisine.dossierNumber, originalName: attachment.originalName },
    });

    res.setHeader('Content-Type', attachment.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${attachment.originalName.replace(/"/g, '')}"`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});
