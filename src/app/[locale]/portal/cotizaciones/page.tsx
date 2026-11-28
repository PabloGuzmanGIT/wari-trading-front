'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiPlus, FiSliders } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { usePortalLocale } from '../portal-shared';
import { ESTADO_LABEL, money, type Estado } from './quote-types';

interface QuoteRow {
  id: number;
  numero: string;
  fecha: string;
  estado: Estado;
  cliente_nombre: string;
  cliente_empresa: string | null;
  moneda: 'PEN' | 'USD';
  total_moneda: number;
  creado_por: string;
  items: number;
}

export default function QuotesPage() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, user, isLoading } = useAuth();
  const isAdmin = user?.role === 'admin';
  const allowed = isAdmin || user?.role === 'colaborador';

  const [rows, setRows] = useState<QuoteRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!isLoading && (!token || !allowed)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, allowed, router, locale]);

  const load = useCallback(async () => {
    if (!token || !allowed) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/cotizaciones`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setRows(await res.json());
    } finally {
      setLoaded(true);
    }
  }, [token, allowed]);

  useEffect(() => {
    const sync = async () => { await load(); };
    sync();
  }, [load]);

  if (isLoading || !token || !allowed) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500 italic">…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href={`/${locale}/portal`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm font-semibold no-underline">
          <FiArrowLeft /> {es ? 'Volver al portal' : 'Back to portal'}
        </Link>

        <div className="flex flex-wrap justify-between items-end gap-3">
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">{es ? 'Cotizaciones' : 'Quotes'}</h1>
          {isAdmin && (
            <Link href={`/${locale}/portal/cotizaciones/parametros`} className="text-xs font-bold text-slate-600 border border-slate-200 bg-white rounded-full px-3 py-2 inline-flex items-center gap-1.5 no-underline">
              <FiSliders /> {es ? 'Costos y recetas' : 'Costs & recipes'}
            </Link>
          )}
        </div>

        <Link href={`/${locale}/portal/cotizaciones/editor`} className="btn-primary w-full sm:w-auto justify-center text-sm py-3 no-underline">
          <FiPlus /> {es ? 'Nueva cotización' : 'New quote'}
        </Link>

        <section className="space-y-3">
          {!loaded && <p className="text-sm text-slate-500 italic">{es ? 'Cargando...' : 'Loading...'}</p>}
          {loaded && rows.length === 0 && <p className="text-sm text-slate-500">{es ? 'Aún no hay cotizaciones.' : 'No quotes yet.'}</p>}
          {rows.map((q) => (
            <Link
              key={q.id}
              href={`/${locale}/portal/cotizaciones/editor?id=${q.id}`}
              className="block bg-white p-4 rounded-2xl border border-slate-100 shadow-sm no-underline hover:border-emerald-200"
            >
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-400">{q.numero} · {q.fecha}</p>
                  <p className="font-bold text-slate-900 truncate">{q.cliente_empresa || q.cliente_nombre}</p>
                  <p className="text-xs text-slate-500">{q.items} {es ? (q.items === 1 ? 'ítem' : 'ítems') : (q.items === 1 ? 'item' : 'items')}{isAdmin ? ` · ${q.creado_por}` : ''}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-slate-900">{money(q.total_moneda, q.moneda)}</p>
                  <span className={`inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${ESTADO_LABEL[q.estado].cls}`}>
                    {ESTADO_LABEL[q.estado][locale]}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
