import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';
import { LOCALES } from '@/locales/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /ja NO se bloquea aquí: mientras esté en noindex, Google debe poder rastrearlo para ver el noindex.
        disallow: LOCALES.flatMap((l) => [`/${l}/portal`, `/${l}/dashboard`]),
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
