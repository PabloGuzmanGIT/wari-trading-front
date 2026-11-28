/**
 * Medición (GA4 + Consent Mode v2). Sin NEXT_PUBLIC_GA_ID no se carga nada.
 *
 * Eventos de conversión que se marcan como "clave" en GA4 y se importan a
 * Google Ads: generate_lead (formulario), whatsapp_click, email_click.
 * Nunca se envían datos personales (nombre, email, teléfono) a GA.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
/** Opcional: ID de Google Ads (AW-XXXXXXX) para remarketing/conversiones directas. */
export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '';

export const CONSENT_KEY = 'wari-consent';
export type ConsentChoice = 'granted' | 'denied';

type Gtag = (...args: unknown[]) => void;

export function track(event: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (gtag) gtag('event', event, params);
}

export function updateConsent(choice: ConsentChoice) {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.('consent', 'update', {
    analytics_storage: choice,
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
  });
}

export function readConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    /* modo privado / almacenamiento bloqueado: se vuelve a preguntar */
  }
}
