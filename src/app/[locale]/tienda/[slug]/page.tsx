import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiArrowLeft, FiCheck, FiMapPin } from 'react-icons/fi';
import { routes } from '@/locales/pages';
import { catalog } from '@/locales/catalog';
import { pageMetadata, toLocale } from '@/lib/seo';
import { SITE_URL, company } from '@/lib/company';
import { coverFor, getCatalog, getProduct } from '@/lib/catalog';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { SpecTable } from '@/components/SpecSheets';
import { ProductCard } from '@/components/shop/ProductCard';
import { PresentationPicker } from '@/components/shop/PresentationPicker';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const p = await getProduct(slug, locale);
  if (!p || p.linea !== 'retail') return { title: catalog[locale].shop.back, robots: { index: false } };
  return pageMetadata(locale, `${routes.shop}/${p.slug}`, p.nombre, p.resumen || catalog[locale].shop.metaDescription);
}

export default async function ShopProductPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const c = catalog[locale];
  const t = c.shop;
  const [p, all] = await Promise.all([getProduct(slug, locale), getCatalog(locale, { linea: 'retail' })]);
  // Un producto corporativo vive en /products, no en la tienda.
  if (!p || p.linea !== 'retail') notFound();

  const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);
  const url = `${SITE_URL}/${locale}${routes.shop}/${p.slug}`;
  const offers = p.presentaciones.filter((x) => x.precio_pen != null);
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    description: p.resumen || p.descripcion,
    url,
    ...(p.imagenes.length ? { image: p.imagenes.map((i) => (i.url.startsWith('/') ? `${SITE_URL}${i.url}` : i.url)) } : {}),
    brand: { '@type': 'Brand', name: company.name },
    ...(offers.length
      ? {
          offers: offers.map((x) => ({
            '@type': 'Offer',
            name: [x.etiqueta, c.grind[x.molienda]].filter(Boolean).join(' · '),
            ...(x.sku ? { sku: x.sku } : {}),
            price: x.precio_pen,
            priceCurrency: 'PEN',
            availability: x.disponible ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            url,
          })),
        }
      : {}),
  };
  const [first, ...gallery] = p.imagenes;
  const cover = first ?? coverFor(p, locale);

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="shop" extra={[p.nombre, `${routes.shop}/${p.slug}`]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }} />

      <section className="bg-white pt-8 pb-14 sm:pt-10 lg:pb-20">
        <div className="mx-auto max-w-[1624px] safe-x">
          <Link href={`/${locale}${routes.shop}`} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 no-underline hover:text-wari-navy">
            <FiArrowLeft /> {t.back}
          </Link>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Galería */}
            <div className="space-y-3">
              <div className="aspect-square overflow-hidden rounded-2xl bg-wari-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover.url} alt={cover.alt || p.nombre} className="h-full w-full object-cover" />
              </div>
              {gallery.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                  {gallery.map((im) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={im.url} src={im.url} alt={im.alt} loading="lazy" className="aspect-square w-full rounded-xl bg-wari-cream object-cover" />
                  ))}
                </div>
              )}
            </div>

            {/* Compra */}
            <div>
              {p.eyebrow && <p className="text-sm font-bold uppercase tracking-[0.14em] text-wari-green">{p.eyebrow}</p>}
              <h1 className="font-body! mt-2 text-balance text-4xl font-bold tracking-tight text-wari-navy sm:text-5xl lg:leading-[1.05]">{p.nombre}</h1>
              {p.origen && (
                <p className="mt-3 flex items-center gap-2 text-base font-semibold text-wari-navy"><FiMapPin className="text-wari-green" /> {t.origin}: {p.origen}</p>
              )}
              {p.resumen && <p className="mt-4 text-lg leading-relaxed text-slate-700 lg:text-xl">{p.resumen}</p>}
              {p.notas.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{t.notes}</p>
                  <ul className="flex flex-wrap gap-2">
                    {p.notas.map((n) => <li key={n} className="rounded-lg bg-wari-cream px-3 py-1.5 text-sm font-semibold text-wari-navy">{n}</li>)}
                  </ul>
                </div>
              )}
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <PresentationPicker
                  slug={p.slug}
                  nombre={p.nombre}
                  presentaciones={p.presentaciones}
                  copy={{
                    presentation: t.presentation, quantity: t.quantity, order: t.order, unavailable: t.unavailable,
                    noPrice: t.noPrice, priceNote: t.priceNote, waOrder: t.waOrder, grind: c.grind,
                  }}
                />
              </div>
              {p.descripcion && <p className="mt-8 whitespace-pre-line text-base leading-relaxed text-slate-700">{p.descripcion}</p>}
              {p.ofertas.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {p.ofertas.map((o) => (
                    <li key={o.t} className="flex gap-3">
                      <FiCheck size={20} strokeWidth={2.6} className="mt-0.5 shrink-0 text-wari-green" aria-hidden="true" />
                      <span><strong className="text-wari-navy">{o.t}</strong>{o.d ? ` — ${o.d}` : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
              {p.specs.length > 0 && (
                <div className="mt-8">
                  <SpecTable name={p.nombre} rows={p.specs} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-wari-cream py-14 lg:py-20">
          <div className="mx-auto max-w-[1624px] safe-x">
            <h2 className="font-body! mb-8 text-3xl font-bold tracking-tight text-wari-navy sm:text-4xl">{t.related}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ProductCard key={r.slug} p={r} locale={locale} copy={{ from: t.from, view: t.view, moq: c.business.moq, onQuote: c.business.onQuote, noPrice: t.noPrice }} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
