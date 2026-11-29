import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowLeft } from 'react-icons/fi';

/** Encabezado de sección: antetítulo + título + bajada. */
export const SectionHeading: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  dark?: boolean;
  as?: 'h1' | 'h2';
}> = ({ eyebrow, title, subtitle, center, dark, as: Tag = 'h2' }) => (
  <div className={`max-w-2xl mb-10 sm:mb-12 ${center ? 'mx-auto text-center' : ''}`}>
    {eyebrow && (
      <div className={`text-xs font-bold uppercase tracking-[0.18em] mb-3 ${dark ? 'text-emerald-300' : 'text-emerald-600'}`}>
        {eyebrow}
      </div>
    )}
    <Tag className={`${Tag === 'h1' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'} font-extrabold tracking-tight text-balance mb-4 ${dark ? 'text-white' : 'text-slate-900'}`}>
      {title}
    </Tag>
    {subtitle && <p className={`text-base sm:text-lg leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-500'}`}>{subtitle}</p>}
  </div>
);

/** Encabezado de las secciones rediseñadas del home (render B2B aprobado). */
export const HomeHeading: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}> = ({ eyebrow, title, subtitle, center }) => (
  <div className={center ? 'mx-auto max-w-5xl text-center' : ''}>
    <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-wari-green">{eyebrow}</p>
    <h2 className="font-body! text-balance text-3xl font-bold tracking-tight text-wari-navy sm:text-4xl lg:text-[clamp(2.4rem,3.1vw,3.25rem)] lg:leading-[1.1]">
      {title}
    </h2>
    {subtitle && <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg lg:text-xl">{subtitle}</p>}
  </div>
);

/** Cabecera oscura de las páginas internas. */
export const PageHeader: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, back, children }) => (
  <section className="bg-[#0f172a] text-white">
    <div className="container py-14 sm:py-20">
      {back && (
        <Link href={back.href} className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-sm font-semibold mb-8 no-underline">
          <FiArrowLeft /> {back.label}
        </Link>
      )}
      <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} dark as="h1" />
      {children}
    </div>
  </section>
);

/** Sello de habilitación sanitaria. */
export const SanitarySeal: React.FC<{ label: string; dark?: boolean }> = ({ label, dark }) => (
  <span
    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border ${
      dark ? 'border-emerald-400/40 text-emerald-200 bg-emerald-400/10' : 'border-emerald-500/30 text-emerald-700 bg-emerald-50'
    }`}
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
    {label}
  </span>
);

/** Botón principal del rediseño (Hero / puertas del home). */
export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2.5 rounded-lg bg-wari-green px-7 py-4 font-semibold text-white no-underline transition-colors hover:bg-wari-green-hover';
/** Botón con borde sobre fondo oscuro (Hero del home). */
export const BTN_OUTLINE_DARK =
  'inline-flex items-center justify-center gap-2.5 rounded-lg border border-white/80 px-7 py-4 font-semibold text-white no-underline transition-colors hover:bg-white/10';

/**
 * Cabecera de páginas internas con la línea gráfica del home rediseñado
 * (misma familia que /quote y el portal): fondo navy, antetítulo con línea lima,
 * título en Inter bold y ancho máximo del home.
 */
export const CatalogHeader: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  back?: { href: string; label: string };
  /** Foto de fondo (misma composición que /quote: degradado navy a la izquierda). */
  image?: { src: string; alt: string };
  children?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, back, image, children }) => (
  <section className="relative isolate overflow-hidden bg-wari-navy text-white">
    {image && (
      <>
        <Image src={image.src} alt={image.alt} fill preload sizes="100vw" className="-z-20 object-cover object-right" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,34,60,.92)_0%,rgba(11,34,60,.7)_45%,rgba(11,34,60,.1)_78%)]" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-wari-navy/55 lg:hidden" aria-hidden="true" />
      </>
    )}
    <div className="mx-auto max-w-[1624px] safe-x py-12 sm:py-16 lg:py-20">
      {back && (
        <Link href={back.href} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 no-underline hover:text-white">
          <FiArrowLeft /> {back.label}
        </Link>
      )}
      <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.24em] text-white/90 sm:text-sm">
        {eyebrow}
        <span className="h-px w-14 bg-wari-lime" aria-hidden="true" />
      </p>
      <h1 className="font-body! mt-3 max-w-4xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-[clamp(3rem,3.6vw,4rem)] lg:leading-[1.05]">
        {title}
      </h1>
      {subtitle && <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg lg:text-xl">{subtitle}</p>}
      {children && <div className="mt-8">{children}</div>}
    </div>
  </section>
);
