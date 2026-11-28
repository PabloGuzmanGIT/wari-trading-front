'use client';

import Script from 'next/script';
import { useEffect, useSyncExternalStore } from 'react';
import { GA_ID, ADS_ID, readConsent, saveConsent, track, updateConsent, type ConsentChoice } from '@/lib/analytics';
import type { Locale } from '@/locales/translations';

const COPY: Record<Locale, { text: string; accept: string; reject: string }> = {
  es: {
    text: 'Usamos cookies de medición para saber qué páginas sirven a nuestros compradores. No vendemos tus datos.',
    accept: 'Aceptar',
    reject: 'Solo necesarias',
  },
  en: {
    text: 'We use measurement cookies to learn which pages help our buyers. We never sell your data.',
    accept: 'Accept',
    reject: 'Necessary only',
  },
  ja: {
    text: '当サイトでは、バイヤーの皆様に役立つページを把握するため、計測用 Cookie を使用しています。データを販売することはありません。',
    accept: '同意する',
    reject: '必要なもののみ',
  },
};

/**
 * GA4 con Consent Mode v2: todo arranca en "denied" y solo se habilita al aceptar.
 * También escucha clics globales en enlaces de WhatsApp / email para medirlos
 * como conversión sin tocar cada componente.
 */
// Mini-store del consentimiento: en servidor es `undefined` (no se pinta el
// banner), en cliente se lee de localStorage y se notifica al decidir.
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function Analytics({ locale }: { locale: Locale }) {
  const choice = useSyncExternalStore<ConsentChoice | null | undefined>(subscribe, readConsent, () => undefined);

  useEffect(() => {
    if (!GA_ID) return;
    const stored = readConsent();
    if (stored) updateConsent(stored);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      const href = a?.getAttribute('href') ?? '';
      if (href.startsWith('https://wa.me/')) track('whatsapp_click', { link_location: window.location.pathname });
      else if (href.startsWith('mailto:')) track('email_click', { link_location: window.location.pathname });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  if (!GA_ID) return null;

  const decide = (c: ConsentChoice) => {
    saveConsent(c);
    updateConsent(c);
    listeners.forEach((fn) => fn());
  };

  const t = COPY[locale];

  return (
    <>
      <Script id="gtag-consent" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});${ADS_ID ? `gtag('config',${JSON.stringify(ADS_ID)});` : ''}`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />

      {choice === null && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label={{ es: 'Preferencias de cookies', en: 'Cookie preferences', ja: 'Cookie の設定' }[locale]}
          className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-lg md:bottom-4"
        >
          <p className="mb-3 leading-relaxed">{t.text}</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => decide('denied')} className="cursor-pointer rounded-full border border-slate-300 px-4 py-2 font-semibold text-slate-700">
              {t.reject}
            </button>
            <button type="button" onClick={() => decide('granted')} className="cursor-pointer rounded-full bg-wari-navy px-4 py-2 font-semibold text-white">
              {t.accept}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
