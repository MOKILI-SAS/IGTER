import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  FilePlus2,
  FileText,
  Lock,
  LogOut,
  Mail,
  Plus,
  Send,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { provinces } from '../data/stats';
import { saisineThemes } from '../services/saisineService';

type UserRole =
  | 'AGENT_RECEPTION'
  | 'AGENT_TRAITANT'
  | 'HIERARCHIE'
  | 'REDACTEUR'
  | 'VALIDATEUR'
  | 'DANTIC_ADMIN';

interface AdminSessionUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  assignedLevel?: string | null;
  assignedProvince?: string | null;
}

interface AdminSaisineRow {
  id: number;
  dossierNumber: string;
  channel: 'ONLINE' | 'PAPER';
  factType: string;
  theme: string;
  targetEntity: string;
  province: string;
  status: string;
  qualification: string;
  attributionLevel?: string | null;
  attributionTarget?: string | null;
  attributionValidated?: boolean;
  priority: string;
  slaBreached?: boolean;
  businessDaysElapsed?: number;
  createdAt: string;
}

interface AdminContentRow {
  id: number;
  slug: string;
  type: string;
  title: string;
  summary?: string | null;
  status: 'DRAFT' | 'SUBMITTED' | 'PUBLISHED' | 'TRASHED';
  updatedAt: string;
}

interface AdminUserRow {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  assignedLevel?: string | null;
  assignedProvince?: string | null;
  isSuspended: boolean;
  twoFactorEnabled: boolean;
}

interface AuditLogRow {
  id: number;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  createdAt: string;
}

interface NewsletterSubscriberRow {
  id: number;
  email: string;
  confirmed: boolean;
  createdAt: string;
  unsubscribedAt?: string | null;
}

const ROLE_LABELS: Record<UserRole, string> = {
  AGENT_RECEPTION: 'Agent de réception (Guichet central)',
  AGENT_TRAITANT: 'Agent traitant / Inspecteur',
  HIERARCHIE: 'Hiérarchie IGTER (IG / IGA / Coordination)',
  REDACTEUR: 'Rédacteur éditorial (DANTIC)',
  VALIDATEUR: 'Validateur de publication',
  DANTIC_ADMIN: 'Administrateur technique (DANTIC)',
};

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

function readCsrfCookie(): string {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('igter_csrf='));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

const DEMO_SAISINES: AdminSaisineRow[] = [
  {
    id: 1,
    dossierNumber: 'IGTER-2026-DEMO01',
    channel: 'ONLINE',
    factType: 'DENONCIATION',
    theme: 'Tracasserie administrative ou fiscale illégale',
    targetEntity: 'Poste de perception locale (Dossier modèle)',
    province: 'Kinshasa',
    status: 'RECUE',
    qualification: 'EN_ATTENTE',
    priority: 'HAUTE',
    slaBreached: true,
    businessDaysElapsed: 6,
    createdAt: '2026-11-26T09:30:00Z',
  },
  {
    id: 2,
    dossierNumber: 'IGTER-2026-DEMO02',
    channel: 'PAPER',
    factType: 'RECLAMATION',
    theme: 'Dysfonctionnement d’un service territorial / ETD',
    targetEntity: 'Administration territoriale provinciale (Dossier modèle)',
    province: 'Nord-Kivu',
    status: 'ORIENTEE',
    qualification: 'RECEVABLE',
    attributionLevel: 'POOL_ZONAL',
    attributionTarget: 'Pool Est (Nord-Kivu / Sud-Kivu / Ituri / Maniema)',
    attributionValidated: true,
    priority: 'MOYENNE',
    slaBreached: false,
    businessDaysElapsed: 2,
    createdAt: '2026-12-03T11:15:00Z',
  },
];

const DEMO_CONTENTS: AdminContentRow[] = [
  {
    id: 1,
    slug: 'communique-lancement-portail-igter',
    type: 'NEWS',
    title: 'Déploiement du portail numérique officiel et saisine en ligne de l’IGTER',
    summary: 'Présentation des modalités de dépôt électronique et du guichet de suivi sécurisé.',
    status: 'SUBMITTED',
    updatedAt: '2026-12-05T14:20:00Z',
  },
  {
    id: 2,
    slug: 'decret-19-13-organisation-igter',
    type: 'DOCUMENT',
    title: 'Décret n° 19/13 du 16 mai 2019 portant création et organisation de l’IGTER',
    summary: 'Texte organique de référence de l’Inspection Générale de la Territoriale.',
    status: 'PUBLISHED',
    updatedAt: '2026-12-01T10:00:00Z',
  },
];

