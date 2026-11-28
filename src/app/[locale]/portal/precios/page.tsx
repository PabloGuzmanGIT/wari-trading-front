'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiAlertTriangle, FiCheckCircle, FiClock } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, apiErrorMessage, formatLima, usePortalLocale, type PortalLocale } from '../portal-shared';

type Code = 'cafe_pergamino' | 'cacao_conv' | 'cacao_fino';

interface Margin { skg: number; pct: number; estado: 'ok' | 'bajo' | 'alarma'; kg?: number; total_s?: number; capital_s?: number }
interface Calc {
  paridad_skg: number | null;
  venta_ref_skg: number | null;
  base_venta_skg: number | null;
  base_venta_origen: 'paridad' | 'venta_ref' | null;
  costos_skg: number;
  margen_objetivo_skg: number;
  compra_max_skg: number | null;
  precio_zona_skg: number | null;
  margen_zona: Margin | null;
  zona_sobre_maximo: boolean;
}
interface Inputs {
  cotizacion_intl: number | null;
  tipo_cambio: number | null;
  precio_zona_skg: number | null;
  venta_ref_skg: number | null;
  margen_objetivo_skg: number | null;
}
interface AdminProduct {
  producto: Code;
  nombre_es: string;
  nombre_en: string;
  unidad_intl: string | null;
  costos_skg: number;
  margen_objetivo_default: number;
  publicado: boolean;
  compra_publicada_skg: number | null;
  entrada: Inputs | null;
  calculo: Calc | null;
  actualizado_por: string | null;
  actualizado_at: string | null;
  anterior: (Inputs & { fecha: string; compra_publicada_skg: number | null }) | null;
}
interface TeamProduct {
  producto: Code;
  nombre_es: string;
  nombre_en: string;
  publicado: boolean;
  compra_max_skg: number | null;
  actualizado_at: string | null;
}

const soles = (v: number | null | undefined) => (v == null ? '—' : `S/ ${v.toFixed(2)}`);
const num = (s: string): number | null => {
  const v = parseFloat(s.replace(',', '.'));
  return Number.isFinite(v) ? v : null;
};
const str = (v: number | null | undefined) => (v == null ? '' : String(v));

const MARGIN_STYLE: Record<Margin['estado'], string> = {
  ok: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  bajo: 'bg-amber-50 text-amber-800 border-amber-200',
  alarma: 'bg-red-50 text-red-700 border-red-200',
};

