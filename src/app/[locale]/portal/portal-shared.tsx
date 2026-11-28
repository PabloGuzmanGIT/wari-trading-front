'use client';

/**
 * Piezas compartidas del portal (registro, invitación, usuarios).
 * El portal existe en español e inglés; /ja/portal se muestra en inglés.
 */
import React from 'react';
import { useParams } from 'next/navigation';
import type { Role } from '@/context/AuthContext';

export type PortalLocale = 'es' | 'en';

export function usePortalLocale(): PortalLocale {
  const params = useParams();
  return params?.locale === 'es' ? 'es' : 'en';
}

export const ROLE_LABEL: Record<Role, { es: string; en: string }> = {
  admin: { es: 'Administrador', en: 'Administrator' },
  colaborador: { es: 'Colaborador', en: 'Team member' },
  almacen: { es: 'Almacén', en: 'Warehouse' },
  socio: { es: 'Socio productor', en: 'Partner producer' },
  comprador: { es: 'Comprador', en: 'Buyer' },
};

export const BUYER_TYPE_LABEL = {
  volumen: { es: 'Por volumen (exportador / mayorista)', en: 'Bulk (exporter / wholesaler)' },
  final: { es: 'Producto final o maquila', en: 'Finished product or toll processing' },
} as const;

export function roleLabel(role: string, locale: PortalLocale, buyerType?: string | null): string {
  const base = ROLE_LABEL[role as Role]?.[locale] ?? role;
  if (role === 'comprador' && (buyerType === 'volumen' || buyerType === 'final')) {
    return `${base} · ${buyerType === 'volumen' ? (locale === 'es' ? 'volumen' : 'bulk') : (locale === 'es' ? 'final / maquila' : 'finished / toll')}`;
  }
  return base;
}

/** Mensaje legible de un error de FastAPI (`detail` string o lista de validación). */
export async function apiErrorMessage(res: Response, locale: PortalLocale): Promise<string> {
  const fallback = locale === 'es' ? 'Algo salió mal. Intenta de nuevo.' : 'Something went wrong. Please try again.';
  if (res.status === 429) {
    return locale === 'es' ? 'Demasiados intentos. Espera un momento.' : 'Too many attempts. Please wait a moment.';
  }
  try {
    const data = await res.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail) && data.detail.length) {
      const first = data.detail[0];
      const field = Array.isArray(first?.loc) ? first.loc[first.loc.length - 1] : '';
      if (field === 'password') return locale === 'es' ? 'La contraseña debe tener al menos 8 caracteres.' : 'Password must be at least 8 characters.';
      if (field === 'email') return locale === 'es' ? 'Revisa el correo.' : 'Check the email address.';
      if (field === 'name') return locale === 'es' ? 'Escribe tu nombre completo.' : 'Enter your full name.';
      return fallback;
    }
  } catch {
    /* respuesta sin JSON */
  }
  return fallback;
}

/** Casilla de consentimiento (Ley N.° 29733, Protección de Datos Personales). */
export function PrivacyConsent({
  checked,
  onChange,
  locale,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  locale: PortalLocale;
}) {
  return (
    <label className="flex items-start gap-3 text-xs text-slate-600 leading-relaxed cursor-pointer">
      <input
        type="checkbox"
        required
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-700"
      />
      <span>
        {locale === 'es' ? (
          <>
            Autorizo a Wari Trading Foods a tratar mis datos personales (nombre, documento, contacto,
            ubicación de chacra y datos de producción) para gestionar compras, ventas, cotizaciones y la
            trazabilidad exigida por compradores y normas como la EUDR, conforme a la Ley N.° 29733.
            Puedo pedir acceso, corrección o eliminación de mis datos escribiendo al correo de la empresa.
          </>
        ) : (
          <>
            I authorize Wari Trading Foods to process my personal data (name, ID, contact details, farm
            location and production data) to manage purchases, sales, quotes and the traceability
            required by buyers and regulations such as the EUDR, under Peruvian Law No. 29733. I can
            request access, correction or deletion of my data by writing to the company email.
          </>
        )}
      </span>
    </label>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

/** Fecha/hora en America/Lima (el backend guarda UTC sin zona). */
export function formatLima(iso: string | null | undefined, locale: PortalLocale): string {
  if (!iso) return '—';
  const d = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`);
  return d.toLocaleString(locale === 'es' ? 'es-PE' : 'en-US', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