const DEMO_USERS: AdminUserRow[] = [
  {
    id: 1,
    email: 'admin.dantic@igter.gouv.cd',
    fullName: 'Direction DANTIC (Compte modèle)',
    role: 'DANTIC_ADMIN',
    isSuspended: false,
    twoFactorEnabled: true,
  },
  {
    id: 2,
    email: 'reception.centrale@igter.gouv.cd',
    fullName: 'Guichet Central de Réception',
    role: 'AGENT_RECEPTION',
    assignedLevel: 'ADMINISTRATION_CENTRALE',
    isSuspended: false,
    twoFactorEnabled: true,
  },
  {
    id: 3,
    email: 'coordination@igter.gouv.cd',
    fullName: 'Coordination Hiérarchique IGTER',
    role: 'HIERARCHIE',
    assignedLevel: 'ADMINISTRATION_CENTRALE',
    isSuspended: false,
    twoFactorEnabled: true,
  },
];

const DEMO_LOGS: AuditLogRow[] = [
  {
    id: 1,
    actorEmail: 'reception.centrale@igter.gouv.cd',
    action: 'SAISINE_PAPER_CREATED',
    entityType: 'Saisine',
    entityId: 'IGTER-2026-DEMO02',
    createdAt: '2026-12-03T11:15:00Z',
  },
  {
    id: 2,
    actorEmail: 'coordination@igter.gouv.cd',
    action: 'SAISINE_ATTRIBUTED',
    entityType: 'Saisine',
    entityId: 'IGTER-2026-DEMO02',
    createdAt: '2026-12-04T08:40:00Z',
  },
];

