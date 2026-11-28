'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, PrivacyConsent, apiErrorMessage, roleLabel, usePortalLocale } from '../portal-shared';
import { PortalShell } from '../portal-shared';

interface InvitationInfo {
  email: string;
  role: string;
  expires_at: string;
}

function AcceptInvitation() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const token = useSearchParams()?.get('token') ?? '';
  const { setSession, logout, token: sessionToken } = useAuth();

  const [info, setInfo] = useState<InvitationInfo | null>(null);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/invitations/${encodeURIComponent(token)}`);
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(
            res.status === 404 || res.status === 410
              ? es ? 'Esta invitación ya no es válida (usada, vencida o revocada). Pide una nueva al administrador.' : 'This invitation is no longer valid (used, expired or revoked). Ask the administrator for a new one.'
              : await apiErrorMessage(res, locale),
          );
          return;
        }
        setInfo(await res.json());
      } catch {
        if (!cancelled) setLoadError(es ? 'Sin conexión. Intenta de nuevo.' : 'No connection. Please try again.');
      }
    })();
    return () => { cancelled = true; };
  }, [token, es, locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/invitations/${encodeURIComponent(token)}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password, phone: phone || null, accept_privacy: consent }),
      });
      if (!res.ok) {
        setError(await apiErrorMessage(res, locale));
        return;
      }
      // Si había otra sesión abierta en este equipo, la reemplazamos.
      if (sessionToken) logout();
      setSession(await res.json());
      router.replace(`/${locale}/portal`);
    } catch {
      setError(es ? 'Sin conexión. Intenta de nuevo.' : 'No connection. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const shownError = token
    ? loadError
    : es ? 'El enlace está incompleto. Pide una nueva invitación.' : 'The link is incomplete. Ask for a new invitation.';

  if (shownError) {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-slate-600">{shownError}</p>
        <Link href={`/${locale}/portal`} className="p-btn-primary inline-flex justify-center text-sm no-underline">
          {es ? 'Ir al inicio de sesión' : 'Go to sign in'}
        </Link>
      </div>
    );
  }

  if (!info) {
    return <p className="text-center text-sm text-slate-500 italic">{es ? 'Verificando invitación...' : 'Checking invitation...'}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-panel p-4 text-sm">
        <p className="text-slate-700">
          {es ? 'Te invitaron como' : 'You were invited as'}{' '}
          <strong className="text-wari-deep">{roleLabel(info.role, locale)}</strong>
        </p>
        <p className="text-slate-500 text-xs mt-1 break-all">{info.email}</p>
      </div>

      <Field label={es ? 'Nombre completo' : 'Full name'}>
        <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="form-input text-base" autoComplete="name" />
      </Field>

      <Field label={es ? 'WhatsApp / teléfono (opcional)' : 'WhatsApp / phone (optional)'}>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="form-input text-base" autoComplete="tel" />
      </Field>

      <Field label={es ? 'Crea tu contraseña' : 'Create your password'} hint={es ? 'Mínimo 8 caracteres.' : 'At least 8 characters.'}>
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="form-input text-base" autoComplete="new-password" />
      </Field>

      <PrivacyConsent checked={consent} onChange={setConsent} locale={locale} />

      <button type="submit" disabled={submitting || !consent} className="p-btn-primary w-full justify-center text-base py-3 cursor-pointer disabled:opacity-50">
        {submitting ? (es ? 'Activando...' : 'Activating...') : (es ? 'Activar mi cuenta' : 'Activate my account')}
      </button>

      {error && <p className="text-red-600 text-sm font-semibold text-center">{error}</p>}
    </form>
  );
}

export default function InvitePage() {
  const locale = usePortalLocale();
  return (
    <PortalShell
      width="sm"
      eyebrow={locale === 'es' ? 'Equipo Wari' : 'Wari team'}
      title={locale === 'es' ? 'Activa tu cuenta' : 'Activate your account'}
      back={{ href: `/${locale}/portal`, label: locale === 'es' ? 'Ir al inicio de sesión' : 'Go to sign in' }}
    >
      <div className="p-card p-6 sm:p-8">
        <Suspense fallback={<p className="text-center text-sm text-slate-500 italic">…</p>}>
          <AcceptInvitation />
        </Suspense>
      </div>
    </PortalShell>
  );
}
