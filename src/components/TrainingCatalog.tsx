'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight, FiCalendar, FiClock, FiMapPin } from 'react-icons/fi';
import type { Locale } from '@/locales/config';
import { routes } from '@/locales/pages';
import { training } from '@/locales/training';
import { displayPrice, formatDate, type CourseCategory, type CourseSummary } from '@/lib/training';

const STATUS_STYLE: Record<string, string> = {
  en_preparacion: 'bg-amber-50 text-amber-800',
  abierto: 'bg-emerald-50 text-emerald-700',
  cerrado: 'bg-slate-100 text-slate-600',
  borrador: 'bg-slate-100 text-slate-600',
};

export function CourseCard({ c, locale }: { c: CourseSummary; locale: Locale }) {
  const t = training[locale];
  const href = `/${locale}${routes.training}/${c.slug}`;
  const next = c.ediciones[0];
  const price = displayPrice(c);
  return (
    <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#eff7e6] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-wari-deep">
          {t.categories[c.categoria]}
        </span>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${STATUS_STYLE[c.estado]}`}>
          {t.status[c.estado]}
        </span>
      </div>
      <h3 className="font-body! text-xl font-bold leading-tight text-wari-navy">
        <Link href={href} className="no-underline hover:underline">{c.titulo}</Link>
      </h3>
      <p className="mt-2 flex-grow text-sm leading-relaxed text-slate-600">{c.resumen}</p>
      <ul className="mt-4 space-y-1.5 text-xs text-slate-500">
        <li className="flex items-center gap-2"><FiMapPin className="shrink-0" /> {t.formats[c.formato]}</li>
        {c.duracion_horas != null && (
          <li className="flex items-center gap-2"><FiClock className="shrink-0" /> {c.duracion_horas} {t.hours} · {t.levels[c.nivel]}</li>
        )}
        <li className="flex items-center gap-2">
          <FiCalendar className="shrink-0" />
          {next ? `${t.nextDate}: ${formatDate(next.fecha_inicio, locale)}` : t.noDate}
        </li>
      </ul>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-sm font-bold text-wari-navy">
          {price != null ? `${t.priceFrom} S/ ${price.toLocaleString('es-PE')}` : t.priceAsk}
        </span>
        <Link href={`${href}#lista`} className="inline-flex items-center gap-1.5 text-sm font-bold text-wari-deep no-underline hover:underline">
          {t.interested} <FiArrowRight />
        </Link>
      </div>
    </article>
  );
}

export function TrainingCatalog({ courses, locale }: { courses: CourseSummary[]; locale: Locale }) {
  const t = training[locale];
  const [cat, setCat] = useState<CourseCategory | ''>('');
  const cats = Array.from(new Set(courses.map((c) => c.categoria)));
  const shown = cat ? courses.filter((c) => c.categoria === cat) : courses;

  if (!courses.length) {
    return <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">{t.empty}</p>;
  }

  const chip = (value: CourseCategory | '', label: string) => (
    <button
      key={value || 'all'}
      type="button"
      onClick={() => setCat(value)}
      aria-pressed={cat === value}
      className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        cat === value ? 'border-wari-navy bg-wari-navy text-white' : 'border-slate-200 bg-white text-wari-navy hover:border-slate-400'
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
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => <CourseCard key={c.slug} c={c} locale={locale} />)}
      </div>
    </>
  );
}
