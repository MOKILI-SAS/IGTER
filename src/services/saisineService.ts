export type SaisineDeclarantType = 'physique' | 'morale' | 'anonyme';
export type SaisineFactType = 'Plainte' | 'Dénonciation' | 'Réclamation';
export type SaisinePublicStatus =
  | 'Reçue'
  | "En cours d'examen"
  | 'Complément demandé'
  | 'Orientée vers le service compétent'
  | 'Clôturée';

export interface SaisineAttachmentMeta {
  name: string;
  size: number;
  type: string;
}

export interface SaisinePayload {
  declarantType: SaisineDeclarantType;
  fullName: string;
  organizationName: string;
  representativeName: string;
  address: string;
  phone: string;
  email: string;
  factType: SaisineFactType;
  theme: string;
  targetEntity: string;
  province: string;
  territory: string;
  period: string;
  description: string;
  attachments: File[];
}

export interface SaisineComplement {
  id: string;
  date: string;
  message: string;
  attachments: SaisineAttachmentMeta[];
}

export interface SaisineRecord {
  dossierNumber: string;
  secretCode: string;
  createdAt: string;
  mode: 'api' | 'demo';
  status: SaisinePublicStatus;
  isAnonymous: boolean;
  factType: SaisineFactType;
  theme: string;
  province: string;
  territory: string;
  targetEntity: string;
  period: string;
  description: string;
  attachments: SaisineAttachmentMeta[];
  complements: SaisineComplement[];
  timeline: { date: string; status: SaisinePublicStatus; note: string }[];
}

const DEMO_STORE_KEY = 'igter_demo_saisines_v1';
const DRAFT_STORE_KEY = 'igter_saisine_draft_v1';
const TRACK_LOCK_KEY = 'igter_track_attempts_v1';

export const saisineThemes = [
  "Illégalité d'un acte administratif territorial",
  "Abus d'autorité ou manquement déontologique",
  'Irrégularité financière ou gestion publique locale',
  'Dysfonctionnement d’un service territorial / ETD',
  'Non-exécution d’instructions ou textes réglementaires',
  'Autre fait relevant du contrôle de l’IGTER',
];

export async function validateAttachmentFile(file: File): Promise<string | null> {
  const maxBytes = 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    return `${file.name} dépasse la taille maximale autorisée de 10 Mo.`;
  }

  const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png'];
  if (!allowedMimes.includes(file.type)) {
    return `${file.name} : format non autorisé (PDF, JPG ou PNG uniquement).`;
  }

  // Verification des octets d'en-tete reels (magic bytes, ES-05)
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isPdf =
    header[0] === 0x25 &&
    header[1] === 0x50 &&
    header[2] === 0x44 &&
    header[3] === 0x46; // %PDF
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng =
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47;

  if (!isPdf && !isJpeg && !isPng) {
    return `${file.name} : le contenu réel du fichier ne correspond pas à un PDF, JPG ou PNG valide.`;
  }

  return null;
}

function generateDossierNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `IGTER-${year}-${rand}`;
}

function generateSecretCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function readDemoStore(): Record<string, SaisineRecord> {
  try {
    const raw = localStorage.getItem(DEMO_STORE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SaisineRecord>) : {};
  } catch {
    return {};
  }
}

