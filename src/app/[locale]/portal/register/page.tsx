'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiCheck } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, PrivacyConsent, apiErrorMessage, usePortalLocale } from '../portal-shared';
import { PortalShell } from '../portal-shared';

type Profile = 'socio' | 'volumen' | 'final';

const PROFILES: Record<Profile, { es: [string, string]; en: [string, string] }> = {
  socio: {
    es: ['Soy productor', 'Tengo café, cacao u otro producto de la zona para vender.'],
    en: ['I am a producer', 'I have coffee, cocoa or other local produce to sell.'],
  },
  volumen: {
    es: ['Compro por volumen', 'Exportador o mayorista que necesita grano.'],
    en: ['I buy in bulk', 'Exporter or wholesaler that needs green beans.'],
  },
  final: {
    es: ['Compro producto final o maquila', 'Café tostado, chocolate, nibs o maquila con mi marca.'],
    en: ['Finished product or toll processing', 'Roasted coffee, chocolate, nibs or private-label processing.'],
  },
};

function RegisterForm() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, setSession, isLoading } = useAuth();

  // Desde el home llega con ?rol=socio|volumen|final: perfil ya marcado (se puede cambiar).
  const rol = useSearchParams()?.get('rol') ?? '';
  const [profile, setProfile] = useState<Profile | null>(Object.hasOwn(PROFILES, rol) ? (rol as Profile) : null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Con sesión abierta no tiene sentido registrarse: al portal.
  useEffect(() => {
    if (!isLoading && token) router.replace(`/${locale}/portal`);
  }, [isLoading, token, router, locale]);

  const isBuyer = profile === 'volumen' || profile === 'final';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          phone: phone || null,
          company: company || null,
          country: isBuyer ? country || null : 'Perú',
          role: isBuyer ? 'comprador' : 'socio',
          buyer_type: isBuyer ? profile : null,
          accept_privacy: consent,
        }),
      });
      if (!res.ok) {
        setError(await apiErrorMessage(res, locale));
        return;
      }
      setSession(await res.json());
      router.replace(`/${locale}/portal`);
    } catch {
      setError(es ? 'Sin conexión. Revisa tu señal e intenta de nuevo.' : 'No connection. Check your signal and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalShell
      width="sm"
      eyebrow={es ? 'Portal Wari' : 'Wari portal'}
      title={es ? 'Crear cuenta' : 'Create account'}
      subtitle={es ? 'Para productores y compradores. Tu cuenta queda activa al instante.' : 'For producers and buyers. Your account is active right away.'}
      back={{ href: `/${locale}/portal`, label: es ? 'Ya tengo cuenta' : 'I already have an account' }}
    >
        <div className="p-card p-6 sm:p-8">
          <p className="text-sm text-slate-500 mb-6">
            {es ? '¿Cómo quieres trabajar con nosotros?' : 'How would you like to work with us?'}
          </p>

          {/* 1. Perfil */}
          <div className="space-y-3 mb-6" role="radiogroup">
            {(Object.keys(PROFILES) as Profile[]).map((p) => {
              const [title, desc] = PROFILES[p][locale];
              const active = profile === p;
              return (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setProfile(p)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-colors cursor-pointer flex items-start gap-3 ${
                    active ? 'border-wari-green bg-[#f1f7ec]' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-wari-green bg-wari-green text-white' : 'border-slate-300'
                    }`}
                  >
                    {active && <FiCheck size={12} />}
                  </span>
                  <span>
                    <span className="block font-bold text-wari-navy text-sm">{title}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">{desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* 2. Datos */}
          {profile && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label={es ? 'Nombre completo' : 'Full name'}>
                <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="form-input text-base" autoComplete="name" />
              </Field>

              <Field label={isBuyer ? (es ? 'Empresa' : 'Company') : (es ? 'Empresa o asociación (opcional)' : 'Company or association (optional)')}>
                <input required={isBuyer} value={company} onChange={(e) => setCompany(e.target.value)} className="form-input text-base" autoComplete="organization" />
              </Field>

              {isBuyer && (
                <Field label={es ? 'País' : 'Country'}>
                  <input required value={country} onChange={(e) => setCountry(e.target.value)} className="form-input text-base" autoComplete="country-name" />
                </Field>
              )}

              <Field label={es ? 'WhatsApp / teléfono' : 'WhatsApp / phone'}>
                <input
                  type="tel"
                  required={!isBuyer}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-input text-base"
                  placeholder={isBuyer ? '+1 555 000 0000' : '9XX XXX XXX'}
                  autoComplete="tel"
                />
              </Field>

              <Field label={es ? 'Correo' : 'Email'}>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="form-input text-base" autoComplete="email" />
              </Field>

              <Field label={es ? 'Contraseña' : 'Password'} hint={es ? 'Mínimo 8 caracteres.' : 'At least 8 characters.'}>
                <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="form-input text-base" autoComplete="new-password" />
              </Field>

              <PrivacyConsent checked={consent} onChange={setConsent} locale={locale} />

              <button type="submit" disabled={submitting || !consent} className="p-btn-primary w-full justify-center text-base py-3 cursor-pointer disabled:opacity-50">
                {submitting ? (es ? 'Creando cuenta...' : 'Creating account...') : (es ? 'Crear cuenta' : 'Create account')}
              </button>

              {error && <p className="text-red-600 text-sm font-semibold text-center">{error}</p>}
            </form>
          )}
        </div>
    </PortalShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}
