import type { MetadataRoute } from 'next';
import { API_INTERNAL_URL, SITE_URL } from '@/lib/config';
import { INDEXABLE_LOCALES } from '@/locales/config';
import { languageAlternates } from '@/lib/seo';
import { getCourses } from '@/lib/training';
import { getCatalog, productPath } from '@/lib/catalog';

// /ja entra solo cuando JA_INDEXABLE=true (tras la revisión nativa).
const STATIC_ROUTES = [
  '', '/products', '/tienda',
  '/maquila', '/private-label', '/traceability', '/training', '/origin', '/about', '/quote', '/blog',
] as const;

interface BlogPostSummary {
  id: number;
  date: string;
}

async function getBlogPosts(locale: string): Promise<BlogPostSummary[]> {
  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/blog?locale=${locale}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch (err) {
    console.error('Error fetching blog posts for sitemap:', err);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Cada idioma va como <loc> propio con sus alternates (Google pide que cada
  // URL del grupo hreflang esté en el sitemap, no solo como alternate).
  for (const route of STATIC_ROUTES) {
    for (const locale of INDEXABLE_LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
        changeFrequency: route === '' ? 'weekly' : route === '/blog' ? 'daily' : 'monthly',
        priority: route === '' ? 1 : route === '/maquila' || route.startsWith('/products') ? 0.9 : 0.7,
        alternates: { languages: languageAlternates(route) },
      });
    }
  }

  // Las notas de mercado solo existen en es/en.
  for (const locale of ['es', 'en'] as const) {
    const posts = await getBlogPosts(locale);
    for (const post of posts) {
      entries.push({
        url: `${SITE_URL}/${locale}/blog/${post.id}`,
        lastModified: post.date,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  // Fichas del catálogo (CMS): /products/<slug> (empresas) y /tienda/<slug> (público final).
  const products = await getCatalog('es');
  for (const p of products) {
    const route = productPath(p);
    for (const locale of INDEXABLE_LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
        ...(p.updated_at ? { lastModified: p.updated_at } : {}),
        changeFrequency: 'weekly',
        priority: p.linea === 'corporativo' ? 0.9 : 0.8,
        alternates: { languages: languageAlternates(route) },
      });
    }
  }

  // Fichas de capacitaciones (mismo slug en todos los idiomas).
  const courses = await getCourses('es');
  for (const course of courses) {
    const route = `/training/${course.slug}`;
    for (const locale of INDEXABLE_LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
        changeFrequency: 'weekly',
        priority: 0.6,
        alternates: { languages: languageAlternates(route) },
      });
    }
  }

  return entries;
}