function MarginBadge({ m, locale }: { m: Margin; locale: PortalLocale }) {
  const es = locale === 'es';
  const label = { ok: es ? 'sobre equilibrio' : 'above breakeven', bajo: es ? 'bajo el equilibrio' : 'below breakeven', alarma: es ? 'zona de alarma' : 'alarm zone' }[m.estado];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${MARGIN_STYLE[m.estado]}`}>
      {m.pct.toFixed(2)}% · {soles(m.skg)}/kg · {label}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * Admin: formulario por producto con cálculo en vivo
 * ------------------------------------------------------------------------- */
function ProductForm({ p, token, locale, onSaved }: { p: AdminProduct; token: string; locale: PortalLocale; onSaved: () => void }) {
  const es = locale === 'es';
  const hasIntl = p.unidad_intl !== null;
  const src = p.entrada;

  const [intl, setIntl] = useState(str(src?.cotizacion_intl));
  const [fx, setFx] = useState(str(src?.tipo_cambio));
  const [zona, setZona] = useState(str(src?.precio_zona_skg));
  const [ventaRef, setVentaRef] = useState(str(src?.venta_ref_skg));
  const [margen, setMargen] = useState(str(src?.margen_objetivo_skg ?? p.margen_objetivo_default));
  const [publicar, setPublicar] = useState(str(p.compra_publicada_skg));
  const [calc, setCalc] = useState<Calc | null>(p.calculo);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const reqId = useRef(0);

  const body = useCallback(() => ({
    cotizacion_intl: hasIntl ? num(intl) : null,
    tipo_cambio: num(fx),
    precio_zona_skg: num(zona),
    venta_ref_skg: num(ventaRef),
    margen_objetivo_skg: num(margen),
  }), [hasIntl, intl, fx, zona, ventaRef, margen]);

  // Cálculo en vivo (con pausa para no llamar en cada tecla).
  useEffect(() => {
    const b = body();
    const ready = b.tipo_cambio && (hasIntl ? b.cotizacion_intl : b.venta_ref_skg);
    if (!ready) return;
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/precios/preview/${p.producto}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(b),
        });
        if (res.ok && id === reqId.current) setCalc(await res.json());
      } catch { /* sin red: se mantiene el último cálculo */ }
    }, 400);
    return () => clearTimeout(t);
  }, [body, hasIntl, p.producto, token]);

  const useYesterday = () => {
    const a = p.anterior;
    if (!a) return;
    setIntl(str(a.cotizacion_intl));
    setFx(str(a.tipo_cambio));
    setZona(str(a.precio_zona_skg));
    setVentaRef(str(a.venta_ref_skg));
    setMargen(str(a.margen_objetivo_skg ?? p.margen_objetivo_default));
    setMsg({ kind: 'ok', text: es ? 'Valores de ayer cargados como borrador. Confírmalos con la cotización de hoy antes de publicar.' : "Yesterday's values loaded as a draft. Confirm them against today's quote before publishing." });
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/precios/hoy/${p.producto}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...body(), compra_publicada_skg: num(publicar) }),
      });
      if (!res.ok) {
        setMsg({ kind: 'error', text: await apiErrorMessage(res, locale) });
        return;
      }
      const out = await res.json();
      setPublicar(str(out.compra_publicada_skg));
      setMsg({ kind: 'ok', text: es ? `Publicado: ${soles(out.compra_publicada_skg)}/kg. El equipo ya lo ve.` : `Published: ${soles(out.compra_publicada_skg)}/kg. The team can see it now.` });
      onSaved();
    } catch {
      setMsg({ kind: 'error', text: es ? 'Sin conexión.' : 'No connection.' });
    } finally {
      setSaving(false);
    }
  };

  const overMax = calc?.compra_max_skg != null && num(publicar) != null && num(publicar)! > calc.compra_max_skg;

  return (
    <article className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-md space-y-4">
      <header className="flex flex-wrap justify-between items-start gap-2">
        <div>
          <h2 className="font-bold text-slate-900 text-lg leading-tight">{es ? p.nombre_es : p.nombre_en}</h2>
          {p.publicado ? (
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
              <FiCheckCircle /> {es ? 'Publicado hoy' : 'Published today'} · {soles(p.compra_publicada_skg)}/kg · {formatLima(p.actualizado_at, locale)}
            </p>
          ) : (
            <p className="text-xs text-amber-700 font-semibold flex items-center gap-1 mt-0.5">
              <FiClock /> {es ? 'Aún no publicado hoy' : 'Not published today yet'}
            </p>
          )}
        </div>
        {p.anterior && !p.entrada && (
          <button type="button" onClick={useYesterday} className="text-xs font-bold text-slate-600 border border-slate-200 rounded-full px-3 py-2 cursor-pointer">
            {es ? `Cargar valores del ${p.anterior.fecha}` : `Load values from ${p.anterior.fecha}`}
          </button>
        )}
      </header>

      <form onSubmit={handlePublish} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {hasIntl && (
            <Field label={`${es ? 'Bolsa' : 'Futures'} (${p.unidad_intl})`}>
              <input inputMode="decimal" required value={intl} onChange={(e) => setIntl(e.target.value)} className="form-input text-base" placeholder={p.producto === 'cafe_pergamino' ? '340' : '5150'} />
            </Field>
          )}
          <Field label={es ? 'Tipo de cambio' : 'FX USD/PEN'}>
            <input inputMode="decimal" required value={fx} onChange={(e) => setFx(e.target.value)} className="form-input text-base" placeholder="3.40" />
          </Field>
          <Field label={es ? 'Precio en zona S/kg' : 'Local price S/kg'}>
            <input inputMode="decimal" value={zona} onChange={(e) => setZona(e.target.value)} className="form-input text-base" />
          </Field>
          <Field label={hasIntl ? (es ? 'Venta exportador S/kg (opc.)' : 'Exporter bid S/kg (opt.)') : (es ? 'Venta comprador S/kg' : 'Buyer bid S/kg')}>
            <input inputMode="decimal" required={!hasIntl} value={ventaRef} onChange={(e) => setVentaRef(e.target.value)} className="form-input text-base" />
          </Field>
          <Field label={es ? 'Margen objetivo S/kg' : 'Target margin S/kg'}>
            <input inputMode="decimal" value={margen} onChange={(e) => setMargen(e.target.value)} className="form-input text-base" />
          </Field>
        </div>

        {calc && (
          <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 text-sm space-y-2">
            <div className="flex justify-between"><span className="text-slate-500">{es ? 'Paridad (bolsa)' : 'Parity (futures)'}</span><span className="font-semibold">{soles(calc.paridad_skg)}</span></div>
            <div className="flex justify-between">
              <span className="text-slate-500">{es ? 'Base de venta' : 'Sale basis'} {calc.base_venta_origen && <em className="not-italic text-[11px]">({calc.base_venta_origen === 'paridad' ? (es ? 'paridad' : 'parity') : (es ? 'venta exportador' : 'exporter bid')})</em>}</span>
              <span className="font-semibold">{soles(calc.base_venta_skg)}</span>
            </div>
            <div className="flex justify-between"><span className="text-slate-500">− {es ? 'costos' : 'costs'} − {es ? 'margen' : 'margin'}</span><span>{soles(calc.costos_skg)} · {soles(calc.margen_objetivo_skg)}</span></div>
            <div className="flex justify-between text-base pt-2 border-t border-slate-200">
              <span className="font-bold text-slate-900">{es ? 'Máximo de compra' : 'Max purchase price'}</span>
              <span className="font-extrabold text-emerald-800">{soles(calc.compra_max_skg)}/kg</span>
            </div>
            {calc.margen_zona && (
              <div className="pt-2 space-y-1">
                <p className="text-xs text-slate-500">{es ? `Comprando al precio de zona (${soles(calc.precio_zona_skg)}):` : `Buying at local price (${soles(calc.precio_zona_skg)}):`}</p>
                <MarginBadge m={calc.margen_zona} locale={locale} />
              </div>
            )}
            {calc.zona_sobre_maximo && (
              <p className={`text-xs font-semibold flex items-start gap-1.5 pt-1 ${calc.margen_zona?.estado === 'ok' ? 'text-amber-700' : 'text-red-700'}`}>
                <FiAlertTriangle className="shrink-0 mt-0.5" />
                {calc.margen_zona?.estado === 'ok'
                  ? es ? 'La zona paga más que nuestro máximo: se gana menos que el margen objetivo, pero aún sobre el equilibrio.' : 'The local market pays above our max: less than the target margin, but still above breakeven.'
                  : es ? 'La zona paga por encima de nuestro máximo y el margen no cubre el equilibrio. Solo comprar con venta calzada a mejor precio.' : 'The local market pays above our max and the margin does not cover breakeven. Only buy with a matched sale at a better price.'}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
          <Field label={es ? 'Precio a publicar para el equipo' : 'Price to publish for the team'} hint={es ? 'Vacío = máximo calculado.' : 'Empty = calculated max.'}>
            <input inputMode="decimal" value={publicar} onChange={(e) => setPublicar(e.target.value)} className="form-input text-base" placeholder={calc?.compra_max_skg != null ? calc.compra_max_skg.toFixed(2) : ''} />
          </Field>
          <button type="submit" disabled={saving} className="btn-primary justify-center text-sm py-3 cursor-pointer disabled:opacity-50">
            {saving ? '…' : p.publicado ? (es ? 'Actualizar' : 'Update') : (es ? 'Publicar' : 'Publish')}
          </button>
        </div>
        {overMax && (
          <p className="text-xs text-amber-700 font-semibold">{es ? 'Ojo: vas a publicar por encima del máximo calculado.' : 'Note: you are publishing above the calculated max.'}</p>
        )}
        {msg && <p className={`text-sm font-semibold ${msg.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>{msg.text}</p>}
      </form>
    </article>
  );
}

