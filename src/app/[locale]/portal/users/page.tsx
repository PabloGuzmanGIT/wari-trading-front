'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiCopy, FiSend, FiUserPlus, FiX } from 'react-icons/fi';
import { useAuth, type Role } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { BUYER_TYPE_LABEL, Field, ROLE_LABEL, apiErrorMessage, formatLima, roleLabel, usePortalLocale } from '../portal-shared';

interface UserRow {
  email: string;
  name: string;
  role: Role;
  buyer_type: 'volumen' | 'final' | null;
  status: 'activo' | 'suspendido';
  company: string | null;
  phone: string | null;
  country: string | null;
  auth_provider: string;
  invited_by: string | null;
  created_at: string | null;
}

interface InvitationRow {
  id: number;
  email: string;
  role: Role;
  invited_by: string;
  created_at: string;
  expires_at: string;
  status: 'pendiente' | 'aceptada' | 'vencida' | 'revocada';
  invite_url?: string | null;
  email_sent?: boolean | null;
}

interface AuditRow {
  id: number;
  at: string;
  actor_email: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  detail: Record<string, unknown> | null;
}

type Tab = 'users' | 'invitations' | 'audit';
const INTERNAL_ROLES: Role[] = ['colaborador', 'almacen', 'admin'];
const ALL_ROLES: Role[] = ['admin', 'colaborador', 'almacen', 'socio', 'comprador'];

const ACTION_LABEL: Record<string, { es: string; en: string }> = {
  'user.register': { es: 'Se registró', en: 'Signed up' },
  'user.update': { es: 'Modificó usuario', en: 'Updated user' },
  'invitation.create': { es: 'Envió invitación', en: 'Sent invitation' },
  'invitation.revoke': { es: 'Revocó invitación', en: 'Revoked invitation' },
  'invitation.accept': { es: 'Aceptó invitación', en: 'Accepted invitation' },
};

const INV_STATUS_STYLE: Record<InvitationRow['status'], string> = {
  pendiente: 'bg-amber-50 text-amber-800 border-amber-200',
  aceptada: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  vencida: 'bg-slate-100 text-slate-500 border-slate-200',
  revocada: 'bg-red-50 text-red-700 border-red-200',
};

