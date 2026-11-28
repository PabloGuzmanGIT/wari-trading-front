import React from 'react';
import Link from 'next/link';
import type { Locale } from '@/locales/translations';
import { pages, quoteHref, type DoorRole, type NeedKey } from '@/locales/pages';
import { FiArrowRight, FiCheck, FiChevronDown } from 'react-icons/fi';
import { TbPackage, TbPlant2, TbTruck } from 'react-icons/tb';

const DOORS: Record<DoorRole, { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; need: NeedKey }> = {
  socio: { Icon: TbPlant2, need: 'sell' },
  volumen: { Icon: TbTruck, need: 'grain' },
  final: { Icon: TbPackage, need: 'processing' },
};

const registerHref = (locale: Locale, rol: DoorRole) => `/${locale}/portal/register?rol=${rol}`;

type Item = (typeof pages)['es']['home']['doors']['items'][number];

const Points: React.FC<{ points: string[]; dark?: boolean; className?: string }> = ({ points, dark, className = '' }) => (
  <ul className={`flex flex-col gap-3 text-base ${className}`}>
    {points.map((pt) => (
      <li key={pt} className="flex items-start gap-2.5">
        <FiCheck size={20} strokeWidth={2.6} className={`mt-0.5 shrink-0 ${dark ? 'text-wari-lime' : 'text-wari-green'}`} aria-hidden="true" />
        <span>{pt}</span>
      </li>
    ))}
  </ul>
);

/** Puerta del vendedor: siempre desplegada, fondo verde bosque. */
const SellCard: React.FC<{ locale: Locale; item: Item }> = ({ locale, item }) => {
  const { Icon, need } = DOORS[item.rol];
  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl bg-wari-forest p-6 text-white sm:p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-wari-lime/15 text-wari-lime">
        <Icon className="h-8 w-8" strokeWidth={1.6} />
      </div>
      <div>
        <h3 className="font-body! text-2xl font-bold sm:text-[1.9rem]">{item.t}</h3>
        <p className="mt-2 text-base text-white/80">{item.d}</p>
      </div>
      <Points points={item.points} dark />
      <div className="grow" />
      <Link
        href={registerHref(locale, item.rol)}
        className="flex items-center justify-center gap-2.5 rounded-xl bg-wari-lime px-5 py-4 font-bold text-wari-forest no-underline transition-colors hover:bg-[#a6d957]"
      >
        {item.cta}
        <FiArrowRight size={18} />
      </Link>
      <Link href={quoteHref(locale, need)} className="py-1 text-center text-[15px] font-medium text-white hover:underline">
        {item.alt} →
      </Link>
    </article>
  );
};

/** Puertas de compradores: en móvil compactas, beneficios con «Ver qué incluye». */
const BuyCard: React.FC<{ locale: Locale; item: Item; more: string; less: string }> = ({ locale, item, more, less }) => {
  const { Icon, need } = DOORS[item.rol];
  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-wari-navy">
        <Icon className="h-8 w-8" strokeWidth={1.6} />
      </div>
      <div>
        <h3 className="font-body! text-2xl font-bold text-wari-navy sm:text-[1.9rem]">{item.t}</h3>
        <p className="mt-2 text-base text-slate-600">{item.d}</p>
      </div>

      <details className="group md:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-wari-green [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">{more}</span>
          <span className="hidden group-open:inline">{less}</span>
          <FiChevronDown className="transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <Points points={item.points} className="mt-2 text-slate-800" />
      </details>
      <Points points={item.points} className="hidden text-slate-800 md:flex" />

      <div className="grow" />
      <Link
        href={registerHref(locale, item.rol)}
        className="flex items-center justify-center gap-2.5 rounded-xl bg-wari-green px-5 py-4 font-bold text-white no-underline transition-colors hover:bg-wari-green-hover"
      >
        {item.cta}
        <FiArrowRight size={18} />
      </Link>
      <Link href={quoteHref(locale, need)} className="py-1 text-center text-[15px] font-medium text-wari-navy hover:underline">
        {item.alt} →
      </Link>
    </article>
  );
};

const GroupLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.16em] text-wari-navy">
    {children}
    <span className="h-px grow bg-slate-300" aria-hidden="true" />
  </div>
);

/** Home: invita a vender o comprar y lleva al registro con el perfil ya marcado. */
export const WorkWithUs: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = pages[locale].home.doors;
  // El comprador japonés no ve la puerta de productores (ni el aviso EUDR para cooperativas).
  const showSell = locale !== 'ja';
  const sell = t.items.find((i) => i.rol === 'socio')!;
  const buy = t.items.filter((i) => i.rol !== 'socio');

  return (
    <section id="trabaja-con-nosotros" className="scroll-mt-28 bg-wari-cream py-14 lg:py-24">
      <div className="mx-auto flex max-w-[1624px] flex-col gap-10 safe-x lg:gap-12">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-wari-green">{t.eyebrow}</p>
          <h2 className="font-body! text-balance text-3xl font-bold tracking-tight text-wari-navy sm:text-4xl lg:text-[clamp(2.4rem,3.1vw,3.25rem)] lg:leading-[1.1]">
            {t.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg lg:text-xl">{t.subtitle}</p>
        </div>

        <div className={`grid gap-8 lg:gap-6 ${showSell ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : ''}`}>
          {showSell && (
            <div className="flex flex-col gap-4">
              <GroupLabel>{t.sellLabel}</GroupLabel>
              <div className="grow"><SellCard locale={locale} item={sell} /></div>
            </div>
          )}
          <div className="flex flex-col gap-4">
            <GroupLabel>{t.buyLabel}</GroupLabel>
            <div className="grid grow gap-6 md:grid-cols-2">
              {buy.map((item) => (
                <BuyCard key={item.rol} locale={locale} item={item} more={t.more} less={t.less} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#e0d8cc] pt-6 text-base text-slate-700 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span>
            {t.hasAccount}{' '}
            <Link href={`/${locale}/portal`} className="font-semibold text-wari-green hover:underline">{t.login} →</Link>
          </span>
          {showSell && t.coop && (
            <span>
              {t.coop}{' '}
              <Link href={quoteHref(locale, 'eudr')} className="font-semibold text-wari-green hover:underline">{t.coopCta} →</Link>
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
