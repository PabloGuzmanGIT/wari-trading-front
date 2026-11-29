import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { translations } from '@/locales/translations';
import { pages, routes, quoteHref, type NeedKey } from '@/locales/pages';
import { catalog } from '@/locales/catalog';
import { pageMetadata, toLocale } from '@/lib/seo';
import { formatMoq, getCatalog, getProduct } from '@/lib/catalog';
import { media } from '@/lib/media';
import { BTN_PRIMARY, CatalogHeader, SanitarySeal } from '@/components/Section';
import { SpecTable } from '@/components/SpecSheets';
import { ContactForm } from '@/components/ContactForm';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';

interface Props {
  params: Promise<{ locale: string; product: string }>;
}

/** Ficha corporativa (sin precio). Los productos vienen del CMS; los nuevos
 * slugs se generan en la primera visita (dynamicParams por defecto = true). */
export async function generateStaticParams() {
  const items = await getCatalog('es', { linea: 'corporativo' });
  return items.map((p) => ({ product: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, product } = await params;
  const locale = toLocale(raw);
  const p = await getProduct(product, locale);
  if (!p || p.linea !== 'corporativo') return { title: pages[locale].products.back, robots: { index: false } };
  return pageMetadata(locale, `${routes.products}/${p.slug}`, p.nombre, p.descripcion || p.resumen);
}

export default async function ProductPage({ params }: Props) {
  const { locale: raw, product: slug } = await params;
  const locale = toLocale(raw);
  const p = await getProduct(slug, locale);
  // Un producto de tienda vive en /tienda.
  if (!p || p.linea !== 'corporativo') notFound();

  const t = pages[locale].products;
  const b = catalog[locale].business;
  const quoteNeed: NeedKey = p.categoria === 'cafe' || p.categoria === 'cacao' ? 'grain' : 'processing';
  const moq = formatMoq(p.moq_kg, locale);
  // Variantes con pedido mínimo / planta propia o aliada → tarjetas (derivados).
  const cardOffers = p.ofertas.some((o) => o.moq || o.propio != null);
  const pres = p.presentaciones.filter((x) => x.disponible);
  // Foto de cabecera por categoría (decorativa; next/image solo acepta hosts declarados).
  const fb = p.categoria === 'cafe' ? media.HARVEST_COFFEE : p.categoria === 'cacao' ? media.HARVEST_COCOA : media.COCOA_NIBS;
  const headerImg = { src: fb.src, alt: fb.alt[locale] };

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="products" extra={[p.nombre, `${routes.products}/${p.slug}`]} />
      <CatalogHeader
        eyebrow={p.eyebrow || catalog[locale].categories[p.categoria]}
        title={p.nombre}
        subtitle={p.descripcion || p.resumen}
        back={{ href: `/${locale}${routes.products}`, label: t.back }}
        image={headerImg}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
          <Link href={quoteHref(locale, quoteNeed)} className={BTN_PRIMARY}>
            {t.sample} <FiArrowRight />
          </Link>
          {moq && !cardOffers && (
            <span className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 px-5 py-4 text-sm text-white/80">
              {t.moqLabel}: <strong className="text-white">{moq}</strong>
            </span>
          )}
        </div>
      </CatalogHeader>

      {cardOffers ? (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-[1624px] safe-x">
            <div className="mb-8"><SanitarySeal label={pages[locale].maquila.seal} /></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {p.ofertas.map((item) => (
                <article key={item.t} className="rounded-2xl border border-slate-200 p-6 flex flex-col">
                  {item.propio != null && (
                    <span className={`self-start text-[11px] font-bold uppercase tracking-wider rounded-full px-2.5 py-1 mb-4 ${item.propio ? 'bg-[#f1f7ec] text-wari-deep' : 'bg-slate-100 text-slate-600'}`}>
                      {item.propio ? t.derivatives.ownLabel : t.derivatives.partnerLabel}
                    </span>
                  )}
                  <h2 className="font-body! mb-1 text-xl font-bold text-wari-navy">{item.t}</h2>
                  <p className="flex-1 text-base text-slate-600">{item.d}</p>
                  <div className="mt-4 pt-4 border-t border-slate-100 text-sm">
                    <span className="text-slate-400">{t.moqLabel}: </span>
                    <strong className="text-wari-navy">{item.moq || b.onQuote}</strong>
                  </div>
                </article>
              ))}
            </div>
            <Link href={`/${locale}${routes.maquila}`} className="mt-8 inline-flex items-center gap-2 font-semibold text-wari-navy no-underline hover:text-wari-green-hover">
              {translations[locale].nav.maquila} <FiArrowRight />
            </Link>
          </div>
        </section>
      ) : (
        <section className="bg-white py-14 lg:py-20">
          <div className="mx-auto grid max-w-[1624px] gap-10 safe-x lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5 space-y-4">
              {p.ofertas.map((o) => (
                <div key={o.t} className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                  <FiCheck size={20} strokeWidth={2.6} className="mt-0.5 shrink-0 text-wari-green" aria-hidden="true" />
                  <div>
                    <h2 className="font-body! text-lg font-bold text-wari-navy">{o.t}</h2>
                    <p className="mt-1 text-base text-slate-600">{o.d}</p>
                  </div>
                </div>
              ))}
              {pres.length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-2">
                  {pres.map((x) => (
                    <li key={x.id} className="rounded-lg bg-wari-cream px-3 py-1.5 text-sm font-semibold text-wari-navy">{x.etiqueta}</li>
                  ))}
                </ul>
              )}
            </div>
            {p.specs.length > 0 && (
              <div className="lg:col-span-7">
                <p className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-wari-green">{t.specTitle}</p>
                <SpecTable name={p.nombre} rows={p.specs} />
                <p className="text-xs text-slate-400 mt-3">{translations[locale].specs.subtitle}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="section-padding bg-wari-cream">
        <ContactForm locale={locale} initialNeed={quoteNeed} />
      </section>
    </div>
  );
}
