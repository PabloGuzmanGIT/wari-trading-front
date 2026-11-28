'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiPlus, FiSliders } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { PortalLoading, PortalShell, usePortalLocale } from '../portal-shared';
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
    return <PortalLoading />;
  }

  return (
    <PortalShell
      eyebrow={es ? 'Producto final y maquila' : 'Finished product & toll processing'}
      title={es ? 'Cotizaciones' : 'Quotes'}
      back={{ href: `/${locale}/portal`, label: es ? 'Volver al portal' : 'Back to portal' }}
      actions={
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <Link href={`/${locale}/portal/cotizaciones/parametros`} className="inline-flex items-center gap-1.5 rounded-lg border border-white/40 px-4 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10">
              <FiSliders /> {es ? 'Costos y recetas' : 'Costs & recipes'}
            </Link>
          )}
          <Link href={`/${locale}/portal/cotizaciones/editor`} className="p-btn-primary text-sm">
            <FiPlus /> {es ? 'Nueva cotización' : 'New quote'}
          </Link>
        </div>
      }
    >

        <section className="space-y-3">
          {!loaded && <p className="text-sm text-slate-500 italic">{es ? 'Cargando...' : 'Loading...'}</p>}
          {loaded && rows.length === 0 && <p className="text-sm text-slate-500">{es ? 'Aún no hay cotizaciones.' : 'No quotes yet.'}</p>}
          {rows.map((q) => (
            <Link
              key={q.id}
              href={`/${locale}/portal/cotizaciones/editor?id=${q.id}`}
              className="block p-card p-4 no-underline hover:border-wari-green"
            >
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-400">{q.numero} · {q.fecha}</p>
                  <p className="font-bold text-wari-navy truncate">{q.cliente_empresa || q.cliente_nombre}</p>
                  <p className="text-xs text-slate-500">{q.items} {es ? (q.items === 1 ? 'ítem' : 'ítems') : (q.items === 1 ? 'item' : 'items')}{isAdmin ? ` · ${q.creado_por}` : ''}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-wari-navy">{money(q.total_moneda, q.moneda)}</p>
                  <span className={`inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${ESTADO_LABEL[q.estado].cls}`}>
                    {ESTADO_LABEL[q.estado][locale]}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>
    </PortalShell>
  );
}
