import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import type { Locale } from '@/locales/config';
import { media, type MediaAsset } from '@/lib/media';

/**
 * Piezas visuales de /training con la línea gráfica del home rediseñado:
 * contenedor 1624px + safe-x, antetítulo verde/lima, títulos font-body navy,
 * botones rounded-lg verdes (lima sobre fondo bosque) y tarjetas rounded-2xl.
 */
export const CONTAINER = 'mx-auto max-w-[1624px] safe-x';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2.5 rounded-lg bg-wari-green px-7 py-4 font-semibold text-white no-underline transition-colors hover:bg-wari-green-hover disabled:opacity-60 cursor-pointer';
export const BTN_OUTLINE_LIGHT =
  'inline-flex items-center justify-center gap-2.5 rounded-lg border border-white/80 px-7 py-4 font-semibold text-white no-underline transition-colors hover:bg-white/10';
export const BTN_OUTLINE_NAVY =
  'inline-flex items-center justify-center gap-2.5 rounded-lg border border-wari-navy/30 bg-white px-7 py-4 font-semibold text-wari-navy no-underline transition-colors hover:border-wari-navy';
export const BTN_LIME =
  'inline-flex items-center justify-center gap-2.5 rounded-lg bg-wari-lime px-7 py-4 font-bold text-wari-forest no-underline transition-colors hover:bg-[#a6d957]';

/** Caja de ícono de las tarjetas del home (WorkWithUs). */
export const ICON_BOX = 'flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-wari-navy';

/**
 * Cabecera con foto y degradado verde oscuro (misma familia que el hero del
 * home y /quote). La foto es de producto, no de instalaciones: no se presenta
 * como la planta.
 */
export function TrainingHero({
  locale,
  eyebrow,
  title,
  accent,
  subtitle,
  back,
  image = media.ROASTED_COFFEE,
  children,
}: {
  locale: Locale;
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle: string;
  back?: { href: string; label: string };
  image?: MediaAsset;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[#10231f] text-white">
      <Image src={image.src} alt={image.alt[locale]} fill preload sizes="100vw" className="-z-20 object-cover object-right" />
      <div
        className="absolute inset-0 -z-10 bg-[#10231f]/70 lg:bg-transparent lg:bg-[linear-gradient(90deg,rgba(16,35,31,.94)_0%,rgba(16,35,31,.78)_40%,rgba(16,35,31,.15)_75%)]"
        aria-hidden="true"
      />
      <div className={`${CONTAINER} py-14 sm:py-20 lg:py-24`}>
        <div className="max-w-[780px]">
          {back && (
            <Link href={back.href} className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-white/75 no-underline hover:text-white">
              <FiArrowLeft /> {back.label}
            </Link>
          )}
          <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-white/90 sm:text-sm">
            {eyebrow}
            <span className="h-px w-14 bg-wari-lime" aria-hidden="true" />
          </p>
          <h1 className="font-body! mt-3 text-[2.5rem] font-bold leading-[1.04] tracking-tight sm:text-5xl lg:text-[clamp(3rem,4vw,4.25rem)]">
            {title}
            {accent && <span className="block text-wari-lime">{accent}</span>}
          </h1>
          <p className="mt-5 max-w-[680px] text-base leading-relaxed text-white/90 sm:text-lg lg:text-xl">{subtitle}</p>
          {children && <div className="mt-8 lg:mt-10">{children}</div>}
        </div>
      </div>
    </section>
  );
}
