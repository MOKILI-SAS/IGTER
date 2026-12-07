import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import {
  DeclarantType,
  FactType,
  SaisineChannel,
  SaisineQualification,
  SaisineStatus,
  UserRole,
} from '@prisma/client';

const {
  mockUserFindUnique,
  mockUserUpdate,
  mockSaisineCreate,
  mockSaisineFindUnique,
  mockSaisineUpdate,
  mockAuditCreate,
  mockEmailCreate,
  mockNewsletterUpsert,
} = vi.hoisted(() => ({
  mockUserFindUnique: vi.fn(),
  mockUserUpdate: vi.fn(),
  mockSaisineCreate: vi.fn(),
  mockSaisineFindUnique: vi.fn(),
  mockSaisineUpdate: vi.fn(),
  mockAuditCreate: vi.fn(),
  mockEmailCreate: vi.fn(),
  mockNewsletterUpsert: vi.fn(),
}));

vi.mock('../src/infrastructure/prisma.js', () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique,
      update: mockUserUpdate,
    },
    saisine: {
      create: mockSaisineCreate,
      findUnique: mockSaisineFindUnique,
      update: mockSaisineUpdate,
    },
    auditLog: {
      create: mockAuditCreate,
    },
    emailQueue: {
      create: mockEmailCreate,
    },
    newsletterSubscriber: {
      upsert: mockNewsletterUpsert,
    },
  },
}));

import { createApp } from '../src/app.js';
import { signSessionToken } from '../src/middlewares/auth.js';

const app = createApp();

