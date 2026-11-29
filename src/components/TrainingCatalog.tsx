'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight, FiCalendar, FiCheck, FiClock, FiMapPin } from 'react-icons/fi';
import { TbBriefcase, TbCoffee, TbFlame, TbMountain, TbSpeakerphone, TbCookie } from 'react-icons/tb';
import type { Locale } from '@/locales/config';
import { routes } from '@/locales/pages';
import { training } from '@/locales/training';
import { displayPrice, formatDate, type CourseCategory, type CourseSummary } from '@/lib/training';
import { ICON_BOX } from '@/components/training-ui';

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number }>;

const CATEGORY_ICON: Record<CourseCategory, IconType> = {
  cafe: TbCoffee,
  cacao: TbCookie,
  tostado: TbFlame,
  marketing: TbSpeakerphone,
  origen: TbMountain,
  corporativo: TbBriefcase,
};

const STATUS_STYLE: Record<string, string> = {
  en_preparacion: 'bg-amber-50 text-amber-800',
  abierto: 'bg-[#eff7e6] text-wari-deep',
  cerrado: 'bg-slate-100 text-slate-600',
  borrador: 'bg-slate-100 text-slate-600',
};

/** Tarjeta de curso: misma familia que las tarjetas de compradores del home (WorkWithUs). */
export function CourseCard({ c, locale }: { c: CourseSummary; locale: Locale }) {
  const t = training[locale];
  const href = `/${locale}${routes.training}/${c.slug}`;
  const next = c.ediciones[0];
  const price = displayPrice(c);
  const Icon = CATEGORY_ICON[c.categoria];
  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <span className={ICON_BOX}><Icon className="h-8 w-8" strokeWidth={1.6} /></span>
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${STATUS_STYLE[c.estado]}`}>
          {t.status[c.estado]}
        </span>
      </div>
      <div>
        <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-wari-green">{t.categories[c.categoria]}</p>
        <h3 className="font-body! mt-1 text-2xl font-bold leading-tight text-wari-navy">
          <Link href={href} className="text-inherit no-underline hover:underline">{c.titulo}</Link>
        </h3>
        <p className="mt-2 text-base text-slate-600">{c.resumen}</p>
      </div>
      <ul className="flex flex-col gap-2.5 text-[15px] text-slate-800">
        <li className="flex items-start gap-2.5"><FiMapPin size={18} className="mt-0.5 shrink-0 text-wari-green" /> {t.formats[c.formato]}</li>
        {c.duracion_horas != null && (
          <li className="flex items-start gap-2.5"><FiClock size={18} className="mt-0.5 shrink-0 text-wari-green" /> {c.duracion_horas} {t.hours} · {t.levels[c.nivel]}</li>
        )}
        <li className="flex items-start gap-2.5">
          {next ? <FiCalendar size={18} className="mt-0.5 shrink-0 text-wari-green" /> : <FiCheck size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-wari-green" />}
          {next ? `${t.nextDate}: ${formatDate(next.fecha_inicio, locale)}` : t.noDate}
        </li>
      </ul>
      <div className="grow" />
      <p className="text-lg font-bold text-wari-navy">
        {price != null ? `${t.priceFrom} S/ ${price.toLocaleString('es-PE')}` : t.priceAsk}
      </p>
      <Link
        href={`${href}#lista`}
        className="flex items-center justify-center gap-2.5 rounded-xl bg-wari-green px-5 py-4 font-bold text-white no-underline transition-colors hover:bg-wari-green-hover"
      >
        {t.interested} <FiArrowRight size={18} />
      </Link>
      <Link href={href} className="-mt-2 py-1 text-center text-[15px] font-medium text-wari-navy hover:underline">
        {t.moreInfo} →
      </Link>
    </article>
  );
}

export function TrainingCatalog({ courses, locale }: { courses: CourseSummary[]; locale: Locale }) {
  const t = training[locale];
  const [cat, setCat] = useState<CourseCategory | ''>('');
  const cats = Array.from(new Set(courses.map((c) => c.categoria)));
  const shown = cat ? courses.filter((c) => c.categoria === cat) : courses;

  if (!courses.length) {
    return <p className="rounded-2xl border border-dashed border-[#e0d8cc] bg-white p-8 text-center text-slate-600">{t.empty}</p>;
  }

  const chip = (value: CourseCategory | '', label: string) => (
    <button
      key={value || 'all'}
      type="button"
      onClick={() => setCat(value)}
      aria-pressed={cat === value}
      className={`min-h-11 cursor-pointer rounded-full border px-5 text-sm font-semibold transition-colors ${
        cat === value ? 'border-wari-navy bg-wari-navy text-white' : 'border-[#e0d8cc] bg-white text-wari-navy hover:border-wari-navy'
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      {cats.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {chip('', t.filterAll)}
          {cats.map((k) => chip(k, t.categories[k]))}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => <CourseCard key={c.slug} c={c} locale={locale} />)}
      </div>
    </>
  );
}
