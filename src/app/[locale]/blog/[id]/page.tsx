import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiCalendar, FiUser, FiArrowLeft, FiTag } from 'react-icons/fi';
import { API_INTERNAL_URL } from '@/lib/config';
import { SITE_URL, company } from '@/lib/company';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { OG_LOCALE, contentLocale, toLocale } from '@/locales/config';

interface BlogPost {
  id: number;
  locale: string;
  title: string;
  summary: string;
  content: string;
  cover_image: string;
  secondary_image?: string;
  author: string;
  date: string;
  category: string;
}

interface Props {
  params: Promise<{ locale: string; id: string }>;
}

async function getPost(id: string, locale: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/blog/${id}?locale=${locale}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch (err) {
    console.error('Error fetching blog post:', err);
    return null;
  }
}

const UI = {
  es: { notFound: 'Artículo no encontrado', back: 'Volver al Listado', secondary: 'Imagen Secundaria', field: 'Fotografía de campo.' },
  en: { notFound: 'Article not found', back: 'Back to Blog', secondary: 'Secondary Image', field: 'Field photograph.' },
  ja: { notFound: '記事が見つかりません', back: '一覧に戻る', secondary: '関連画像', field: '現地写真。' },
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  // Los posts solo existen en es/en: /ja/blog/:id muestra la versión en inglés.
  const content = contentLocale(locale);
  const post = await getPost(id, content);
  if (!post) {
    return { title: UI[locale].notFound, robots: { index: false } };
  }

  // Canonical siempre a la URL del idioma real del contenido (/ja → /en).
  const url = `${SITE_URL}/${content}/blog/${post.id}`;
  return {
    title: post.title,
    ...(locale === 'ja' ? { robots: { index: false, follow: true } } : {}),
    description: post.summary,
    // Sin hreflang a propósito: cada post es una fila con id + locale propios
    // (backend: blog_posts). No hay forma fiable de mapear el id de la versión ES
    // a la EN, así que solo declaramos canonical autorreferente.
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.summary,
      url,
      type: 'article',
      siteName: company.name,
      locale: OG_LOCALE[content],
      publishedTime: post.date,
      authors: [post.author],
      images: [{ url: post.cover_image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: [post.cover_image],
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { locale: rawLocale, id } = await params;
  const locale = toLocale(rawLocale);
  const ui = UI[locale];
  const post = await getPost(id, contentLocale(locale));

  if (!post) notFound();

  const url = `${SITE_URL}/${contentLocale(locale)}/blog/${post.id}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    image: post.cover_image,
    datePublished: post.date,
    author: { '@type': 'Person', name: post.author },
    publisher: {
      '@type': 'Organization',
      name: company.legalName,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  return (
    <article className="section-padding bg-slate-50 flex-grow min-h-screen">
      <BreadcrumbJsonLd locale={locale} page="market" extra={[post.title, `/blog/${post.id}`]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container max-w-3xl">

        {/* Back Link */}
        <Link
          href={`/${locale}/blog`}
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm font-semibold mb-8 cursor-pointer no-underline"
        >
          <FiArrowLeft />
          {ui.back}
        </Link>

        {/* Categoria Badge */}
        <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full mb-4">
          <FiTag size={12} />
          {post.category}
        </span>

        {/* Titulo */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight mb-4 tracking-tight">
          {post.title}
        </h1>

        {/* Metadatos */}
        <div className="flex items-center gap-4 text-xs text-slate-400 font-bold uppercase tracking-wider mb-8 border-b border-slate-200 pb-4">
          <span className="flex items-center gap-1">
            <FiCalendar />
            {post.date}
          </span>
          <span className="flex items-center gap-1">
            <FiUser />
            {post.author}
          </span>
        </div>

        {/* Imagen Portada Principal (1200x630, renderizada en aspect-video o similar) */}
        <div className="relative w-full aspect-[1.91/1] rounded-3xl overflow-hidden shadow-lg mb-8 border border-slate-200">
          <img
            src={post.cover_image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Contenido HTML */}
        <div
          className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-6 text-base sm:text-lg mb-8"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Imagen Secundaria Opcional (800x450, renderizada en relación 16:9) */}
        {post.secondary_image && (
          <div className="mt-10 pt-8 border-t border-slate-200">
            <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-md max-w-xl mx-auto border border-slate-200">
              <img
                src={post.secondary_image}
                alt={`${post.title} - ${ui.secondary}`}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[10px] text-center text-slate-400 italic mt-2">
              {`${ui.field} ${company.name}`}
            </p>
          </div>
        )}

      </div>
    </article>
  );
}