export default function UsersAdminPage() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, user: me, isAdmin, isLoading } = useAuth();

  const [tab, setTab] = useState<Tab>('users');
  const [roleFilter, setRoleFilter] = useState<Role | 'all'>('all');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  // Formulario de invitación
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState<Role>('colaborador');
  const [invSubmitting, setInvSubmitting] = useState(false);
  const [lastInvite, setLastInvite] = useState<InvitationRow | null>(null);

  useEffect(() => {
    if (!isLoading && (!token || !isAdmin)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, isAdmin, router, locale]);

  const authFetch = useCallback(
    (path: string, init?: RequestInit) =>
      fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init?.headers || {}) },
      }),
    [token],
  );

  const load = useCallback(async () => {
    if (!token || !isAdmin) return;
    try {
      const [u, i, a] = await Promise.all([
        authFetch('/api/admin/users'),
        authFetch('/api/admin/invitations'),
        authFetch('/api/admin/audit?limit=150'),
      ]);
      if (u.ok) setUsers(await u.json());
      if (i.ok) setInvitations(await i.json());
      if (a.ok) setAudit(await a.json());
    } catch {
      setMessage({ kind: 'error', text: es ? 'Sin conexión con el servidor.' : 'Cannot reach the server.' });
    } finally {
      setLoading(false);
    }
  }, [authFetch, token, isAdmin, es]);

  useEffect(() => {
    const sync = async () => { await load(); };
    sync();
  }, [load]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setInvSubmitting(true);
    try {
      const res = await authFetch('/api/admin/invitations', {
        method: 'POST',
        body: JSON.stringify({ email: invEmail, role: invRole }),
      });
      if (!res.ok) {
        setMessage({ kind: 'error', text: await apiErrorMessage(res, locale) });
        return;
      }
      const inv: InvitationRow = await res.json();
      setLastInvite(inv);
      setInvEmail('');
      load();
    } finally {
      setInvSubmitting(false);
    }
  };

  const updateUser = async (email: string, patch: Partial<Pick<UserRow, 'role' | 'buyer_type' | 'status'>>, confirmText: string) => {
    if (!window.confirm(confirmText)) return;
    setMessage(null);
    const res = await authFetch(`/api/admin/users/${encodeURIComponent(email)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setMessage({ kind: 'error', text: await apiErrorMessage(res, locale) });
      return;
    }
    setMessage({ kind: 'ok', text: es ? 'Cambio guardado.' : 'Change saved.' });
    load();
  };

  const revokeInvitation = async (inv: InvitationRow) => {
    if (!window.confirm(es ? `¿Revocar la invitación de ${inv.email}?` : `Revoke the invitation for ${inv.email}?`)) return;
    const res = await authFetch(`/api/admin/invitations/${inv.id}`, { method: 'DELETE' });
    if (!res.ok) setMessage({ kind: 'error', text: await apiErrorMessage(res, locale) });
    load();
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage({ kind: 'ok', text: es ? 'Enlace copiado.' : 'Link copied.' });
    } catch {
      window.prompt(es ? 'Copia el enlace:' : 'Copy the link:', text);
    }
  };

  if (isLoading || !token || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500 italic">…</div>;
  }

  const visibleUsers = roleFilter === 'all' ? users : users.filter((u) => u.role === roleFilter);
  const pendingCount = invitations.filter((i) => i.status === 'pendiente').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href={`/${locale}/portal`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm font-semibold no-underline">
          <FiArrowLeft />
          {es ? 'Volver al portal' : 'Back to portal'}
        </Link>

        <h1 className="text-2xl font-bold text-slate-900 leading-tight">{es ? 'Usuarios y accesos' : 'Users & access'}</h1>

        {/* Invitar */}
        <section className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-md">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-1">
            <FiUserPlus /> {es ? 'Invitar al equipo' : 'Invite to the team'}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            {es
              ? 'Usa el mismo Gmail con el que la persona va a entrar. Socios y compradores no necesitan invitación: se registran solos.'
              : 'Use the same Gmail the person will sign in with. Partners and buyers do not need an invitation: they sign up themselves.'}
          </p>
          <form onSubmit={handleInvite} className="grid sm:grid-cols-[1fr_auto_auto] gap-3 items-end">
            <Field label={es ? 'Correo' : 'Email'}>
              <input type="email" required value={invEmail} onChange={(e) => setInvEmail(e.target.value)} className="form-input text-base" placeholder="nombre@gmail.com" />
            </Field>
            <Field label={es ? 'Rol' : 'Role'}>
              <select value={invRole} onChange={(e) => setInvRole(e.target.value as Role)} className="form-input text-base">
                {INTERNAL_ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_LABEL[r][locale]}</option>
                ))}
              </select>
            </Field>
            <button type="submit" disabled={invSubmitting} className="btn-primary justify-center text-sm py-3 cursor-pointer disabled:opacity-50">
              <FiSend /> {invSubmitting ? '…' : es ? 'Invitar' : 'Invite'}
            </button>
          </form>

          {lastInvite?.invite_url && (
            <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm space-y-3">
              <p className="text-slate-700">
                {lastInvite.email_sent
                  ? es ? `Invitación enviada a ${lastInvite.email}. También puedes compartir el enlace por WhatsApp:` : `Invitation sent to ${lastInvite.email}. You can also share the link on WhatsApp:`
                  : es ? `El correo no está configurado: comparte este enlace con ${lastInvite.email}.` : `Email is not configured: share this link with ${lastInvite.email}.`}
              </p>
              <p className="text-xs text-slate-500">
                {es ? 'El enlace solo se muestra ahora. Si se pierde, envía una invitación nueva.' : 'The link is only shown now. If lost, send a new invitation.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => copy(lastInvite.invite_url!)} className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer">
                  <FiCopy /> {es ? 'Copiar enlace' : 'Copy link'}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent((es ? 'Activa tu cuenta en el portal de Wari Trading Foods: ' : 'Activate your Wari Trading Foods portal account: ') + lastInvite.invite_url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 no-underline"
                >
                  WhatsApp
                </a>
                <button type="button" onClick={() => setLastInvite(null)} className="text-slate-400 text-xs font-bold px-3 py-2.5 cursor-pointer" aria-label={es ? 'Cerrar' : 'Close'}>
                  <FiX />
                </button>
              </div>
            </div>
          )}
        </section>

        {message && (
          <p className={`text-sm font-semibold ${message.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}`} role="status">
            {message.text}
          </p>
        )}

        {/* Pestañas */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {([
            ['users', es ? `Usuarios (${users.length})` : `Users (${users.length})`],
            ['invitations', es ? `Invitaciones${pendingCount ? ` (${pendingCount})` : ''}` : `Invitations${pendingCount ? ` (${pendingCount})` : ''}`],
            ['audit', es ? 'Historial' : 'History'],
          ] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`shrink-0 text-sm font-bold px-4 py-2.5 rounded-full border cursor-pointer ${
                tab === key ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="text-sm text-slate-500 italic">{es ? 'Cargando...' : 'Loading...'}</p>}

        {/* Usuarios */}
        {tab === 'users' && (
          <section className="space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {(['all', ...ALL_ROLES] as (Role | 'all')[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`shrink-0 text-xs font-bold px-3 py-2 rounded-full border cursor-pointer ${
                    roleFilter === r ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {r === 'all' ? (es ? 'Todos' : 'All') : ROLE_LABEL[r][locale]}
                </button>
              ))}
            </div>

            {visibleUsers.map((u) => {
              const isMe = u.email === me?.email;
              const suspended = u.status === 'suspendido';
              return (
                <article key={u.email} className={`bg-white p-4 sm:p-5 rounded-2xl border shadow-sm ${suspended ? 'border-red-200 opacity-75' : 'border-slate-100'}`}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">
                        {u.name} {isMe && <span className="text-xs text-slate-400 font-semibold">({es ? 'tú' : 'you'})</span>}
                      </p>
                      <p className="text-xs text-slate-500 break-all">{u.email}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {[u.company, u.phone, u.country].filter(Boolean).join(' · ') || '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {roleLabel(u.role, locale, u.buyer_type)}
                      </span>
                      {suspended && (
                        <span className="block text-[11px] font-bold text-red-600 mt-1">{es ? 'Suspendido' : 'Suspended'}</span>
                      )}
                      <span className="block text-[11px] text-slate-400 mt-1">{formatLima(u.created_at, locale)}</span>
                    </div>
                  </div>

                  {!isMe && (
                    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
                      <select
                        value={u.role}
                        onChange={(e) => {
                          const role = e.target.value as Role;
                          const patch = role === 'comprador' ? { role, buyer_type: u.buyer_type ?? 'volumen' } : { role };
                          updateUser(u.email, patch, es ? `¿Cambiar el rol de ${u.name} a ${ROLE_LABEL[role].es}?` : `Change ${u.name}'s role to ${ROLE_LABEL[role].en}?`);
                        }}
                        className="form-input text-sm py-2 w-auto"
                        aria-label={es ? 'Rol' : 'Role'}
                      >
                        {ALL_ROLES.map((r) => (
                          <option key={r} value={r}>{ROLE_LABEL[r][locale]}</option>
                        ))}
                      </select>
                      {u.role === 'comprador' && (
                        <select
                          value={u.buyer_type ?? 'volumen'}
                          onChange={(e) => {
                            const bt = e.target.value as 'volumen' | 'final';
                            updateUser(u.email, { buyer_type: bt }, es ? `¿Cambiar el tipo de comprador de ${u.name}?` : `Change ${u.name}'s buyer type?`);
                          }}
                          className="form-input text-sm py-2 w-auto"
                          aria-label={es ? 'Tipo de comprador' : 'Buyer type'}
                        >
                          {(['volumen', 'final'] as const).map((bt) => (
                            <option key={bt} value={bt}>{BUYER_TYPE_LABEL[bt][locale]}</option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateUser(
                            u.email,
                            { status: suspended ? 'activo' : 'suspendido' },
                            suspended
                              ? es ? `¿Reactivar la cuenta de ${u.name}?` : `Reactivate ${u.name}'s account?`
                              : es ? `¿Suspender la cuenta de ${u.name}? No podrá entrar hasta que la reactives.` : `Suspend ${u.name}'s account? They will not be able to sign in until reactivated.`,
                          )
                        }
                        className={`text-xs font-bold px-4 py-2 rounded-full border cursor-pointer ${
                          suspended ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {suspended ? (es ? 'Reactivar' : 'Reactivate') : (es ? 'Suspender' : 'Suspend')}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
            {!loading && visibleUsers.length === 0 && (
              <p className="text-sm text-slate-500">{es ? 'No hay usuarios con este rol.' : 'No users with this role.'}</p>
            )}
          </section>
        )}

        {/* Invitaciones */}
        {tab === 'invitations' && (
          <section className="space-y-3">
            {invitations.map((inv) => (
              <article key={inv.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap justify-between gap-3 items-center">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm break-all">{inv.email}</p>
                  <p className="text-xs text-slate-500">
                    {ROLE_LABEL[inv.role]?.[locale] ?? inv.role} · {es ? 'vence' : 'expires'} {formatLima(inv.expires_at, locale)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${INV_STATUS_STYLE[inv.status]}`}>
                    {es ? inv.status : { pendiente: 'pending', aceptada: 'accepted', vencida: 'expired', revocada: 'revoked' }[inv.status]}
                  </span>
                  {inv.status === 'pendiente' && (
                    <button type="button" onClick={() => revokeInvitation(inv)} className="text-xs font-bold text-red-700 px-3 py-2 cursor-pointer">
                      {es ? 'Revocar' : 'Revoke'}
                    </button>
                  )}
                </div>
              </article>
            ))}
            {!loading && invitations.length === 0 && (
              <p className="text-sm text-slate-500">{es ? 'Aún no hay invitaciones.' : 'No invitations yet.'}</p>
            )}
          </section>
        )}

        {/* Historial */}
        {tab === 'audit' && (
          <section className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100">
            {audit.map((a) => (
              <div key={a.id} className="p-4 text-sm">
                <p className="text-slate-800">
                  <strong>{a.actor_email ?? (es ? 'Sistema' : 'System')}</strong>{' '}
                  {ACTION_LABEL[a.action]?.[locale] ?? a.action}
                  {a.entity_id && a.entity_id !== a.actor_email && <span className="text-slate-500"> · {a.entity_id}</span>}
                </p>
                {a.detail && Object.keys(a.detail).length > 0 && (
                  <p className="text-xs text-slate-500 mt-0.5 break-all">
                    {Object.entries(a.detail)
                      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.map((x) => x ?? '—').join(' → ') : String(v ?? '—')}`)
                      .join(' · ')}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 mt-1">{formatLima(a.at, locale)}</p>
              </div>
            ))}
            {!loading && audit.length === 0 && (
              <p className="p-4 text-sm text-slate-500">{es ? 'Sin movimientos todavía.' : 'No activity yet.'}</p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
