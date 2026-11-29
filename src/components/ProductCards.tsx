import React from 'react';
import Link from 'next/link';
import type { Locale } from '@/locales/translations';
import { pages, routes, quoteHref } from '@/locales/pages';
import { catalog } from '@/locales/catalog';
import { coverFor, getCatalog, productPath, soles, type Categoria, type ProductoResumen } from '@/lib/catalog';
import { HomeHeading } from '@/components/Section';
import { FiArrowRight } from 'react-icons/fi';
import { TbBuildingFactory2, TbCoffee, TbFlame, TbGrain, TbHome, TbLeaf } from 'react-icons/tb';
import type { IconType } from 'react-icons';

const ICON: Record<Categoria, IconType> = {
  cafe: TbCoffee, cacao: TbLeaf, chocolate: TbGrain, derivado: TbGrain, maquila: TbFlame, private_label: TbFlame,
};

/** Portada: productos destacados del CMS (tienda y empresas) + las dos puertas. */
export async function ProductCards({ locale }: { locale: Locale }) {
  const t = pages[locale].home.products;
  const c = catalog[locale];
  const featured = (await getCatalog(locale, { destacado: true })).filter((p) => p.destacado).slice(0, 4);

  return (
    <section id="products" className="scroll-mt-28 bg-wari-cream py-14 lg:py-20">
      <div className="mx-auto max-w-[1624px] safe-x">
        <HomeHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} center />

        {featured.length > 0 && (
          <div className={`mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 ${featured.length >= 4 ? 'lg:grid-cols-4' : featured.length === 3 ? 'lg:grid-cols-3' : ''}`}>
            {featured.map((p) => <FeaturedCard key={p.slug} p={p} locale={locale} sample={t.sample} spec={t.spec} from={c.shop.from} />)}
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <DoorCard
            Icon={TbHome}
            href={`/${locale}${routes.shop}`}
            title={c.home.shopTitle}
            text={c.home.shopText}
            cta={c.home.shopCta}
            light
          />
          <DoorCard
            Icon={TbBuildingFactory2}
            href={`/${locale}${routes.products}`}
            title={c.home.businessTitle}
            text={c.home.businessText}
            cta={c.home.businessCta}
          />
        </div>
      </div>
    </section>
  );
}

function FeaturedCard({ p, locale, sample, spec, from }: { p: ProductoResumen; locale: Locale; sample: string; spec: string; from: string }) {
  const Icon = ICON[p.categoria] ?? TbCoffee;
  const href = `/${locale}${productPath(p)}`;
  const img = coverFor(p, locale);
  const retail = p.linea === 'retail';
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-wari-forest text-white">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[2.2/1] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img.url} alt={img.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-1 gap-3">
          <Icon strokeWidth={1.5} className="h-7 w-7 shrink-0 text-wari-lime" />
          <div>
            <h3 className="font-body! text-lg font-bold leading-snug text-white">{p.nombre}</h3>
            <p className="mt-0.5 text-sm text-white/80">{p.resumen}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-3">
          <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white no-underline hover:text-wari-lime">
            {spec} <FiArrowRight size={15} />
          </Link>
          {retail ? (
            p.precio_desde_pen != null && <span className="text-xs font-semibold text-white/80">{from} {soles(p.precio_desde_pen)}</span>
          ) : (
            <Link href={quoteHref(locale, p.categoria === 'cafe' || p.categoria === 'cacao' ? 'grain' : 'processing')} className="text-xs font-semibold text-white/80 no-underline hover:text-white">
              {sample}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function DoorCard({ Icon, href, title, text, cta, light }: { Icon: IconType; href: string; title: string; text: string; cta: string; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-4 rounded-2xl p-5 no-underline transition-colors sm:p-6 ${
        light ? 'border border-wari-navy/10 bg-white text-wari-navy hover:border-wari-green' : 'bg-wari-navy text-white hover:bg-[#12304f]'
      }`}
    >
      <Icon strokeWidth={1.5} className={`h-10 w-10 shrink-0 ${light ? 'text-wari-green' : 'text-wari-lime'}`} />
      <div className="min-w-0 flex-1">
        <p className={`font-body! text-lg font-bold ${light ? 'text-wari-navy' : 'text-white'}`}>{title}</p>
        <p className={`text-sm ${light ? 'text-slate-600' : 'text-white/80'}`}>{text}</p>
      </div>
      <span className={`hidden shrink-0 items-center gap-1.5 text-sm font-semibold sm:inline-flex ${light ? 'text-wari-deep' : 'text-wari-lime'}`}>
        {cta} <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
