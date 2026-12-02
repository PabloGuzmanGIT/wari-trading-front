import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';
import { LOCALES } from '@/locales/config';

/**
 * Crawlers de buscadores con IA (GEO): se permiten de forma explícita para que
 * ChatGPT, Claude, Perplexity, Gemini y Apple puedan leer y citar el sitio.
 * Ojo: Cloudflare puede bloquearlos antes de llegar aquí ("Block AI bots" /
 * AI Crawl Control) — revisar que esté desactivado para este dominio.
 */
const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended',
];

export default function robots(): MetadataRoute.Robots {
  // /ja NO se bloquea aquí: mientras esté en noindex, Google debe poder rastrearlo para ver el noindex.
  const disallow = LOCALES.flatMap((l) => [`/${l}/portal`, `/${l}/dashboard`]);
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: AI_CRAWLERS, allow: '/', disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