describe('IGTER API - Securite, RBAC et Saisines (ET-10)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuditCreate.mockResolvedValue({ id: 1 });
    mockEmailCreate.mockResolvedValue({ id: 1 });
    mockUserUpdate.mockResolvedValue({ id: 1 });
  });

  it('GET /health retourne 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'igter-api' });
  });

  it('POST /api/auth/login rejette un mauvais mot de passe et bloque un compte suspendu', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword123!', 10);

    mockUserFindUnique.mockResolvedValueOnce({
      id: 1,
      email: 'redacteur@igter.gouv.cd',
      fullName: 'Redacteur Test',
      passwordHash,
      role: UserRole.REDACTEUR,
      isSuspended: false,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    const failRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'redacteur@igter.gouv.cd', password: 'WrongPassword!' });

    expect(failRes.status).toBe(401);

    mockUserFindUnique.mockResolvedValueOnce({
      id: 2,
      email: 'suspendu@igter.gouv.cd',
      fullName: 'Compte Suspendu',
      passwordHash,
      role: UserRole.REDACTEUR,
      isSuspended: true,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    const suspendedRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'suspendu@igter.gouv.cd', password: 'CorrectPassword123!' });

    expect(suspendedRes.status).toBe(403);
  });

  it('RBAC : REDACTEUR ne peut pas publier un contenu (EB-02) et DANTIC_ADMIN ne peut pas consulter les saisines (7.1)', async () => {
    const redacteurToken = signSessionToken(10);
    mockUserFindUnique.mockResolvedValueOnce({
      id: 10,
      email: 'redacteur@igter.gouv.cd',
      fullName: 'Redacteur',
      role: UserRole.REDACTEUR,
      assignedLevel: null,
      assignedProvince: null,
      assignedPool: null,
      isSuspended: false,
      lastActivityAt: new Date(),
    });

    const publishRes = await request(app)
      .post('/api/admin/contents/1/publish')
      .set('Authorization', `Bearer ${redacteurToken}`);

    expect(publishRes.status).toBe(403);

    const danticToken = signSessionToken(11);
    mockUserFindUnique.mockResolvedValueOnce({
      id: 11,
      email: 'dantic@igter.gouv.cd',
      fullName: 'Admin DANTIC',
      role: UserRole.DANTIC_ADMIN,
      assignedLevel: null,
      assignedProvince: null,
      assignedPool: null,
      isSuspended: false,
      lastActivityAt: new Date(),
    });

    const saisinesRes = await request(app)
      .get('/api/admin/saisines')
      .set('Authorization', `Bearer ${danticToken}`);

    expect(saisinesRes.status).toBe(403);
  });

  it('POST /api/saisines valide le depot public et genere numero + code secret', async () => {
    mockSaisineCreate.mockImplementation(async ({ data }) => ({
      id: 42,
      dossierNumber: data.dossierNumber,
      status: SaisineStatus.RECUE,
      createdAt: new Date('2026-12-01T10:00:00Z'),
    }));

    const badRes = await request(app).post('/api/saisines').send({
      declarantType: DeclarantType.ANONYME,
      factType: FactType.PLAINTE,
      description: 'Trop court',
    });
    expect(badRes.status).toBe(400);

    const okRes = await request(app).post('/api/saisines').send({
      declarantType: DeclarantType.ANONYME,
      factType: FactType.DENONCIATION,
      theme: 'Tracasserie administrative ou fiscale illegale',
      targetEntity: 'Service local de test',
      province: 'Kinshasa',
      description:
        'Description suffisamment detaillee de faits constates dans le cadre dun controle territorial.',
      honestyAccepted: true,
    });

    expect(okRes.status).toBe(201);
    expect(okRes.body.dossierNumber).toMatch(/^IGTER-\d{4}-/);
    expect(okRes.body.secretCode).toBeTruthy();
    expect(okRes.body.slaBusinessDays).toBe(5);
  });

  it('POST /api/saisines/track masque les notes internes et verrouille apres 5 echecs', async () => {
    const validSecret = 'ABCD-1234-EF';
    const secretCodeHash = await bcrypt.hash(validSecret, 10);

    mockSaisineFindUnique.mockResolvedValueOnce({
      id: 42,
      dossierNumber: 'IGTER-2026-ABC123',
      secretCodeHash,
      channel: SaisineChannel.ONLINE,
      factType: FactType.PLAINTE,
      theme: 'Litige de gouvernance',
      province: 'Kinshasa',
      status: SaisineStatus.EN_COURS_EXAMEN,
      qualification: SaisineQualification.RECEVABLE,
      attributionLevel: null,
      trackFailedAttempts: 0,
      trackLockedUntil: null,
      createdAt: new Date('2026-12-01T10:00:00Z'),
      updatedAt: new Date('2026-12-02T10:00:00Z'),
      history: [
        {
          id: 1,
          action: 'DEPOT_EN_LIGNE',
          statusAfter: SaisineStatus.RECUE,
          publicNote: 'Enregistre.',
          createdAt: new Date('2026-12-01T10:00:00Z'),
        },
      ],
      complements: [],
    });

    const okTrack = await request(app)
      .post('/api/saisines/track')
      .send({ dossierNumber: 'IGTER-2026-ABC123', secretCode: validSecret });

    expect(okTrack.status).toBe(200);
    expect(okTrack.body.dossier.secretCodeHash).toBeUndefined();
    expect(okTrack.body.dossier.history[0].internalNote).toBeUndefined();

    // Simulation du 5e echec -> verrouillage
    mockSaisineFindUnique.mockResolvedValueOnce({
      id: 42,
      dossierNumber: 'IGTER-2026-ABC123',
      secretCodeHash,
      trackFailedAttempts: 4,
      trackLockedUntil: null,
      history: [],
      complements: [],
    });
    mockSaisineUpdate.mockResolvedValueOnce({ id: 42 });

    const fifthFail = await request(app)
      .post('/api/saisines/track')
      .send({ dossierNumber: 'IGTER-2026-ABC123', secretCode: 'WRONG-CODE' });
    expect(fifthFail.status).toBe(401);
    expect(mockSaisineUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          trackFailedAttempts: 5,
        }),
      })
    );
  });
});
