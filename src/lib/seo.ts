import type { Metadata } from 'next';
import { SITE_URL, company } from '@/lib/company';
import { DEFAULT_LOCALE, INDEXABLE_LOCALES, OG_LOCALE, isIndexable, type Locale } from '@/locales/config';

export { toLocale } from '@/locales/config';

/**
 * hreflang de una ruta: solo idiomas indexables (un hreflang que apunta a una
 * página noindex es una señal contradictoria para Google) + x-default.
 */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of INDEXABLE_LOCALES) languages[l] = `${SITE_URL}/${l}${path}`;
  languages['x-default'] = `${SITE_URL}/${DEFAULT_LOCALE}${path}`;
  return languages;
}

/** noindex para idiomas aún no aprobados (japonés hasta su revisión nativa). */
export function robotsFor(locale: Locale): Metadata['robots'] {
  return isIndexable(locale) ? undefined : { index: false, follow: true };
}

/**
 * Metadata estándar de una página interna: canonical, hreflang y OpenGraph con
 * la imagen de [locale]/opengraph-image (si se define `openGraph` propio sin
 * `images`, la página pierde la miniatura heredada).
 *
 * `title` va sin marca: la plantilla "%s | Wari Trading Foods" del layout
 * [locale] la agrega en <title>. En OpenGraph/Twitter no aplica plantilla,
 * por eso ahí se arma el título completo.
 */
export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;
  const images = [{ url: `${SITE_URL}/${locale}/opengraph-image`, width: 1200, height: 630, alt: company.name }];
  const fullTitle = `${title} | ${company.name}`;
  return {
    title,
    description,
    robots: robotsFor(locale),
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title: fullTitle,
      description,
      url,
      type: 'website',
      siteName: company.name,
      locale: OG_LOCALE[locale],
      images,
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images },
  };
}

/**
 * JSON-LD BreadcrumbList: Inicio › … › página actual.
 * `trail` = pares [nombre, path relativo al locale] (p. ej. ['Café', '/products/coffee']).
 */
export function breadcrumbJsonLd(locale: Locale, homeLabel: string, trail: [string, string][]) {
  const home: [string, string] = [homeLabel, ''];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [home, ...trail].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE_URL}/${locale}${path}`,
    })),
  };
}