const AdminPage: React.FC = () => {
  const isLiveApi = Boolean(API_BASE);
  const [user, setUser] = useState<AdminSessionUser | null>(null);
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'saisines' | 'paper' | 'contents' | 'users' | 'audit' | 'newsletter'
  >('dashboard');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [saisines, setSaisines] = useState<AdminSaisineRow[]>(DEMO_SAISINES);
  const [contents, setContents] = useState<AdminContentRow[]>(DEMO_CONTENTS);
  const [usersList, setUsersList] = useState<AdminUserRow[]>(DEMO_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>(DEMO_LOGS);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRow[]>([]);

  const [newContentTitle, setNewContentTitle] = useState('');
  const [newContentSlug, setNewContentSlug] = useState('');
  const [newContentType, setNewContentType] = useState('NEWS');
  const [newContentSummary, setNewContentSummary] = useState('');
  const [newContentBody, setNewContentBody] = useState('');

  const [paperTheme, setPaperTheme] = useState(saisineThemes[0]);
  const [paperProvince, setPaperProvince] = useState('Kinshasa');
  const [paperTarget, setPaperTarget] = useState('');
  const [paperDescription, setPaperDescription] = useState('');

  const canAccessSaisines =
    user &&
    (user.role === 'AGENT_RECEPTION' ||
      user.role === 'AGENT_TRAITANT' ||
      user.role === 'HIERARCHIE');
  const canAccessEditorial =
    user &&
    (user.role === 'REDACTEUR' ||
      user.role === 'VALIDATEUR' ||
      user.role === 'DANTIC_ADMIN' ||
      user.role === 'HIERARCHIE');
  const canPublish =
    user && (user.role === 'VALIDATEUR' || user.role === 'DANTIC_ADMIN');
  const canManageUsers = user && user.role === 'DANTIC_ADMIN';
  const canViewAudit =
    user && (user.role === 'DANTIC_ADMIN' || user.role === 'HIERARCHIE');
  const canViewNewsletter =
    user && (user.role === 'DANTIC_ADMIN' || user.role === 'VALIDATEUR');

  const apiFetch = async (path: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && !(init.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
    const csrf = readCsrfCookie();
    if (csrf && init.method && init.method !== 'GET') {
      headers.set('X-CSRF-Token', csrf);
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Erreur API (${res.status})`);
    }
    return data;
  };

  const loadWorkspaceData = async (currentUser: AdminSessionUser) => {
    if (!isLiveApi) return;

    try {
      if (
        currentUser.role === 'AGENT_RECEPTION' ||
        currentUser.role === 'AGENT_TRAITANT' ||
        currentUser.role === 'HIERARCHIE'
      ) {
        const sRes = await apiFetch('/api/admin/saisines');
        setSaisines(sRes.items || []);
      }
      if (
        currentUser.role === 'REDACTEUR' ||
        currentUser.role === 'VALIDATEUR' ||
        currentUser.role === 'DANTIC_ADMIN' ||
        currentUser.role === 'HIERARCHIE'
      ) {
        const cRes = await apiFetch('/api/admin/contents');
        setContents(cRes.items || []);
      }
      if (currentUser.role === 'DANTIC_ADMIN') {
        const uRes = await apiFetch('/api/users');
        setUsersList(uRes.users || []);
      }
      if (currentUser.role === 'DANTIC_ADMIN' || currentUser.role === 'HIERARCHIE') {
        const aRes = await apiFetch('/api/audit');
        setAuditLogs(aRes.logs || []);
      }
      if (currentUser.role === 'DANTIC_ADMIN' || currentUser.role === 'VALIDATEUR') {
        const nRes = await apiFetch('/api/newsletter/subscribers');
        setSubscribers(nRes.subscribers || []);
      }
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Erreur de chargement.');
    }
  };

  useEffect(() => {
    if (!isLiveApi) return;
    apiFetch('/api/auth/me')
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          loadWorkspaceData(data.user);
        }
      })
      .catch(() => {
        // Session absente
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          totpCode: totpCode.trim() || undefined,
        }),
      });
      setUser(data.user);
      setRequiresTwoFactor(false);
      await loadWorkspaceData(data.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Echec de connexion.';
      if (msg.toLowerCase().includes('2fa')) {
        setRequiresTwoFactor(true);
      }
      setLoginError(msg);
    } finally {
      setLoading(false);
    }
  };

  const enterPreviewRole = (role: UserRole) => {
    const previewUser: AdminSessionUser = {
      id: 99,
      email: `${role.toLowerCase()}@igter.gouv.cd`,
      fullName: `Aperçu — ${ROLE_LABELS[role]}`,
      role,
      assignedLevel: 'ADMINISTRATION_CENTRALE',
    };
    setUser(previewUser);
    setActionMessage(
      `Session de présentation ouverte avec le profil « ${ROLE_LABELS[role]} ».`
    );
    if (role === 'DANTIC_ADMIN') {
      setActiveTab('users');
    } else if (role === 'REDACTEUR' || role === 'VALIDATEUR') {
      setActiveTab('contents');
    } else if (role === 'AGENT_TRAITANT') {
      setActiveTab('saisines');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = async () => {
    if (isLiveApi) {
      await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    }
    setUser(null);
    setActionMessage(null);
  };

  const handleQualifySaisine = async (id: number, qualification: 'RECEVABLE' | 'INCOMPLETE') => {
    setActionMessage(null);
    if (!isLiveApi) {
      setSaisines((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                qualification,
                status: qualification === 'INCOMPLETE' ? 'COMPLEMENT_DEMANDE' : 'EN_COURS_EXAMEN',
              }
            : s
        )
      );
      setActionMessage(`Dossier #${id} pré-qualifié : ${qualification}.`);
      return;
    }

    try {
      await apiFetch(`/api/admin/saisines/${id}/qualify`, {
        method: 'PATCH',
        body: JSON.stringify({ qualification }),
      });
      if (user) await loadWorkspaceData(user);
      setActionMessage(`Qualification enregistrée (${qualification}).`);
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Action refusée.');
    }
  };

  const handleAttributeSaisine = async (id: number, province: string) => {
    setActionMessage(null);
    if (!isLiveApi) {
      setSaisines((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status: 'ORIENTEE',
                attributionLevel: 'INSPECTION_PROVINCIALE',
                attributionTarget: `Inspection Provinciale — ${province}`,
                attributionValidated: true,
                slaBreached: false,
              }
            : s
        )
      );
      setActionMessage(`Attribution hiérarchique validée vers l'Inspection Provinciale (${province}).`);
      return;
    }

    try {
      await apiFetch(`/api/admin/saisines/${id}/attribute`, {
        method: 'PATCH',
        body: JSON.stringify({
          attributionLevel: 'INSPECTION_PROVINCIALE',
          attributionTarget: `Inspection Provinciale — ${province}`,
        }),
      });
      if (user) await loadWorkspaceData(user);
      setActionMessage('Attribution hiérarchique validée.');
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Action refusée.');
    }
  };

  const handleCreatePaperSaisine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperTarget.trim() || paperDescription.trim().length < 20) {
      setActionMessage('Veuillez renseigner l’entité visée et une description détaillée (20 caractères min.).');
      return;
    }

    if (!isLiveApi) {
      const next: AdminSaisineRow = {
        id: saisines.length + 1,
        dossierNumber: `IGTER-2026-PAP${String(saisines.length + 10).padStart(3, '0')}`,
        channel: 'PAPER',
        factType: 'PLAINTE',
        theme: paperTheme,
        targetEntity: paperTarget.trim(),
        province: paperProvince,
        status: 'RECUE',
        qualification: 'EN_ATTENTE',
        priority: 'MOYENNE',
        slaBreached: false,
        businessDaysElapsed: 0,
        createdAt: new Date().toISOString(),
      };
      setSaisines([next, ...saisines]);
      setPaperTarget('');
      setPaperDescription('');
      setActiveTab('saisines');
      setActionMessage(`Saisine papier enregistrée : ${next.dossierNumber}.`);
      return;
    }

    try {
      const created = await apiFetch('/api/admin/saisines/paper', {
        method: 'POST',
        body: JSON.stringify({
          declarantType: 'ANONYME',
          factType: 'PLAINTE',
          theme: paperTheme,
          targetEntity: paperTarget.trim(),
          province: paperProvince,
          description: paperDescription.trim(),
        }),
      });
      if (user) await loadWorkspaceData(user);
      setPaperTarget('');
      setPaperDescription('');
      setActiveTab('saisines');
      setActionMessage(`Saisine papier créée : ${created.dossierNumber} (Code suivi : ${created.secretCode}).`);
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Erreur d’enregistrement.');
    }
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContentTitle.trim() || !newContentSlug.trim()) return;

    if (!isLiveApi) {
      const created: AdminContentRow = {
        id: contents.length + 1,
        slug: newContentSlug.trim(),
        type: newContentType,
        title: newContentTitle.trim(),
        summary: newContentSummary.trim(),
        status: 'DRAFT',
        updatedAt: new Date().toISOString(),
      };
      setContents([created, ...contents]);
      setNewContentTitle('');
      setNewContentSlug('');
      setNewContentSummary('');
      setNewContentBody('');
      setActionMessage('Brouillon enregistré. Soumettez-le au Validateur pour publication (EB-02).');
      return;
    }

    try {
      await apiFetch('/api/admin/contents', {
        method: 'POST',
        body: JSON.stringify({
          slug: newContentSlug.trim(),
          type: newContentType,
          title: newContentTitle.trim(),
          summary: newContentSummary.trim() || undefined,
          body: newContentBody.trim() || undefined,
        }),
      });
      if (user) await loadWorkspaceData(user);
      setNewContentTitle('');
      setNewContentSlug('');
      setNewContentSummary('');
      setNewContentBody('');
      setActionMessage('Contenu enregistré au statut Brouillon (DRAFT).');
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Erreur de création.');
    }
  };

  const handleContentTransition = async (
    id: number,
    action: 'submit' | 'publish' | 'trash' | 'restore'
  ) => {
    setActionMessage(null);
    if (!isLiveApi) {
      setContents((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          if (action === 'submit') return { ...item, status: 'SUBMITTED' };
          if (action === 'publish') return { ...item, status: 'PUBLISHED' };
          if (action === 'trash') return { ...item, status: 'TRASHED' };
          return { ...item, status: 'DRAFT' };
        })
      );
      setActionMessage(`Workflow éditorial exécuté : ${action}.`);
      return;
    }

    try {
      const endpoint =
        action === 'trash'
          ? `/api/admin/contents/${id}/trash`
          : `/api/admin/contents/${id}/${action}`;
      await apiFetch(endpoint, { method: 'POST' });
      if (user) await loadWorkspaceData(user);
      setActionMessage('Statut éditorial mis à jour.');
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Opération refusée par le RBAC.');
    }
  };

  const slaBreachedCount = saisines.filter((s) => s.slaBreached).length;

  return (
    <div className="bg-igter-light min-h-screen pb-20">
      <section className="relative bg-gradient-to-br from-igter-navy via-[#06326e] to-igter-blue text-white pt-10 pb-14">
        <div className="container mx-auto px-4 max-w-6xl">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-xs text-white/75 mb-4">
            <Link to="/" className="hover:text-white transition-colors">
              Accueil
            </Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span className="text-white font-semibold">Espace Agents</span>
          </nav>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white">
            Espace Agents & Back-Office IGTER
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/85 max-w-3xl leading-relaxed">
            Portail interne sécurisé : gestion des saisines (réception, qualification, attribution), workflow
            éditorial et administration DANTIC.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-6xl py-10">
        {!isLiveApi && (
          <div className="mb-6 bg-amber-50 border border-amber-300 rounded-2xl p-4 text-sm text-amber-900 flex items-start gap-3">
            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-700" />
            <div>
              <p className="font-bold">Mode présentation statique (sans serveur API configuré)</p>
              <p className="mt-1">
                L’API Node/MySQL (`apps/api/`) est prête pour le déploiement serveur. Sur cette prévisualisation statique
                (`VITE_API_URL` non défini), vous pouvez tester les 6 profils métiers et leurs cloisonnements RBAC sur des
                données modèles locales.
              </p>
            </div>
          </div>
        )}

        {!user ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-igter-navy text-white flex items-center justify-center">
                  <Lock size={20} />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-xl text-igter-navy">
                    Connexion Agent IGTER
                  </h2>
                  <p className="text-xs text-igter-slate">
                    Authentification sécurisée avec 2FA et expiration d’inactivité (30 min).
                  </p>
                </div>
              </div>

              {loginError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-sm font-semibold text-igter-navy mb-1">
                    Courriel institutionnel
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@igter.gouv.cd"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-igter-blue"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="block text-sm font-semibold text-igter-navy mb-1">
                    Mot de passe (min. 12 caractères)
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-igter-blue"
                  />
                </div>

                {requiresTwoFactor && (
                  <div>
                    <label htmlFor="admin-totp" className="block text-sm font-semibold text-igter-navy mb-1">
                      Code 2FA (TOTP)
                    </label>
                    <input
                      id="admin-totp"
                      type="text"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-igter-blue"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !isLiveApi}
                  className="w-full py-3 rounded-xl bg-igter-navy text-white font-semibold text-sm hover:bg-igter-blue transition-colors disabled:opacity-50"
                >
                  {loading ? 'Vérification...' : isLiveApi ? 'Se connecter' : 'Connexion API requise en production'}
                </button>
              </form>
            </div>

            {!isLiveApi && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
                <h2 className="font-heading font-bold text-xl text-igter-navy mb-2">
                  Aperçu par rôle métier (Mode présentation)
                </h2>
                <p className="text-sm text-igter-slate mb-5">
                  Sélectionnez l’un des 6 profils définis au Cahier des charges pour inspecter le cloisonnement
                  des droits :
                </p>

                <div className="space-y-2.5">
                  {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => enterPreviewRole(role)}
                      className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 hover:border-igter-blue hover:bg-igter-light transition-colors flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-sm text-igter-navy">{ROLE_LABELS[role]}</p>
                        <p className="text-xs text-igter-slate">
                          {role === 'DANTIC_ADMIN' &&
                            'Gestion comptes, audit, CMS — aucun accès aux dossiers de saisine (Section 7.1)'}
                          {role === 'REDACTEUR' &&
                            'Rédaction brouillons & soumission — publication bloquée'}
                          {role === 'VALIDATEUR' &&
                            'Validation & publication des contenus, corbeille et lettre d’information'}
                          {role === 'AGENT_RECEPTION' &&
                            'Réception centrale, saisie papier (ES-19), pré-qualification'}
                          {role === 'AGENT_TRAITANT' &&
                            'Traitement des dossiers attribués, historique et pièces'}
                          {role === 'HIERARCHIE' &&
                            'Tableaux de bord KPI, alerte SLA 5 jours, attribution officielle'}
                        </p>
                      </div>
                      <Eye size={16} className="text-igter-blue shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-igter-navy text-white flex items-center justify-center">
                  <Shield size={18} />
                </div>
                <div>
                  <p className="font-bold text-sm text-igter-navy">{user.fullName}</p>
                  <p className="text-xs text-igter-slate">
                    Rôle actif : <span className="font-semibold text-igter-blue">{ROLE_LABELS[user.role]}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-igter-navy hover:bg-gray-100"
              >
                <LogOut size={14} /> Quitter la session
              </button>
            </div>

            {actionMessage && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-sm text-igter-navy flex items-center gap-2">
                <CheckCircle2 size={16} className="text-igter-blue shrink-0" />
                <span>{actionMessage}</span>
              </div>
            )}

            {/* Navigation des modules selon RBAC strict */}
            <div className="flex flex-wrap gap-2">
              {canAccessSaisines && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('dashboard')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                      activeTab === 'dashboard'
                        ? 'bg-igter-navy text-white'
                        : 'bg-white border border-gray-200 text-igter-navy'
                    }`}
                  >
                    <Activity size={14} /> Tableau de bord & SLA
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('saisines')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                      activeTab === 'saisines'
                        ? 'bg-igter-navy text-white'
                        : 'bg-white border border-gray-200 text-igter-navy'
                    }`}
                  >
                    <ClipboardList size={14} /> Dossiers de saisine ({saisines.length})
                  </button>
                </>
              )}

              {(user.role === 'AGENT_RECEPTION' || user.role === 'HIERARCHIE') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('paper')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    activeTab === 'paper'
                      ? 'bg-igter-navy text-white'
                      : 'bg-white border border-gray-200 text-igter-navy'
                  }`}
                >
                  <FilePlus2 size={14} /> Saisine papier (ES-19)
                </button>
              )}

              {canAccessEditorial && (
                <button
                  type="button"
                  onClick={() => setActiveTab('contents')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    activeTab === 'contents'
                      ? 'bg-igter-navy text-white'
                      : 'bg-white border border-gray-200 text-igter-navy'
                  }`}
                >
                  <FileText size={14} /> Contenus éditoriaux ({contents.length})
                </button>
              )}

              {canManageUsers && (
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    activeTab === 'users'
                      ? 'bg-igter-navy text-white'
                      : 'bg-white border border-gray-200 text-igter-navy'
                  }`}
                >
                  <Users size={14} /> Utilisateurs DANTIC
                </button>
              )}

              {canViewAudit && (
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    activeTab === 'audit'
                      ? 'bg-igter-navy text-white'
                      : 'bg-white border border-gray-200 text-igter-navy'
                  }`}
                >
                  <Shield size={14} /> Journal d’audit
                </button>
              )}

              {canViewNewsletter && (
                <button
                  type="button"
                  onClick={() => setActiveTab('newsletter')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    activeTab === 'newsletter'
                      ? 'bg-igter-navy text-white'
                      : 'bg-white border border-gray-200 text-igter-navy'
                  }`}
                >
                  <Mail size={14} /> Abonnés Lettre d’information
                </button>
              )}
            </div>

            {user.role === 'DANTIC_ADMIN' && (
              <div className="bg-slate-100 border border-slate-300 rounded-xl p-3 text-xs text-slate-700">
                Conformité Section 7.1 : l’administrateur technique DANTIC gère les comptes, l’audit technique et la
                maintenance, sans accès au contenu confidentiel des saisines ni à leur traitement.
              </div>
            )}

            {/* Onglet Tableau de bord SLA */}
            {activeTab === 'dashboard' && canAccessSaisines && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-gray-200 p-5">
                  <p className="text-xs text-igter-slate">Total des saisines enregistrées</p>
                  <p className="font-heading font-bold text-3xl text-igter-navy mt-1">{saisines.length}</p>
                </div>
                <div className="bg-white rounded-2xl border border-gray-200 p-5">
                  <p className="text-xs text-igter-slate">En attente d’attribution</p>
                  <p className="font-heading font-bold text-3xl text-igter-blue mt-1">
                    {saisines.filter((s) => !s.attributionValidated).length}
                  </p>
                </div>
                <div
                  className={`rounded-2xl border p-5 ${
                    slaBreachedCount > 0 ? 'bg-red-50 border-red-300' : 'bg-white border-gray-200'
                  }`}
                >
                  <p className="text-xs text-igter-slate flex items-center gap-1">
                    <Clock size={13} /> Délai SLA dépassé (&gt; 5 jours ouvrables)
                  </p>
                  <p className="font-heading font-bold text-3xl text-igter-red mt-1">{slaBreachedCount}</p>
                </div>
                <div className="bg-white rounded-2xl border border-gray-200 p-5">
                  <p className="text-xs text-igter-slate">Dossiers orientés / traités</p>
                  <p className="font-heading font-bold text-3xl text-emerald-700 mt-1">
                    {saisines.filter((s) => s.status === 'ORIENTEE' || s.status === 'CLOTUREE').length}
                  </p>
                </div>
              </div>
            )}

            {/* Onglet Saisines */}
            {activeTab === 'saisines' && canAccessSaisines && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-igter-light border-b border-gray-200 text-xs uppercase text-igter-slate">
                      <tr>
                        <th className="py-3.5 px-4">Dossier</th>
                        <th className="py-3.5 px-4">Province & Canal</th>
                        <th className="py-3.5 px-4">Objet</th>
                        <th className="py-3.5 px-4">Statut / SLA</th>
                        <th className="py-3.5 px-4">Actions autorisées</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {saisines.map((s) => (
                        <tr key={s.id} className="hover:bg-gray-50/70">
                          <td className="py-4 px-4 align-top">
                            <p className="font-mono font-bold text-igter-navy">{s.dossierNumber}</p>
                            <span className="text-[11px] text-igter-slate">{s.factType}</span>
                          </td>
                          <td className="py-4 px-4 align-top">
                            <p className="font-semibold text-igter-navy">{s.province}</p>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-igter-slate">
                              {s.channel === 'PAPER' ? 'Guichet papier' : 'En ligne'}
                            </span>
                          </td>
                          <td className="py-4 px-4 align-top max-w-xs">
                            <p className="font-medium text-igter-navy">{s.theme}</p>
                            <p className="text-xs text-igter-slate mt-0.5">{s.targetEntity}</p>
                          </td>
                          <td className="py-4 px-4 align-top">
                            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-igter-light text-igter-navy">
                              {s.status} ({s.qualification})
                            </span>
                            {s.slaBreached && (
                              <p className="text-[11px] font-bold text-igter-red mt-1">
                                Alerte SLA : {s.businessDaysElapsed ?? '> 5'} j ouvrables sans attribution
                              </p>
                            )}
                            {s.attributionTarget && (
                              <p className="text-[11px] text-emerald-700 mt-1">
                                Orienté : {s.attributionTarget}
                              </p>
                            )}
                          </td>
                          <td className="py-4 px-4 align-top space-y-1.5">
                            {(user.role === 'AGENT_RECEPTION' || user.role === 'HIERARCHIE') && (
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleQualifySaisine(s.id, 'RECEVABLE')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
                                >
                                  Recevable
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQualifySaisine(s.id, 'INCOMPLETE')}
                                  className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                                >
                                  Incomplète
                                </button>
                              </div>
                            )}

                            {user.role === 'HIERARCHIE' && !s.attributionValidated && (
                              <button
                                type="button"
                                onClick={() => handleAttributeSaisine(s.id, s.province)}
                                className="px-2.5 py-1 rounded-lg bg-igter-navy text-white text-xs font-semibold hover:bg-igter-blue inline-flex items-center gap-1"
                              >
                                <UserCheck size={12} /> Valider attribution
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Onglet Enregistrement saisine papier (ES-19) */}
            {activeTab === 'paper' && (
              <form
                onSubmit={handleCreatePaperSaisine}
                className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 space-y-4 max-w-2xl"
              >
                <h3 className="font-heading font-bold text-lg text-igter-navy">
                  Enregistrer une saisine reçue au guichet physique (papier)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="paper-theme" className="block text-xs font-semibold text-igter-navy mb-1">
                      Thématique
                    </label>
                    <select
                      id="paper-theme"
                      value={paperTheme}
                      onChange={(e) => setPaperTheme(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                    >
                      {saisineThemes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="paper-province" className="block text-xs font-semibold text-igter-navy mb-1">
                      Province concernée
                    </label>
                    <select
                      id="paper-province"
                      value={paperProvince}
                      onChange={(e) => setPaperProvince(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                    >
                      {provinces.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="paper-target" className="block text-xs font-semibold text-igter-navy mb-1">
                    Service ou entité territoriale concernée
                  </label>
                  <input
                    id="paper-target"
                    type="text"
                    required
                    value={paperTarget}
                    onChange={(e) => setPaperTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="paper-desc" className="block text-xs font-semibold text-igter-navy mb-1">
                    Synthèse du courrier reçu
                  </label>
                  <textarea
                    id="paper-desc"
                    required
                    rows={4}
                    value={paperDescription}
                    onChange={(e) => setPaperDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-igter-navy text-white text-sm font-semibold hover:bg-igter-blue"
                >
                  Enregistrer le dossier papier
                </button>
              </form>
            )}

            {/* Onglet CMS éditorial (EB-01 à EB-09) */}
            {activeTab === 'contents' && canAccessEditorial && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleCreateContent}
                  className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3"
                >
                  <h3 className="font-heading font-bold text-base text-igter-navy flex items-center gap-2">
                    <Plus size={16} /> Nouveau contenu (Brouillon)
                  </h3>
                  <p className="text-xs text-igter-slate">
                    Charte verrouillée (EB-09) : polices, couleurs et espacements sont gérés automatiquement par le site.
                  </p>
                  <div>
                    <label htmlFor="cms-type" className="block text-xs font-semibold text-igter-navy mb-1">
                      Catégorie
                    </label>
                    <select
                      id="cms-type"
                      value={newContentType}
                      onChange={(e) => setNewContentType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                    >
                      <option value="NEWS">Actualité / Communiqué</option>
                      <option value="DOCUMENT">Texte officiel / Rapport</option>
                      <option value="PAGE">Page institutionnelle</option>
                      <option value="FAQ">Foire aux questions</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cms-title" className="block text-xs font-semibold text-igter-navy mb-1">
                      Titre
                    </label>
                    <input
                      id="cms-title"
                      type="text"
                      required
                      value={newContentTitle}
                      onChange={(e) => {
                        setNewContentTitle(e.target.value);
                        if (!newContentSlug) {
                          setNewContentSlug(
                            e.target.value
                              .toLowerCase()
                              .normalize('NFD')
                              .replace(/[\u0300-\u036f]/g, '')
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/^-|-$/g, '')
                          );
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cms-slug" className="block text-xs font-semibold text-igter-navy mb-1">
                      Identifiant URL (slug)
                    </label>
                    <input
                      id="cms-slug"
                      type="text"
                      required
                      value={newContentSlug}
                      onChange={(e) => setNewContentSlug(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="cms-summary" className="block text-xs font-semibold text-igter-navy mb-1">
                      Résumé
                    </label>
                    <textarea
                      id="cms-summary"
                      rows={2}
                      value={newContentSummary}
                      onChange={(e) => setNewContentSummary(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cms-body" className="block text-xs font-semibold text-igter-navy mb-1">
                      Corps du texte structuré
                    </label>
                    <textarea
                      id="cms-body"
                      rows={4}
                      value={newContentBody}
                      onChange={(e) => setNewContentBody(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-igter-navy text-white text-sm font-semibold hover:bg-igter-blue"
                  >
                    Enregistrer le brouillon
                  </button>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                  <h3 className="font-heading font-bold text-base text-igter-navy">
                    Circuit éditorial (Brouillon → Soumis → Publié → Corbeille)
                  </h3>
                  <div className="space-y-3">
                    {contents.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-igter-light text-igter-navy">
                              {item.type}
                            </span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-igter-slate">
                              {item.status}
                            </span>
                          </div>
                          <p className="font-semibold text-igter-navy mt-1">{item.title}</p>
                          {item.summary && <p className="text-xs text-igter-slate mt-0.5">{item.summary}</p>}
                        </div>

                        <div className="flex flex-wrap gap-2 shrink-0">
                          {item.status === 'DRAFT' && (
                            <button
                              type="button"
                              onClick={() => handleContentTransition(item.id, 'submit')}
                              className="px-3 py-1.5 rounded-lg border border-igter-blue text-igter-blue text-xs font-semibold hover:bg-blue-50 inline-flex items-center gap-1"
                            >
                              <Send size={12} /> Soumettre
                            </button>
                          )}

                          {canPublish && item.status === 'SUBMITTED' && (
                            <button
                              type="button"
                              onClick={() => handleContentTransition(item.id, 'publish')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 inline-flex items-center gap-1"
                            >
                              <CheckCircle2 size={12} /> Publier
                            </button>
                          )}

                          {canPublish && item.status !== 'TRASHED' && (
                            <button
                              type="button"
                              onClick={() => handleContentTransition(item.id, 'trash')}
                              className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 inline-flex items-center gap-1"
                            >
                              <Trash2 size={12} /> Corbeille
                            </button>
                          )}

                          {canPublish && item.status === 'TRASHED' && (
                            <button
                              type="button"
                              onClick={() => handleContentTransition(item.id, 'restore')}
                              className="px-3 py-1.5 rounded-lg border border-gray-300 text-igter-navy text-xs font-semibold hover:bg-gray-50 inline-flex items-center gap-1"
                            >
                              <Archive size={12} /> Restaurer
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Utilisateurs DANTIC */}
            {activeTab === 'users' && canManageUsers && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-igter-light border-b border-gray-200 text-xs uppercase text-igter-slate">
                    <tr>
                      <th className="py-3.5 px-4">Agent</th>
                      <th className="py-3.5 px-4">Rôle RBAC</th>
                      <th className="py-3.5 px-4">2FA</th>
                      <th className="py-3.5 px-4">État</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-igter-navy">{u.fullName}</p>
                          <p className="text-xs text-igter-slate">{u.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-igter-blue">
                          {ROLE_LABELS[u.role]}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {u.twoFactorEnabled ? 'Activée' : 'Non activée'}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {u.isSuspended ? 'Suspendu' : 'Actif'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Onglet Journal d'audit immutable */}
            {activeTab === 'audit' && canViewAudit && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-igter-light border-b border-gray-200 uppercase text-igter-slate">
                    <tr>
                      <th className="py-3 px-4">Horodatage</th>
                      <th className="py-3 px-4">Acteur</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Cible</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 px-4 font-mono text-igter-slate">
                          {new Date(log.createdAt).toLocaleString('fr-FR')}
                        </td>
                        <td className="py-3 px-4 font-semibold text-igter-navy">
                          {log.actorEmail || 'Système / Public'}
                        </td>
                        <td className="py-3 px-4 font-mono text-igter-blue">{log.action}</td>
                        <td className="py-3 px-4 text-igter-slate">
                          {log.entityType} {log.entityId ? `#${log.entityId}` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Onglet Abonnes Newsletter (EF-18) */}
            {activeTab === 'newsletter' && canViewNewsletter && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-heading font-bold text-base text-igter-navy mb-4">
                  Liste des abonnés à la lettre d’information ({subscribers.length})
                </h3>
                {subscribers.length === 0 ? (
                  <p className="text-sm text-igter-slate">
                    Aucun abonné confirmé en base locale pour le moment. Les inscriptions via le pied de page sont
                    enregistrées avec double confirmation (double opt-in) et lien de désinscription directe.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100 text-sm">
                    {subscribers.map((sub) => (
                      <li key={sub.id} className="py-2.5 flex items-center justify-between">
                        <span className="font-medium text-igter-navy">{sub.email}</span>
                        <span className="text-xs text-igter-slate">
                          {sub.confirmed ? 'Confirmé' : 'En attente de confirmation'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