function writeDemoStore(store: Record<string, SaisineRecord>): void {
  try {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function saveDraft(draft: Record<string, unknown>): void {
  try {
    localStorage.setItem(DRAFT_STORE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

export function loadDraft<T>(): T | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORE_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_STORE_KEY);
  } catch {
    // Ignore
  }
}

export async function submitSaisine(payload: SaisinePayload): Promise<SaisineRecord> {
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  if (apiUrl) {
    const formData = new FormData();
    formData.append('declarantType', payload.declarantType);
    formData.append('fullName', payload.fullName);
    formData.append('organizationName', payload.organizationName);
    formData.append('representativeName', payload.representativeName);
    formData.append('address', payload.address);
    formData.append('phone', payload.phone);
    formData.append('email', payload.email);
    formData.append('factType', payload.factType);
    formData.append('theme', payload.theme);
    formData.append('targetEntity', payload.targetEntity);
    formData.append('province', payload.province);
    formData.append('territory', payload.territory);
    formData.append('period', payload.period);
    formData.append('description', payload.description);
    payload.attachments.forEach((f) => formData.append('attachments', f));

    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/saisines`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      throw new Error("Impossible d'enregistrer la saisine auprès du serveur.");
    }
    return (await res.json()) as SaisineRecord;
  }

  // Mode presentation / demo local (lorsqu'aucun backend VITE_API_URL n'est raccorde)
  const dossierNumber = generateDossierNumber();
  const secretCode = generateSecretCode();
  const now = new Date().toISOString();

  const record: SaisineRecord = {
    dossierNumber,
    secretCode,
    createdAt: now,
    mode: 'demo',
    status: 'Reçue',
    isAnonymous: payload.declarantType === 'anonyme',
    factType: payload.factType,
    theme: payload.theme,
    province: payload.province,
    territory: payload.territory,
    targetEntity: payload.targetEntity,
    period: payload.period,
    description: payload.description,
    attachments: payload.attachments.map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
    })),
    complements: [],
    timeline: [
      {
        date: now,
        status: 'Reçue',
        note:
          payload.declarantType === 'anonyme'
            ? 'Signalement enregistré sans identité en réception centrale (mode démonstration).'
            : 'Saisine enregistrée en réception centrale (mode démonstration).',
      },
    ],
  };

  const store = readDemoStore();
  store[dossierNumber] = record;
  writeDemoStore(store);
  return record;
}

interface AttemptState {
  failedCount: number;
  lockedUntil: number | null;
}

function getAttemptState(): AttemptState {
  try {
    const raw = localStorage.getItem(TRACK_LOCK_KEY);
    return raw ? (JSON.parse(raw) as AttemptState) : { failedCount: 0, lockedUntil: null };
  } catch {
    return { failedCount: 0, lockedUntil: null };
  }
}

function setAttemptState(state: AttemptState): void {
  try {
    localStorage.setItem(TRACK_LOCK_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function getTrackingLockRemainingSeconds(): number {
  const state = getAttemptState();
  if (!state.lockedUntil) return 0;
  const diff = Math.ceil((state.lockedUntil - Date.now()) / 1000);
  if (diff <= 0) {
    setAttemptState({ failedCount: 0, lockedUntil: null });
    return 0;
  }
  return diff;
}

export async function lookupSaisine(
  dossierNumber: string,
  secretCode: string
): Promise<{ record: SaisineRecord | null; error?: string }> {
  const lockSec = getTrackingLockRemainingSeconds();
  if (lockSec > 0) {
    return {
      record: null,
      error: `Accès temporairement bloqué après plusieurs codes erronés. Réessayez dans ${lockSec} secondes.`,
    };
  }

  const normalizedRef = dossierNumber.trim().toUpperCase();
  const normalizedCode = secretCode.trim().toUpperCase();
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  if (apiUrl) {
    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/saisines/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dossierNumber: normalizedRef, secretCode: normalizedCode }),
    });
    if (res.status === 429) {
      return { record: null, error: 'Trop de tentatives. Veuillez patienter avant de réessayer.' };
    }
    if (!res.ok) {
      return { record: null, error: 'Numéro de dossier ou code secret incorrect.' };
    }
    const data = (await res.json()) as SaisineRecord;
    return { record: data };
  }

  const store = readDemoStore();
  const found = store[normalizedRef];
  if (!found || found.secretCode !== normalizedCode) {
    const prev = getAttemptState();
    const nextCount = prev.failedCount + 1;
    if (nextCount >= 5) {
      setAttemptState({ failedCount: nextCount, lockedUntil: Date.now() + 60_000 });
      return {
        record: null,
        error: 'Accès temporairement bloqué (60 s) après 5 tentatives erronées (exigence ES-13).',
      };
    }
    setAttemptState({ failedCount: nextCount, lockedUntil: null });
    return {
      record: null,
      error: `Numéro de dossier ou code secret invalide (${5 - nextCount} tentative(s) restante(s)).`,
    };
  }

  setAttemptState({ failedCount: 0, lockedUntil: null });
  return { record: found };
}

export async function addSaisineComplement(
  dossierNumber: string,
  secretCode: string,
  message: string,
  files: File[]
): Promise<SaisineRecord> {
  const normalizedRef = dossierNumber.trim().toUpperCase();
  const normalizedCode = secretCode.trim().toUpperCase();
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  if (apiUrl) {
    const formData = new FormData();
    formData.append('secretCode', normalizedCode);
    formData.append('message', message);
    files.forEach((f) => formData.append('attachments', f));

    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/saisines/${encodeURIComponent(normalizedRef)}/complements`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      throw new Error("Impossible d'ajouter le complément.");
    }
    return (await res.json()) as SaisineRecord;
  }

  const store = readDemoStore();
  const found = store[normalizedRef];
  if (!found || found.secretCode !== normalizedCode) {
    throw new Error('Dossier introuvable ou code secret invalide.');
  }

  const now = new Date().toISOString();
  const complement: SaisineComplement = {
    id: `CMP-${Date.now()}`,
    date: now,
    message,
    attachments: files.map((f) => ({ name: f.name, size: f.size, type: f.type })),
  };

  const updated: SaisineRecord = {
    ...found,
    complements: [...found.complements, complement],
    timeline: [
      ...found.timeline,
      {
        date: now,
        status: found.status,
        note: `Complément ajouté par le plaignant (${files.length} pièce(s) jointe(s)).`,
      },
    ],
  };

  store[normalizedRef] = updated;
  writeDemoStore(store);
  return updated;
}
