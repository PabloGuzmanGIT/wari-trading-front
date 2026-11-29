import Link from 'next/link';
import type { Metadata } from 'next';
import { FiArrowRight } from 'react-icons/fi';
import { TbHome } from 'react-icons/tb';
import { routes, quoteHref } from '@/locales/pages';
import { catalog } from '@/locales/catalog';
import { pageMetadata, toLocale } from '@/lib/seo';
import { getCatalog, type Categoria } from '@/lib/catalog';
import { media } from '@/lib/media';
import { BTN_PRIMARY, CatalogHeader } from '@/components/Section';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { DoorCard } from '@/components/ProductCards';
import { ProductCard } from '@/components/shop/ProductCard';

interface Props {
  params: Promise<{ locale: string }>;
}

// Orden por categoría en la grilla.
const GROUPS: Categoria[] = ['cafe', 'cacao', 'derivado', 'chocolate', 'maquila', 'private_label'];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = catalog[locale].business;
  return pageMetadata(locale, routes.products, t.metaTitle, t.metaDescription);
}

export default async function BusinessCatalogPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  const c = catalog[locale];
  const t = c.business;
  const products = await getCatalog(locale, { linea: 'corporativo' });
  const rank = (c: Categoria) => { const i = GROUPS.indexOf(c); return i < 0 ? GROUPS.length : i; };
  const sorted = [...products].sort((a, b) => rank(a.categoria) - rank(b.categoria));
  const cardCopy = { from: c.shop.from, view: t.spec, moq: t.moq, onQuote: t.onQuote, noPrice: c.shop.noPrice };

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="products" />
      <CatalogHeader eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} image={{ src: media.HARVEST_COFFEE.src, alt: media.HARVEST_COFFEE.alt[locale] }}>
        <Link href={quoteHref(locale, 'grain')} className={BTN_PRIMARY}>
          {t.quote} <FiArrowRight />
        </Link>
      </CatalogHeader>

      <section className="bg-wari-cream py-14 lg:py-20">
        <div className="mx-auto max-w-[1624px] space-y-10 safe-x">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((p) => <ProductCard key={p.slug} p={p} locale={locale} copy={cardCopy} />)}
          </div>

          <DoorCard
            Icon={TbHome}
            href={`/${locale}${routes.shop}`}
            title={t.shopTitle}
            text={t.shopText}
            cta={t.shopCta}
            light
          />
        </div>
      </section>
    </div>
  );
}
