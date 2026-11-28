import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEFAULT_LOCALE, isLocale, LOCALES } from '@/locales/config';

// Next.js 16: "middleware" pasó a llamarse "proxy" (misma funcionalidad).
// https://nextjs.org/docs/app/api-reference/file-conventions/proxy


export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Evitar interceptar archivos estáticos, apis y recursos de next (como favicon, manifest, etc.)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico' ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt' ||
    pathname === '/opengraph-image'
  ) {
    return;
  }

  // Comprobar si el pathname ya tiene un idioma soportado
  const pathnameHasLocale = LOCALES.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) return;

  // Obtener el idioma del navegador o usar el por defecto
  // Primer idioma soportado según la preferencia del navegador (respeta q=).
  // Ej.: "ja-JP,ja;q=0.9,en;q=0.8" → ja · "de,en;q=0.7" → en.
  const acceptLanguage = request.headers.get('accept-language') ?? '';
  const preferred = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...rest] = part.trim().split(';');
      const q = rest.find((r) => r.trim().startsWith('q='));
      return { lang: tag.split('-')[0].toLowerCase(), q: q ? parseFloat(q.split('=')[1]) || 0 : 1 };
    })
    .sort((a, b) => b.q - a.q)
    .find(({ lang }) => isLocale(lang));
  const locale = preferred?.lang ?? DEFAULT_LOCALE;

  // Redirigir a la URL con el idioma
  const targetPath = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
  request.nextUrl.pathname = targetPath;
  const response = NextResponse.redirect(request.nextUrl);
  // La redirección depende del idioma del navegador: evita que un caché
  // (Cloudflare/navegador) sirva /es a quien pidió en inglés o viceversa.
  response.headers.set('Vary', 'Accept-Language');
  return response;
}

export const config = {
  matcher: [
    // Interceptar todos los paths excepto los que contengan "." (archivos) u otros excluidos
    '/((?!_next|api|favicon.ico|manifest.webmanifest|sw.js|.*\\.).*)',
  ],
};
