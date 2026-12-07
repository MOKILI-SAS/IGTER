import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { ContentStatus, ContentType, UserRole } from '@prisma/client';
import { prisma } from '../../infrastructure/prisma.js';
import { saveOptimizedMediaImage } from '../../infrastructure/storage.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireRoles } from '../../middlewares/rbac.js';
import { verifyCsrfForMutations } from '../../middlewares/security.js';
import { writeAuditLog } from '../audit/audit.service.js';

export const publicContentRouter = Router();
export const adminContentRouter = Router();

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Endpoints publics (lecture des contenus publies uniquement, ET-13 API-ready)
publicContentRouter.get('/contents', async (req, res, next) => {
  try {
    const typeParam = req.query.type as ContentType | undefined;
    const q = (req.query.q as string | undefined)?.trim();

    const items = await prisma.contentItem.findMany({
      where: {
        status: ContentStatus.PUBLISHED,
        ...(typeParam ? { type: typeParam } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { summary: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { publishedAt: 'desc' },
    });

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

publicContentRouter.get('/provinces', async (_req, res, next) => {
  try {
    const provinces = await prisma.province.findMany({ orderBy: { name: 'asc' } });
    res.json({ provinces });
  } catch (err) {
    next(err);
  }
});

publicContentRouter.get('/themes', async (_req, res, next) => {
  try {
    const themes = await prisma.saisineTheme.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' },
    });
    res.json({ themes });
  } catch (err) {
    next(err);
  }
});

// Back-office editorial (EB-01 a EB-12)
adminContentRouter.use(
  requireAuth,
  verifyCsrfForMutations,
  requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR, UserRole.DANTIC_ADMIN, UserRole.HIERARCHIE)
);

const contentCreateSchema = z.object({
  slug: z.string().min(2).max(190).regex(/^[a-z0-9-]+$/),
  type: z.nativeEnum(ContentType),
  title: z.string().min(2).max(255),
  summary: z.string().optional(),
  body: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

adminContentRouter.get('/', async (req, res, next) => {
  try {
    const status = req.query.status as ContentStatus | undefined;
    const type = req.query.type as ContentType | undefined;
    const q = (req.query.q as string | undefined)?.trim();

    const items = await prisma.contentItem.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
        ...(q ? { title: { contains: q } } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        author: { select: { id: true, fullName: true } },
        validator: { select: { id: true, fullName: true } },
      },
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post('/', requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const data = contentCreateSchema.parse(req.body);

    const item = await prisma.contentItem.create({
      data: {
        slug: data.slug,
        type: data.type,
        title: data.title,
        summary: data.summary ?? null,
        body: data.body ?? null,
        metadata: data.metadata ? (data.metadata as object) : undefined,
        status: ContentStatus.DRAFT,
        authorId: req.user.id,
      },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_CREATED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.patch('/:id', requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const data = contentCreateSchema.partial().parse(req.body);

    const existing = await prisma.contentItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Contenu introuvable.' });
      return;
    }

    const item = await prisma.contentItem.update({
      where: { id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.type !== undefined ? { type: data.type } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.summary !== undefined ? { summary: data.summary } : {}),
        ...(data.body !== undefined ? { body: data.body } : {}),
        ...(data.metadata !== undefined ? { metadata: data.metadata as object } : {}),
      },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_UPDATED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

// Soumission a validation (EB-02 : un redacteur ne publie jamais seul)
adminContentRouter.post('/:id/submit', requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const item = await prisma.contentItem.update({
      where: { id },
      data: { status: ContentStatus.SUBMITTED },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_SUBMITTED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

// Publication / depublication reservee au Validateur (EB-02)
adminContentRouter.post('/:id/publish', requireRoles(UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const item = await prisma.contentItem.update({
      where: { id },
      data: {
        status: ContentStatus.PUBLISHED,
        validatorId: req.user.id,
        publishedAt: new Date(),
      },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_PUBLISHED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post('/:id/unpublish', requireRoles(UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const item = await prisma.contentItem.update({
      where: { id },
      data: { status: ContentStatus.DRAFT },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_UNPUBLISHED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

// Mise en corbeille et restauration (EB-03)
adminContentRouter.post('/:id/trash', requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const existing = await prisma.contentItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Contenu introuvable.' });
      return;
    }
    const item = await prisma.contentItem.update({
      where: { id },
      data: {
        previousStatus: existing.status,
        status: ContentStatus.TRASHED,
        trashedAt: new Date(),
      },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_TRASHED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post('/:id/restore', requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const existing = await prisma.contentItem.findUnique({ where: { id } });
    if (!existing || existing.status !== ContentStatus.TRASHED) {
      res.status(404).json({ error: 'Element introuvable dans la corbeille.' });
      return;
    }

    const restoredStatus =
      existing.previousStatus === ContentStatus.PUBLISHED
        ? ContentStatus.DRAFT
        : existing.previousStatus || ContentStatus.DRAFT;

    const item = await prisma.contentItem.update({
      where: { id },
      data: {
        status: restoredStatus,
        trashedAt: null,
      },
    });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_RESTORED',
      entityType: 'ContentItem',
      entityId: item.id,
      req,
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

// Suppression definitive reservee au Validateur uniquement (EB-03)
adminContentRouter.delete('/:id/purge', requireRoles(UserRole.VALIDATEUR), async (req, res, next) => {
  try {
    if (!req.user) return;
    const id = Number(req.params.id);
    const existing = await prisma.contentItem.findUnique({ where: { id } });
    if (!existing || existing.status !== ContentStatus.TRASHED) {
      res.status(400).json({ error: 'Seul un contenu en corbeille peut etre supprime definitivement.' });
      return;
    }

    await prisma.contentItem.delete({ where: { id } });

    await writeAuditLog({
      actorId: req.user.id,
      actorEmail: req.user.email,
      action: 'CONTENT_PURGED',
      entityType: 'ContentItem',
      entityId: id,
      req,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Upload image avec compression et redimensionnement automatique (EB-04)
adminContentRouter.post(
  '/media',
  requireRoles(UserRole.REDACTEUR, UserRole.VALIDATEUR),
  uploadMedia.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Image manquante.' });
        return;
      }
      const saved = await saveOptimizedMediaImage(req.file);
      await writeAuditLog({
        actorId: req.user?.id,
        actorEmail: req.user?.email,
        action: 'MEDIA_UPLOADED',
        entityType: 'Media',
        entityId: saved.filename,
        req,
      });
      res.status(201).json(saved);
    } catch (err) {
      next(err);
    }
  }
);
