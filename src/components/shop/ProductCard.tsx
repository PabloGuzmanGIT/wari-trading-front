import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { coverFor, formatMoq, productPath, soles, type ProductoResumen } from '@/lib/catalog';
import type { Locale } from '@/locales/config';

/**
 * Tarjeta de producto del catálogo.
 * - retail: notas de cata + "Desde S/ X".
 * - corporativo: pedido mínimo (nunca precio).
 * Las fotos del CMS se muestran con <img>: pueden venir de cualquier host
 * hasta que pasen por Cloudinary (next/image exige hosts declarados).
 */
export function ProductCard({ p, locale, copy }: {
  p: ProductoResumen;
  locale: Locale;
  copy: { from: string; view: string; moq: string; onQuote: string; noPrice: string };
}) {
  const href = `/${locale}${productPath(p)}`;
  const retail = p.linea === 'retail';
  const moq = formatMoq(p.moq_kg, locale);
  const cover = coverFor(p, locale);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-lg">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden bg-wari-cream">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover.url}
          alt={cover.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {p.eyebrow && <p className="text-xs font-bold uppercase tracking-[0.14em] text-wari-green">{p.eyebrow}</p>}
        <h3 className="font-body! mt-1 text-xl font-bold leading-snug text-wari-navy">
          <Link href={href} className="text-inherit no-underline hover:underline">{p.nombre}</Link>
        </h3>
        {p.resumen && <p className="mt-1.5 line-clamp-3 text-base text-slate-600">{p.resumen}</p>}
        {retail && p.notas.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.notas.slice(0, 4).map((n) => (
              <li key={n} className="rounded-md bg-wari-cream px-2.5 py-1 text-xs font-semibold text-wari-navy">{n}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          {retail ? (
            p.precio_desde_pen != null
              ? <span className="text-slate-500">{copy.from} <strong className="text-lg text-wari-navy">{soles(p.precio_desde_pen)}</strong></span>
              : <span className="text-slate-500">{copy.noPrice}</span>
          ) : (
            <span className="text-slate-500">{copy.moq}: <strong className="text-wari-navy">{moq ?? copy.onQuote}</strong></span>
          )}
          <Link href={href} className="inline-flex items-center gap-1.5 font-semibold text-wari-navy no-underline hover:text-wari-green-hover">
            {copy.view} <FiArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
