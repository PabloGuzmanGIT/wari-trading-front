'use client';

import React, { useMemo, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { company } from '@/lib/company';
import { track } from '@/lib/analytics';
import type { Presentacion } from '@/lib/catalog';

const soles = (v: number) =>
  `S/ ${v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface PickerCopy {
  presentation: string;
  quantity: string;
  order: string;
  unavailable: string;
  noPrice: string;
  priceNote: string;
  waOrder: string;
  grind: Record<Presentacion['molienda'], string>;
}

const label = (p: Presentacion, grind: PickerCopy['grind']) =>
  [p.etiqueta, grind[p.molienda]].filter(Boolean).join(' · ');

/** Selector de presentación + cantidad → enlace de WhatsApp con el pedido armado. */
export function PresentationPicker({ slug, nombre, presentaciones, copy }: {
  slug: string;
  nombre: string;
  presentaciones: Presentacion[];
  copy: PickerCopy;
}) {
  const firstAvailable = Math.max(0, presentaciones.findIndex((p) => p.disponible));
  const [sel, setSel] = useState(firstAvailable);
  const [qty, setQty] = useState(1);
  const current = presentaciones[sel];

  const href = useMemo(() => {
    if (!company.whatsapp || !current) return null;
    const text = copy.waOrder
      .replace('{qty}', String(qty))
      .replace('{product}', nombre)
      .replace('{pres}', label(current, copy.grind));
    return `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
  }, [current, qty, nombre, copy]);

  if (!presentaciones.length) return null;

  const total = current?.precio_pen != null ? current.precio_pen * qty : null;
  const canOrder = !!current?.disponible && !!href;

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{copy.presentation}</legend>
        <div className="flex flex-wrap gap-2">
          {presentaciones.map((p, i) => (
            <button
              key={p.id}
              type="button"
              disabled={!p.disponible}
              aria-pressed={i === sel}
              onClick={() => setSel(i)}
              className={`cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                i === sel ? 'border-wari-navy bg-wari-navy text-white' : 'border-slate-300 bg-white text-wari-navy hover:border-wari-green'
              }`}
            >
              {label(p, copy.grind)}
              {!p.disponible && <span className="ml-1 text-[11px] font-normal">({copy.unavailable})</span>}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{copy.quantity}</p>
          <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
            <button type="button" aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))} className="cursor-pointer p-3 text-wari-navy"><FiMinus /></button>
            <span className="min-w-[2.5rem] text-center font-bold text-wari-navy" aria-live="polite">{qty}</span>
            <button type="button" aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))} className="cursor-pointer p-3 text-wari-navy"><FiPlus /></button>
          </div>
        </div>
        <p className="text-3xl font-extrabold text-wari-navy" aria-live="polite">
          {total != null ? soles(total) : <span className="text-base font-semibold text-slate-500">{copy.noPrice}</span>}
        </p>
      </div>

      {canOrder ? (
        <a
          href={href!}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp_order', {
            product: slug,
            presentation: current ? label(current, copy.grind) : undefined,
            quantity: qty,
            value: total ?? undefined,
            currency: 'PEN',
          })}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#25d366] px-5 py-4 text-base font-bold text-white no-underline transition-colors hover:bg-[#1ebe5b]"
        >
          <FaWhatsapp size={22} /> {copy.order}
        </a>
      ) : (
        <p className="rounded-xl bg-slate-100 px-5 py-4 text-center text-sm font-semibold text-slate-500">{copy.unavailable}</p>
      )}
      <p className="text-xs text-slate-500">{copy.priceNote}</p>
    </div>
  );
}
