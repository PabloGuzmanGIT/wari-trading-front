'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, apiErrorMessage, formatLima, usePortalLocale, type PortalLocale } from '../../portal-shared';
import { toNum } from '../quote-types';

type Code = 'cafe_tostado' | 'pasta_cacao' | 'chocolate';
type Values = Record<string, number | string | Record<string, number>>;
interface ParamBlock {
  valores: Values;
  por_defecto: Values;
  personalizado: boolean;
  actualizado_por: string | null;
  actualizado_at: string | null;
}

/** Etiqueta y unidad de cada parámetro (los que no estén aquí no se muestran). */
const LABELS: Record<string, { es: string; en: string; unit: string }> = {
  rendimiento_pilado: { es: 'Rendimiento pergamino → oro', en: 'Yield parchment → green', unit: '0–1' },
  rendimiento_tostado: { es: 'Rendimiento de tueste (1 − merma)', en: 'Roast yield (1 − loss)', unit: '0–1' },
  rendimiento_descascarillado: { es: 'Rendimiento tostado + descascarillado', en: 'Yield roast + winnow', unit: '0–1' },
  rendimiento_refinado: { es: 'Rendimiento refinado', en: 'Refining yield', unit: '0–1' },
  costo_pilado_kg_mp: { es: 'Pilado', en: 'Hulling', unit: 'S/ por kg pergamino' },
  costo_tostado_kg: { es: 'Tostado', en: 'Roasting', unit: 'S/ por kg tostado' },
  costo_molienda_kg: { es: 'Molienda (si es molido)', en: 'Grinding (if ground)', unit: 'S/ por kg' },
  costo_tostado_descascarillado_kg_mp: { es: 'Tostado y descascarillado', en: 'Roast & winnow', unit: 'S/ por kg cacao' },
  costo_molienda_refinado_kg: { es: 'Molienda y refinado', en: 'Milling & refining', unit: 'S/ por kg pasta' },
  costo_moldeado_kg: { es: 'Moldeado de tabletas', en: 'Tablet molding', unit: 'S/ por kg' },
  costo_azucar_kg: { es: 'Azúcar', en: 'Sugar', unit: 'S/ por kg' },
  costo_refinado_conchado_kg: { es: 'Refinado y conchado', en: 'Refining & conching', unit: 'S/ por kg' },
  costo_templado_moldeado_kg: { es: 'Templado y moldeado', en: 'Tempering & molding', unit: 'S/ por kg' },
  porcentaje_cacao: { es: '% cacao por defecto', en: 'Default cocoa %', unit: '%' },
  empaque_unidad: { es: 'Empaque', en: 'Packaging', unit: 'S/ por unidad' },
  etiqueta_unidad: { es: 'Etiqueta', en: 'Label', unit: 'S/ por unidad' },
  peso_unidad_g: { es: 'Peso por unidad por defecto', en: 'Default unit weight', unit: 'g' },
  margen_pct: { es: 'Margen por defecto', en: 'Default margin', unit: '% sobre precio' },
  minimo_maquila_kg: { es: 'Mínimo de maquila', en: 'Toll-processing minimum', unit: 'kg' },
};

