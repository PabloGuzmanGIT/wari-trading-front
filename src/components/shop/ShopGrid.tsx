'use client';

import React, { useState } from 'react';
import type { ProductoResumen } from '@/lib/catalog';
import type { Locale } from '@/locales/config';
import { ProductCard } from '@/components/shop/ProductCard';

/** Grilla de la tienda con filtro por categoría (solo las categorías presentes). */
export function ShopGrid({ products, locale, categories, copy }: {
  products: ProductoResumen[];
  locale: Locale;
  categories: Record<string, string>;
  copy: { all: string; from: string; view: string; moq: string; onQuote: string; noPrice: string };
}) {
  const [cat, setCat] = useState<string>('');
  const present = Array.from(new Set(products.map((p) => p.categoria)));
  const visible = cat ? products.filter((p) => p.categoria === cat) : products;

  return (
    <div className="space-y-8">
      {present.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group">
          {[['', copy.all] as const, ...present.map((c) => [c, categories[c] ?? c] as const)].map(([k, label]) => (
            <button
              key={k || 'all'}
              type="button"
              aria-pressed={cat === k}
              onClick={() => setCat(k)}
              className={`cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-semibold ${
                cat === k ? 'border-wari-navy bg-wari-navy text-white' : 'border-slate-300 bg-white text-wari-navy hover:border-wari-green'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => <ProductCard key={p.slug} p={p} locale={locale} copy={copy} />)}
      </div>
    </div>
  );
}
