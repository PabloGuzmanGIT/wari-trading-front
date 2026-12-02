'use client';

import Script from 'next/script';
import { useEffect, useSyncExternalStore } from 'react';
import { GA_ID, GTM_ID, ADS_ID, MEASUREMENT_ON, readConsent, saveConsent, CONSENT_KEY, track, updateConsent, type ConsentChoice } from '@/lib/analytics';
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
 * GTM (o GA4 directo) con Consent Mode v2: todo arranca en "denied" y solo se
 * habilita al aceptar. El consentimiento por defecto se fija ANTES de cargar GTM.
 * También escucha clics globales (WhatsApp, email, CTA de cotización y cambio
 * de idioma) para medirlos sin tocar cada componente.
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
    if (!MEASUREMENT_ON) return;
    const stored = readConsent();
    if (stored) updateConsent(stored);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      const from = window.location.pathname;
      if (href.startsWith('https://wa.me/')) track('whatsapp_click', { link_location: from });
      else if (href.startsWith('mailto:')) track('email_click', { link_location: from });
      else if (a.hasAttribute('hreflang')) track('language_switch', { language: a.getAttribute('hreflang') ?? undefined, link_location: from });
      else if (/^\/[a-z]{2}\/quote(\?|$|#)/.test(href)) {
        const need = new URL(href, window.location.origin).searchParams.get('need') ?? undefined;
        track('quote_cta_click', { cta_location: from, need });
      }
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  if (!MEASUREMENT_ON) return null;

  const decide = (c: ConsentChoice) => {
    saveConsent(c);
    updateConsent(c);
    listeners.forEach((fn) => fn());
  };

  const t = COPY[locale];

  return (
    <>
      {/* Consentimiento por defecto: debe ejecutarse antes de GTM/gtag.js. */}
      <Script id="gtag-consent" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
try{if(localStorage.getItem(${JSON.stringify(CONSENT_KEY)})==='granted')gtag('consent','update',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});}catch(e){}
${GTM_ID ? '' : `gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});${ADS_ID ? `gtag('config',${JSON.stringify(ADS_ID)});` : ''}`}`}
      </Script>
      {GTM_ID ? (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});`}
        </Script>
      ) : (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      )}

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