/* ---------------------------------------------------------------------------
 * Admin: calculadora de una compra concreta
 * ------------------------------------------------------------------------- */
function PurchaseCalculator({ products, token, locale }: { products: AdminProduct[]; token: string; locale: PortalLocale }) {
  const es = locale === 'es';
  const available = products.filter((p) => p.entrada);
  const [code, setCode] = useState<Code | ''>('');
  const [price, setPrice] = useState('');
  const [kg, setKg] = useState('');
  const [result, setResult] = useState<{ compra_max_skg: number; sobre_maximo: boolean; margen: Margin | null } | null>(null);
  const [error, setError] = useState('');

  const selected = code || available[0]?.producto || '';

  const handleCalc = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const res = await fetch(`${API_BASE_URL}/api/precios/calcular`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ producto: selected, precio_skg: num(price), kg: num(kg) }),
    });
    if (!res.ok) {
      setError(await apiErrorMessage(res, locale));
      return;
    }
    setResult(await res.json());
  };

  return (
    <section className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-md">
      <h2 className="font-bold text-slate-900 text-lg mb-1">{es ? 'Calculadora de compra' : 'Purchase calculator'}</h2>
      <p className="text-xs text-slate-500 mb-4">
        {es ? '¿Cuánto gano si compro a este precio? Usa el precio del día publicado hoy.' : 'What do I earn if I buy at this price? Uses today’s published price.'}
      </p>
      {available.length === 0 ? (
        <p className="text-sm text-slate-500">{es ? 'Publica primero el precio de hoy de al menos un producto.' : 'Publish today’s price for at least one product first.'}</p>
      ) : (
        <form onSubmit={handleCalc} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Field label={es ? 'Producto' : 'Product'}>
              <select value={selected} onChange={(e) => setCode(e.target.value as Code)} className="form-input text-base">
                {available.map((p) => <option key={p.producto} value={p.producto}>{es ? p.nombre_es : p.nombre_en}</option>)}
              </select>
            </Field>
            <Field label={es ? 'Precio S/kg' : 'Price S/kg'}>
              <input inputMode="decimal" required value={price} onChange={(e) => setPrice(e.target.value)} className="form-input text-base" />
            </Field>
            <Field label={es ? 'Kilos (opc.)' : 'Kilos (opt.)'}>
              <input inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} className="form-input text-base" />
            </Field>
          </div>
          <button type="submit" className="btn-primary w-full sm:w-auto justify-center text-sm py-3 cursor-pointer">{es ? 'Calcular' : 'Calculate'}</button>
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
          {result?.margen && (
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 text-sm space-y-2">
              <MarginBadge m={result.margen} locale={locale} />
              {result.margen.total_s != null && (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div><p className="text-[11px] text-slate-500 uppercase font-bold">{es ? 'Ganancia proyectada' : 'Projected profit'}</p><p className="font-extrabold text-slate-900">{soles(result.margen.total_s)}</p></div>
                  <div><p className="text-[11px] text-slate-500 uppercase font-bold">{es ? 'Capital que se usa' : 'Capital used'}</p><p className="font-extrabold text-slate-900">{soles(result.margen.capital_s)}</p></div>
                </div>
              )}
              {result.sobre_maximo && (
                <p className="text-xs text-red-700 font-semibold">{es ? `Está por encima del máximo de hoy (${soles(result.compra_max_skg)}).` : `Above today's max (${soles(result.compra_max_skg)}).`}</p>
              )}
            </div>
          )}
        </form>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Página
 * ------------------------------------------------------------------------- */
export default function PreciosPage() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, user, isLoading } = useAuth();
  const isAdmin = user?.role === 'admin';
  const allowed = isAdmin || user?.role === 'colaborador';

  const [fecha, setFecha] = useState('');
  const [adminItems, setAdminItems] = useState<AdminProduct[]>([]);
  const [teamItems, setTeamItems] = useState<TeamProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isLoading && (!token || !allowed)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, allowed, router, locale]);

  const load = useCallback(async () => {
    if (!token || !allowed) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/precios/hoy`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return;
      const data = await res.json();
      setFecha(data.fecha);
      if (isAdmin) setAdminItems(data.productos);
      else setTeamItems(data.productos);
    } finally {
      setLoaded(true);
    }
  }, [token, allowed, isAdmin]);

  useEffect(() => {
    const sync = async () => { await load(); };
    sync();
  }, [load]);

  if (isLoading || !token || !allowed) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500 italic">…</div>;
  }

  const fechaLabel = fecha
    ? new Date(`${fecha}T12:00:00Z`).toLocaleDateString(es ? 'es-PE' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Lima' })
    : '';

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href={`/${locale}/portal`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm font-semibold no-underline">
          <FiArrowLeft /> {es ? 'Volver al portal' : 'Back to portal'}
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">{es ? 'Precio del día' : 'Today’s price'}</h1>
          <p className="text-sm text-slate-500 capitalize">{fechaLabel}</p>
        </div>

        {!loaded && <p className="text-sm text-slate-500 italic">{es ? 'Cargando...' : 'Loading...'}</p>}

        {/* Colaborador: solo el máximo de compra publicado hoy */}
        {!isAdmin && loaded && (
          <div className="space-y-3">
            {teamItems.map((p) => (
              <article key={p.producto} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-md flex justify-between items-center gap-4">
                <div>
                  <p className="font-bold text-slate-900">{es ? p.nombre_es : p.nombre_en}</p>
                  <p className="text-xs text-slate-500">
                    {p.publicado ? `${es ? 'Actualizado' : 'Updated'} ${formatLima(p.actualizado_at, locale)}` : (es ? 'Aún no publicado hoy. No uses el precio de ayer.' : 'Not published today yet. Do not use yesterday’s price.')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase font-bold text-slate-400">{es ? 'Máx. compra' : 'Max buy'}</p>
                  <p className={`text-2xl font-extrabold ${p.publicado ? 'text-emerald-800' : 'text-slate-300'}`}>{p.publicado ? soles(p.compra_max_skg) : '—'}</p>
                  <p className="text-[11px] text-slate-400">/kg</p>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Admin: formularios + calculadora */}
        {isAdmin && loaded && (
          <>
            <p className="text-xs text-slate-500">
              {es
                ? 'Cada mañana confirma la bolsa y el tipo de cambio de hoy, ingresa el precio en zona y publica. El equipo solo verá el precio publicado.'
                : 'Every morning confirm today’s futures and FX, enter the local price and publish. The team only sees the published price.'}
            </p>
            {adminItems.map((p) => (
              <ProductForm key={p.producto} p={p} token={token} locale={locale} onSaved={load} />
            ))}
            <PurchaseCalculator products={adminItems} token={token} locale={locale} />
          </>
        )}
      </div>
    </div>
  );
}
