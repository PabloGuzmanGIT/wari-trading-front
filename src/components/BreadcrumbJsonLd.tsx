import { translations, type Locale } from '@/locales/translations';
import { routes } from '@/locales/pages';
import { breadcrumbJsonLd } from '@/lib/seo';

type RouteKey = keyof typeof routes;

/**
 * Migas de pan en JSON-LD (BreadcrumbList) para páginas internas.
 * Usa las etiquetas cortas del menú (nav) como nombre de cada nivel.
 * `extra` agrega un último nivel (p. ej. el título de un post del blog).
 */
export function BreadcrumbJsonLd({ locale, page, extra }: { locale: Locale; page: RouteKey; extra?: [string, string] }) {
  const nav = translations[locale].nav as Record<string, string>;
  const trail: [string, string][] = [[nav[page] ?? page, routes[page]]];
  if (extra) trail.push(extra);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(locale, nav.home, trail)) }}
    />
  );
}
