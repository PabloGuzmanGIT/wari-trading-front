/**
 * Fuente única de idiomas del sitio. Para sumar uno (ko, zh…): agregarlo aquí,
 * crear su diccionario en src/locales/<código>/ y TypeScript marcará el resto.
 */
export const LOCALES = ['es', 'en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
/** Normaliza el segmento [locale] de la URL (desconocido → español). */
export const toLocale = (raw: string): Locale => (isLocale(raw) ? raw : DEFAULT_LOCALE);

/** og:locale */
export const OG_LOCALE: Record<Locale, string> = { es: 'es_PE', en: 'en_US', ja: 'ja_JP' };
/** inLanguage de schema.org */
export const BCP47: Record<Locale, string> = { es: 'es-PE', en: 'en-US', ja: 'ja-JP' };
/** Nombre de cada idioma en su propio idioma (selector). */
export const LOCALE_LABEL: Record<Locale, string> = { es: 'Español', en: 'English', ja: '日本語' };
export const LOCALE_SHORT: Record<Locale, string> = { es: 'ES', en: 'EN', ja: 'JA' };

/**
 * El japonés se publica en noindex hasta que lo revise un hablante nativo.
 * Al aprobarse: JA_INDEXABLE=true en Railway y redeploy (entra a sitemap y hreflang).
 */
const JA_INDEXABLE = process.env.JA_INDEXABLE === 'true';
export const isIndexable = (l: Locale) => l !== 'ja' || JA_INDEXABLE;
export const INDEXABLE_LOCALES: Locale[] = LOCALES.filter(isIndexable);

/** El blog (notas de mercado) solo existe en es/en; /ja/blog muestra las notas en inglés. */
export const contentLocale = (l: Locale): 'es' | 'en' => (l === 'es' ? 'es' : 'en');
