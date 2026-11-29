import type { Metadata } from 'next';
import { FaWhatsapp } from 'react-icons/fa';
import { TbBuildingFactory2 } from 'react-icons/tb';
import { routes } from '@/locales/pages';
import { catalog } from '@/locales/catalog';
import { pageMetadata, toLocale } from '@/lib/seo';
import { company } from '@/lib/company';
import { getCatalog } from '@/lib/catalog';
import { media } from '@/lib/media';
import { CatalogHeader } from '@/components/Section';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { DoorCard } from '@/components/ProductCards';
import { ShopGrid } from '@/components/shop/ShopGrid';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = catalog[locale].shop;
  return pageMetadata(locale, routes.shop, t.metaTitle, t.metaDescription);
}

export default async function ShopPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  const c = catalog[locale];
  const t = c.shop;
  const products = await getCatalog(locale, { linea: 'retail' });
  const wa = company.whatsapp ? `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(t.waGeneric)}` : null;

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="shop" />
      <CatalogHeader eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} image={{ src: media.ROASTED_COFFEE.src, alt: media.ROASTED_COFFEE.alt[locale] }} />

      <section className="bg-wari-cream py-14 lg:py-20">
        <div className="mx-auto max-w-[1624px] safe-x">
          {products.length ? (
            <ShopGrid
              products={products}
              locale={locale}
              categories={c.categories}
              copy={{ all: t.filterAll, from: t.from, view: t.view, moq: c.business.moq, onQuote: c.business.onQuote, noPrice: t.noPrice }}
            />
          ) : (
            <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-base text-slate-700">{t.empty}</p>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#25d366] px-6 py-4 font-bold text-white no-underline transition-colors hover:bg-[#1ebe5b]">
                  <FaWhatsapp size={20} /> {t.emptyCta}
                </a>
              )}
            </div>
          )}

          <div className="mt-10">
            <DoorCard
              Icon={TbBuildingFactory2}
              href={`/${locale}${routes.products}`}
              title={t.bulkTitle}
              text={t.bulkText}
              cta={t.bulkCta}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
