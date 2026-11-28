'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiMail, FiPlus, FiSliders } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { apiErrorMessage, usePortalLocale } from '../portal-shared';
import { DRAFT_KEY, ESTADO_LABEL, money, type Estado } from './quote-types';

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
  const [showEmail, setShowEmail] = useState(false);
  const [texto, setTexto] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');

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

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setExtracting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cotizador/extraer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ texto }),
      });
      if (!res.ok) {
        setError(await apiErrorMessage(res, locale));
        return;
      }
      const draft = await res.json();
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, texto }));
      } catch {
        setError(es ? 'El navegador no permite guardar el borrador.' : 'The browser cannot store the draft.');
        return;
      }
      router.push(`/${locale}/portal/cotizaciones/editor?draft=1`);
    } catch {
      setError(es ? 'Sin conexión.' : 'No connection.');
    } finally {
      setExtracting(false);
    }
  };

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

        <div className="grid sm:grid-cols-2 gap-3">
          <button type="button" onClick={() => setShowEmail((v) => !v)} className="text-left p-5 rounded-3xl border-2 border-emerald-600 bg-emerald-50 cursor-pointer">
            <FiMail className="text-emerald-700 mb-2" size={20} />
            <p className="font-bold text-emerald-900">{es ? 'Desde un correo o mensaje' : 'From an email or message'}</p>
            <p className="text-xs text-emerald-800/80 mt-0.5">{es ? 'Pega lo que escribió el cliente y la IA arma el borrador.' : 'Paste what the client wrote and AI drafts the quote.'}</p>
          </button>
          <Link href={`/${locale}/portal/cotizaciones/editor`} className="p-5 rounded-3xl border-2 border-slate-200 bg-white no-underline">
            <FiPlus className="text-slate-700 mb-2" size={20} />
            <p className="font-bold text-slate-900">{es ? 'Cotización en blanco' : 'Blank quote'}</p>
            <p className="text-xs text-slate-500 mt-0.5">{es ? 'Elige productos y cantidades a mano.' : 'Pick products and quantities by hand.'}</p>
          </Link>
        </div>

        {showEmail && (
          <form onSubmit={handleExtract} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-md space-y-3">
            <textarea
              required
              rows={8}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              className="form-input text-sm w-full"
              placeholder={es ? 'Ej.: "Buenas tardes, necesitamos 20 kg de café tostado en grano en bolsas de 1 kg y 500 tabletas de chocolate 70 %…"' : 'E.g. "Hi, we need 20 kg of whole-bean roasted coffee in 1 kg bags and 500 bars of 70% chocolate…"'}
            />
            <button type="submit" disabled={extracting} className="btn-primary w-full sm:w-auto justify-center text-sm py-3 cursor-pointer disabled:opacity-50">
              {extracting ? (es ? 'Leyendo el pedido…' : 'Reading the request…') : (es ? 'Armar borrador' : 'Build draft')}
            </button>
            <p className="text-[11px] text-slate-400">{es ? 'El texto se envía a la IA de Claude solo para extraer el pedido. Revisa siempre el borrador.' : 'The text is sent to Claude AI only to extract the request. Always review the draft.'}</p>
            {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
          </form>
        )}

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