function ProductParams({ code, block, token, locale, onSaved }: { code: Code; block: ParamBlock; token: string; locale: PortalLocale; onSaved: () => void }) {
  const es = locale === 'es';
  const keys = Object.keys(block.valores).filter((k) => LABELS[k]);
  const [form, setForm] = useState<Record<string, string>>(() =>
    Object.fromEntries(keys.map((k) => [k, String(block.valores[k])])),
  );
  const bags = block.valores.empaque_por_peso_g as Record<string, number> | undefined;
  const [bagForm, setBagForm] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(bags ?? {}).map(([g, v]) => [g, String(v)])),
  );
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const payload: Record<string, unknown> = {};
    for (const k of keys) {
      const v = toNum(form[k]);
      if (v == null) { setMsg({ kind: 'error', text: `${LABELS[k][locale]}: ${es ? 'valor inválido' : 'invalid value'}` }); return; }
      payload[k] = v;
    }
    if (bags) payload.empaque_por_peso_g = Object.fromEntries(Object.entries(bagForm).map(([g, v]) => [g, toNum(v) ?? 0]));
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cotizador/parametros/${code}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) { setMsg({ kind: 'error', text: await apiErrorMessage(res, locale) }); return; }
      setMsg({ kind: 'ok', text: es ? 'Guardado. Las cotizaciones nuevas usan estos valores.' : 'Saved. New quotes use these values.' });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-md space-y-4">
      <header>
        <h2 className="font-bold text-slate-900 text-lg">{String(block.valores[es ? 'nombre_es' : 'nombre_en'])}</h2>
        <p className={`text-xs font-semibold ${block.personalizado ? 'text-emerald-700' : 'text-amber-700'}`}>
          {block.personalizado
            ? `${es ? 'Ajustado por' : 'Adjusted by'} ${block.actualizado_por} · ${formatLima(block.actualizado_at, locale)}`
            : es ? 'Valores iniciales de referencia: reemplázalos con tus costos reales.' : 'Initial reference values: replace them with your real costs.'}
        </p>
      </header>
      <div className="grid grid-cols-2 gap-3">
        {keys.map((k) => (
          <Field key={k} label={LABELS[k][locale]} hint={LABELS[k].unit}>
            <input inputMode="decimal" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="form-input text-base" />
          </Field>
        ))}
      </div>
      {bags && (
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{es ? 'Bolsa con válvula (S/ por unidad)' : 'Valve bag (S/ per unit)'}</p>
          <div className="grid grid-cols-3 gap-3">
            {Object.keys(bagForm).sort((a, b) => Number(a) - Number(b)).map((g) => (
              <Field key={g} label={`${g} g`}>
                <input inputMode="decimal" value={bagForm[g]} onChange={(e) => setBagForm({ ...bagForm, [g]: e.target.value })} className="form-input text-base" />
              </Field>
            ))}
          </div>
        </div>
      )}
      <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto justify-center text-sm py-3 cursor-pointer disabled:opacity-50">
        {saving ? '…' : es ? 'Guardar' : 'Save'}
      </button>
      {msg && <p className={`text-sm font-semibold ${msg.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>{msg.text}</p>}
    </form>
  );
}

export default function CostParamsPage() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, isAdmin, isLoading } = useAuth();
  const [data, setData] = useState<Record<Code, ParamBlock> | null>(null);

  useEffect(() => {
    if (!isLoading && (!token || !isAdmin)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, isAdmin, router, locale]);

  const load = useCallback(async () => {
    if (!token || !isAdmin) return;
    const res = await fetch(`${API_BASE_URL}/api/cotizador/parametros`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setData(await res.json());
  }, [token, isAdmin]);

  useEffect(() => {
    const sync = async () => { await load(); };
    sync();
  }, [load]);

  if (isLoading || !token || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500 italic">…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href={`/${locale}/portal/cotizaciones`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm font-semibold no-underline">
          <FiArrowLeft /> {es ? 'Cotizaciones' : 'Quotes'}
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">{es ? 'Costos y recetas' : 'Costs & recipes'}</h1>
          <p className="text-sm text-slate-500">
            {es ? 'Valores por defecto del cotizador. En cada cotización igual puedes cambiar cualquier línea.' : 'Quote defaults. You can still change any line on each quote.'}
          </p>
        </div>
        {!data && <p className="text-sm text-slate-500 italic">{es ? 'Cargando...' : 'Loading...'}</p>}
        {data && (Object.keys(data) as Code[]).map((code) => (
          <ProductParams key={code} code={code} block={data[code]} token={token} locale={locale} onSaved={load} />
        ))}
      </div>
    </div>
  );
}
