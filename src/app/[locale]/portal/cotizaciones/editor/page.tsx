'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiAlertTriangle, FiDownload, FiPlus, FiRefreshCw, FiSend, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, PortalLoading, PortalShell, apiErrorMessage, formatLima, usePortalLocale, type PortalLocale } from '../../portal-shared';
import {
  ESTADO_LABEL, money, soles, toNum,
  type CatalogProduct, type Estado, type ItemResult, type Line, type Modalidad, type ProductCode,
} from '../quote-types';

/* ---------------------------------------------------------------------------
 * Estado de un ítem en el editor
 * ------------------------------------------------------------------------- */
interface ItemState {
  uid: string;
  producto: ProductCode;
  modalidad: Modalidad;
  por: 'kg' | 'unidades';
  kg: string;
  unidades: string;
  peso: string;
  molido: boolean;
  pct: string;
  precioMp: string;
  descripcion: string;
  notas: string;
  result: ItemResult | null;
  lineas: Line[];
  margen: string;
  precioManual: string;
  dirty: boolean;
  calculating: boolean;
  error: string;
}

let uidSeq = 0;
const uid = () => `i${Date.now().toString(36)}${(uidSeq++).toString(36)}`;
const s = (v: number | null | undefined) => (v == null ? '' : String(v));

function newItem(producto: ProductCode = 'cafe_tostado'): ItemState {
  return {
    uid: uid(), producto, modalidad: 'producto_final', por: 'kg', kg: '', unidades: '', peso: '', molido: false,
    pct: '', precioMp: '', descripcion: '', notas: '', result: null, lineas: [], margen: '', precioManual: '',
    dirty: true, calculating: false, error: '',
  };
}

function fromResult(r: ItemResult): ItemState {
  return {
    ...newItem(r.producto),
    modalidad: r.modalidad,
    por: r.unidades && r.producto !== 'otro' ? 'unidades' : 'kg',
    kg: s(r.kg || null),
    unidades: s(r.unidades),
    peso: s(r.peso_unidad_g),
    molido: !!r.molido,
    pct: s(r.porcentaje_cacao),
    precioMp: s(r.precio_mp_skg),
    descripcion: r.descripcion,
    result: r,
    lineas: (r.lineas ?? []).map((l) => ({ ...l })),
    margen: s(r.margen_pct),
    precioManual: s(r.precio_manual),
    dirty: false,
  };
}

/** Totales del ítem con lo editado (admin) o con el resultado del servidor (colaborador). */
function itemTotals(it: ItemState, isAdmin: boolean) {
  if (!isAdmin) return { costo: null as number | null, precio: it.result?.precio_total ?? null, margen: null as number | null };
  const costo = it.lineas.reduce((acc, l) => acc + (l.cantidad || 0) * (l.costo_unitario || 0), 0);
  const manual = toNum(it.precioManual);
  if (manual && manual > 0) return { costo, precio: manual, margen: manual ? (1 - costo / manual) * 100 : 0 };
  const m = Math.min(Math.max(toNum(it.margen) ?? 0, 0), 95);
  return { costo, precio: costo / (1 - m / 100), margen: m };
}

/* ---------------------------------------------------------------------------
 * Editor de un ítem
 * ------------------------------------------------------------------------- */
function ItemEditor({
  it, index, catalog, isAdmin, readOnly, locale, onChange, onCalc, onRemove,
}: {
  it: ItemState;
  index: number;
  catalog: CatalogProduct[];
  isAdmin: boolean;
  readOnly: boolean;
  locale: PortalLocale;
  onChange: (patch: Partial<ItemState>, recalcNeeded?: boolean) => void;
  onCalc: () => void;
  onRemove: () => void;
}) {
  const es = locale === 'es';
  const cat = catalog.find((c) => c.producto === it.producto);
  const t = itemTotals(it, isAdmin);
  const unitsNum = it.result?.unidades || toNum(it.unidades);
  const kgNum = it.result?.kg || toNum(it.kg);

  const setLine = (i: number, patch: Partial<Line>) =>
    onChange({ lineas: it.lineas.map((l, j) => (j === i ? { ...l, ...patch } : l)) });

  return (
    <article className="p-card p-5 space-y-4">
      <header className="flex justify-between items-center gap-2">
        <h3 className="font-bold text-wari-navy">{es ? 'Ítem' : 'Item'} {index + 1}</h3>
        {!readOnly && (
          <button type="button" onClick={onRemove} className="text-slate-400 hover:text-red-600 p-2 cursor-pointer" aria-label={es ? 'Quitar ítem' : 'Remove item'}>
            <FiTrash2 />
          </button>
        )}
      </header>

      {it.notas && <p className="text-xs text-slate-500 italic">{es ? 'Nota del pedido' : 'Request note'}: {it.notas}</p>}

      <fieldset disabled={readOnly} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label={es ? 'Producto' : 'Product'}>
            <select
              value={it.producto}
              onChange={(e) => onChange({ producto: e.target.value as ProductCode, result: null, lineas: [], margen: '', precioManual: '' }, true)}
              className="form-input text-base"
            >
              {catalog.map((c) => <option key={c.producto} value={c.producto}>{es ? c.nombre_es : c.nombre_en}</option>)}
              {isAdmin && <option value="otro">{es ? 'Otro (línea por línea)' : 'Other (line by line)'}</option>}
            </select>
          </Field>
          <Field label={es ? 'Modalidad' : 'Mode'}>
            <select value={it.modalidad} onChange={(e) => onChange({ modalidad: e.target.value as Modalidad }, true)} className="form-input text-base">
              <option value="producto_final">{es ? 'Producto final' : 'Finished product'}</option>
              <option value="maquila">{es ? 'Maquila (cliente pone el grano)' : 'Toll processing (client grain)'}</option>
            </select>
          </Field>
        </div>

        {it.producto !== 'otro' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Field label={es ? 'Cantidad por' : 'Quantity by'}>
              <select value={it.por} onChange={(e) => onChange({ por: e.target.value as 'kg' | 'unidades' }, true)} className="form-input text-base">
                <option value="kg">kg</option>
                <option value="unidades">{es ? 'unidades' : 'units'}</option>
              </select>
            </Field>
            {it.por === 'kg' ? (
              <Field label="kg">
                <input inputMode="decimal" value={it.kg} onChange={(e) => onChange({ kg: e.target.value }, true)} className="form-input text-base" />
              </Field>
            ) : (
              <Field label={es ? 'Unidades' : 'Units'}>
                <input inputMode="numeric" value={it.unidades} onChange={(e) => onChange({ unidades: e.target.value }, true)} className="form-input text-base" />
              </Field>
            )}
            <Field label={es ? 'Peso por unidad (g)' : 'Unit weight (g)'}>
              {cat?.pesos_disponibles_g ? (
                <select value={it.peso || String(cat.peso_unidad_g)} onChange={(e) => onChange({ peso: e.target.value }, true)} className="form-input text-base">
                  {cat.pesos_disponibles_g.map((g) => <option key={g} value={g}>{g} g</option>)}
                </select>
              ) : (
                <input inputMode="decimal" value={it.peso} placeholder={s(cat?.peso_unidad_g)} onChange={(e) => onChange({ peso: e.target.value }, true)} className="form-input text-base" />
              )}
            </Field>
            {it.producto === 'cafe_tostado' && (
              <Field label={es ? 'Presentación' : 'Grind'}>
                <select value={it.molido ? '1' : '0'} onChange={(e) => onChange({ molido: e.target.value === '1' }, true)} className="form-input text-base">
                  <option value="0">{es ? 'En grano' : 'Whole bean'}</option>
                  <option value="1">{es ? 'Molido' : 'Ground'}</option>
                </select>
              </Field>
            )}
            {it.producto === 'chocolate' && (
              <Field label={es ? '% cacao' : '% cocoa'}>
                <input inputMode="decimal" value={it.pct} placeholder={s(cat?.porcentaje_cacao)} onChange={(e) => onChange({ pct: e.target.value }, true)} className="form-input text-base" />
              </Field>
            )}
          </div>
        )}

        {isAdmin && it.producto !== 'otro' && it.modalidad === 'producto_final' && (
          <Field
            label={`${es ? 'Precio materia prima S/kg' : 'Raw material S/kg'} (${cat?.materia_prima_nombre ?? ''})`}
            hint={es ? (cat?.precio_mp_hoy ? 'Vacío = precio del día publicado hoy.' : 'Hoy no hay precio publicado: ingrésalo o publícalo en Precio del día.') : (cat?.precio_mp_hoy ? "Empty = today's published price." : 'No price published today: enter it or publish it.')}
          >
            <input inputMode="decimal" value={it.precioMp} onChange={(e) => onChange({ precioMp: e.target.value }, true)} className="form-input text-base" />
          </Field>
        )}

        <Field label={es ? 'Descripción en la cotización' : 'Description on the quote'}>
          <input value={it.descripcion} onChange={(e) => onChange({ descripcion: e.target.value })} className="form-input text-base" placeholder={es ? 'Se genera sola al calcular' : 'Generated on calculate'} />
        </Field>
      </fieldset>

      {!readOnly && it.producto !== 'otro' && (
        <button type="button" onClick={onCalc} disabled={it.calculating} className={`w-full sm:w-auto justify-center text-sm py-3 cursor-pointer disabled:opacity-50 ${it.dirty ? 'p-btn-primary' : 'p-btn-secondary'}`}>
          <FiRefreshCw /> {it.calculating ? '…' : it.result ? (es ? 'Recalcular' : 'Recalculate') : (es ? 'Calcular' : 'Calculate')}
        </button>
      )}
      {it.dirty && it.result && !readOnly && (
        <p className="text-xs text-amber-700 font-semibold">{es ? 'Cambiaste datos: recalcula para actualizar la ficha de costos.' : 'Inputs changed: recalculate to refresh the cost sheet.'}</p>
      )}
      {it.error && <p className="text-sm font-semibold text-red-600">{it.error}</p>}
      {it.result?.avisos?.map((a) => (
        <p key={a} className="text-xs text-amber-700 font-semibold flex items-start gap-1.5"><FiAlertTriangle className="shrink-0 mt-0.5" /> {a}</p>
      ))}

      {/* Ficha de costos editable (solo admin) */}
      {isAdmin && (it.result || it.producto === 'otro') && (
        <div className="rounded-2xl bg-[#f7f9fb] border border-slate-200 p-3 sm:p-4 space-y-3">
          <div className="flex justify-between items-baseline">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{es ? 'Ficha de costos' : 'Cost sheet'}</p>
            {it.result?.kg_materia_prima != null && it.producto !== 'otro' && (
              <p className="text-[11px] text-slate-500">{es ? 'Materia prima' : 'Raw material'}: {it.result.kg_materia_prima} kg</p>
            )}
          </div>
          {it.lineas.map((l, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto] gap-2 bg-white rounded-xl border border-slate-200 p-2.5">
              <input
                value={l.concepto}
                onChange={(e) => setLine(i, { concepto: e.target.value })}
                disabled={readOnly}
                className="form-input text-sm py-1.5 col-span-2"
                aria-label={es ? 'Concepto' : 'Concept'}
              />
              <div className="grid grid-cols-3 gap-2 items-center">
                <input inputMode="decimal" value={l.cantidad} disabled={readOnly} onChange={(e) => setLine(i, { cantidad: toNum(e.target.value) ?? 0 })} className="form-input text-sm py-1.5" aria-label={es ? 'Cantidad' : 'Quantity'} />
                <input value={l.unidad} disabled={readOnly} onChange={(e) => setLine(i, { unidad: e.target.value })} className="form-input text-sm py-1.5" aria-label={es ? 'Unidad' : 'Unit'} />
                <input inputMode="decimal" value={l.costo_unitario} disabled={readOnly} onChange={(e) => setLine(i, { costo_unitario: toNum(e.target.value) ?? 0 })} className="form-input text-sm py-1.5" aria-label={es ? 'Costo unitario S/' : 'Unit cost S/'} />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-slate-800 whitespace-nowrap">{soles((l.cantidad || 0) * (l.costo_unitario || 0))}</span>
                {!readOnly && (
                  <button type="button" onClick={() => onChange({ lineas: it.lineas.filter((_, j) => j !== i) })} className="text-slate-300 hover:text-red-600 p-1.5 cursor-pointer" aria-label={es ? 'Quitar línea' : 'Remove line'}>
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
          <p className="text-[11px] text-slate-400">{es ? 'Cantidad · unidad · costo unitario S/' : 'Quantity · unit · unit cost S/'}</p>
          {!readOnly && (
            <button
              type="button"
              onClick={() => onChange({ lineas: [...it.lineas, { key: 'manual', concepto: es ? 'Otro costo' : 'Other cost', cantidad: 1, unidad: 'u', costo_unitario: 0 }] })}
              className="text-xs font-bold text-wari-deep inline-flex items-center gap-1 cursor-pointer"
            >
              <FiPlus /> {es ? 'Agregar costo (flete, muestras, certificados…)' : 'Add cost (freight, samples, certificates…)'}
            </button>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
            <Field label={es ? 'Margen % (sobre precio)' : 'Margin % (on price)'}>
              <input inputMode="decimal" value={it.precioManual ? s(Math.round((t.margen ?? 0) * 100) / 100) : it.margen} disabled={readOnly || !!it.precioManual} onChange={(e) => onChange({ margen: e.target.value })} className="form-input text-base" />
            </Field>
            <Field label={es ? 'Precio final S/ (opcional)' : 'Final price S/ (optional)'} hint={es ? 'Si lo llenas, manda sobre el margen.' : 'If set, overrides the margin.'}>
              <input inputMode="decimal" value={it.precioManual} disabled={readOnly} onChange={(e) => onChange({ precioManual: e.target.value })} className="form-input text-base" />
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div><p className="text-[11px] uppercase font-bold text-slate-400">{es ? 'Costo' : 'Cost'}</p><p className="font-bold">{soles(t.costo)}</p></div>
            <div><p className="text-[11px] uppercase font-bold text-slate-400">{es ? 'Utilidad' : 'Profit'}</p><p className={`font-bold ${(t.precio ?? 0) - (t.costo ?? 0) < 0 ? 'text-red-600' : 'text-wari-deep'}`}>{soles((t.precio ?? 0) - (t.costo ?? 0))}</p></div>
            <div><p className="text-[11px] uppercase font-bold text-slate-400">{es ? 'Precio' : 'Price'}</p><p className="font-extrabold text-wari-navy">{soles(t.precio)}</p></div>
          </div>
        </div>
      )}

      {/* Precio para el colaborador / resumen */}
      {(it.result || (isAdmin && it.producto === 'otro')) && (
        <div className="flex flex-wrap justify-between items-baseline gap-2 pt-1">
          <p className="text-xs text-slate-500">
            {kgNum ? `${kgNum} kg` : ''}{unitsNum ? ` · ${unitsNum} ${es ? 'u' : 'units'}` : ''}
            {t.precio && unitsNum ? ` · ${soles(t.precio / unitsNum)}/${es ? 'u' : 'unit'}` : ''}
            {t.precio && kgNum ? ` · ${soles(t.precio / kgNum)}/kg` : ''}
          </p>
          <p className="text-lg font-extrabold text-wari-deep">{soles(t.precio)}</p>
        </div>
      )}
    </article>
  );
}

/* ---------------------------------------------------------------------------
 * Documento: descargar PDF y enviar por correo (usa la versión guardada)
 * ------------------------------------------------------------------------- */
function QuoteDocument({
  quoteId, numero, token, locale, defaultEmail, defaultLang, enviado, onSent,
}: {
  quoteId: string;
  numero: string;
  token: string;
  locale: PortalLocale;
  defaultEmail: string;
  defaultLang: 'es' | 'en';
  enviado: { at: string | null; a: string | null };
  onSent: (r: { estado: Estado; enviado_at: string; para: string[] }) => void;
}) {
  const es = locale === 'es';
  const [lang, setLang] = useState<'es' | 'en'>(defaultLang);
  const [open, setOpen] = useState(false);
  const [para, setPara] = useState(defaultEmail);
  const [cc, setCc] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [busy, setBusy] = useState<'pdf' | 'send' | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const emails = (v: string) => v.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);

  const download = async () => {
    setMsg(null);
    setBusy('pdf');
    try {
      const res = await fetch(`${API_BASE_URL}/api/cotizaciones/${quoteId}/pdf?idioma=${lang}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { setMsg({ kind: 'error', text: await apiErrorMessage(res, locale) }); return; }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `${numero}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setMsg({ kind: 'error', text: es ? 'Sin conexión.' : 'No connection.' });
    } finally {
      setBusy(null);
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!window.confirm(es ? `¿Enviar ${numero} a ${para}?` : `Send ${numero} to ${para}?`)) return;
    setBusy('send');
    try {
      const res = await fetch(`${API_BASE_URL}/api/cotizaciones/${quoteId}/enviar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ para: emails(para), cc: emails(cc), mensaje, idioma: lang }),
      });
      if (!res.ok) { setMsg({ kind: 'error', text: await apiErrorMessage(res, locale) }); return; }
      const r = await res.json();
      onSent(r);
      setOpen(false);
      setMsg({ kind: 'ok', text: es ? `Enviada a ${r.para.join(', ')} (copia a ${r.cc.join(', ')}).` : `Sent to ${r.para.join(', ')} (cc ${r.cc.join(', ')}).` });
    } catch {
      setMsg({ kind: 'error', text: es ? 'Sin conexión.' : 'No connection.' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="p-card p-5 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-bold text-wari-navy">{es ? 'Documento' : 'Document'}</h2>
          <p className="text-xs text-slate-500">
            {es ? 'El PDF usa la última versión guardada. Guarda antes si cambiaste algo.' : 'The PDF uses the last saved version. Save first if you changed anything.'}
          </p>
          {enviado.at && (
            <p className="text-xs text-wari-deep font-semibold mt-1">
              {es ? 'Último envío' : 'Last sent'}: {formatLima(enviado.at, locale)} · {enviado.a}
            </p>
          )}
        </div>
        <Field label={es ? 'Idioma del PDF' : 'PDF language'}>
          <select value={lang} onChange={(e) => setLang(e.target.value as 'es' | 'en')} className="form-input text-sm py-2 w-auto">
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={download} disabled={busy !== null} className="p-btn-secondary text-sm">
          <FiDownload /> {busy === 'pdf' ? '…' : es ? 'Descargar PDF' : 'Download PDF'}
        </button>
        <button type="button" onClick={() => setOpen((v) => !v)} className="p-btn-primary text-sm">
          <FiSend /> {es ? 'Enviar por correo' : 'Send by email'}
        </button>
      </div>
      {open && (
        <form onSubmit={send} className="space-y-3 border-t border-slate-200 pt-4">
          <Field label={es ? 'Para' : 'To'} hint={es ? 'Varios correos separados por coma.' : 'Several emails separated by commas.'}>
            <input required value={para} onChange={(e) => setPara(e.target.value)} className="form-input text-base" placeholder="cliente@empresa.com" />
          </Field>
          <Field label={es ? 'Copia adicional (opcional)' : 'Extra CC (optional)'} hint={es ? 'Siempre va copia al administrador y a ti.' : 'The administrator and you are always copied.'}>
            <input value={cc} onChange={(e) => setCc(e.target.value)} className="form-input text-base" />
          </Field>
          <Field label={es ? 'Mensaje (opcional)' : 'Message (optional)'}>
            <textarea rows={4} value={mensaje} onChange={(e) => setMensaje(e.target.value)} className="form-input text-sm w-full" placeholder={es ? 'Si lo dejas vacío se usa un saludo estándar.' : 'Leave empty for a standard greeting.'} />
          </Field>
          <button type="submit" disabled={busy !== null} className="p-btn-primary text-sm w-full sm:w-auto">
            {busy === 'send' ? (es ? 'Enviando…' : 'Sending…') : (es ? 'Enviar cotización' : 'Send quote')}
          </button>
        </form>
      )}
      {msg && <p className={`text-sm font-semibold ${msg.kind === 'ok' ? 'text-wari-deep' : 'text-red-600'}`}>{msg.text}</p>}
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Editor de la cotización
 * ------------------------------------------------------------------------- */
function QuoteEditor() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const params = useSearchParams();
  const quoteId = params?.get('id') ?? null;
  const { token, user, isLoading } = useAuth();
  const isAdmin = user?.role === 'admin';
  const allowed = isAdmin || user?.role === 'colaborador';

  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [fxToday, setFxToday] = useState<number | null>(null);
  const [numero, setNumero] = useState('');
  const [estado, setEstado] = useState<Estado>('borrador');
  const [enviado, setEnviado] = useState<{ at: string | null; a: string | null }>({ at: null, a: null });
  const [cliente, setCliente] = useState({ nombre: '', empresa: '', email: '', pais: '', doc: '' });
  const [moneda, setMoneda] = useState<'PEN' | 'USD'>('PEN');
  const [tc, setTc] = useState('');
  const [validez, setValidez] = useState('15');
  const [condiciones, setCondiciones] = useState('');
  const [notas, setNotas] = useState('');
  const [items, setItems] = useState<ItemState[]>([newItem()]);
  const [textoOrigen, setTextoOrigen] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const readOnly = !!quoteId && !isAdmin;

  useEffect(() => {
    if (!isLoading && (!token || !allowed)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, allowed, router, locale]);

  const authFetch = useCallback(
    (path: string, init?: RequestInit) =>
      fetch(`${API_BASE_URL}${path}`, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } }),
    [token],
  );

  // Carga inicial: catálogo + cotización existente (si hay ?id=).
  useEffect(() => {
    if (!token || !allowed) return;
    let cancelled = false;
    (async () => {
      const res = await authFetch('/api/cotizador/catalogo');
      if (!res.ok || cancelled) return;
      const cat = await res.json();
      setCatalog(cat.productos);
      setFxToday(cat.tipo_cambio_hoy);

      if (quoteId) {
        const qr = await authFetch(`/api/cotizaciones/${quoteId}`);
        if (cancelled) return;
        if (!qr.ok) { setMsg({ kind: 'error', text: await apiErrorMessage(qr, locale) }); setReady(true); return; }
        const q = await qr.json();
        setNumero(q.numero);
        setEstado(q.estado);
        setEnviado({ at: q.enviado_at ?? null, a: q.enviado_a ?? null });
        setCliente({ nombre: q.cliente_nombre ?? '', empresa: q.cliente_empresa ?? '', email: q.cliente_email ?? '', pais: q.cliente_pais ?? '', doc: q.cliente_doc ?? '' });
        setMoneda(q.moneda);
        setTc(s(q.tipo_cambio));
        setValidez(String(q.validez_dias));
        setCondiciones(q.condiciones ?? '');
        setNotas(q.notas_internas ?? '');
        setTextoOrigen(q.texto_origen ?? '');
        setItems((q.items as ItemResult[]).map(fromResult));
      } else {
        setTc(s(cat.tipo_cambio_hoy));
      }
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [token, allowed, quoteId, authFetch, locale]);

  const patchItem = (u: string, patch: Partial<ItemState>, recalcNeeded = false) =>
    setItems((prev) => prev.map((it) => (it.uid === u ? { ...it, ...patch, ...(recalcNeeded ? { dirty: true } : {}) } : it)));

  const itemPayload = useCallback((it: ItemState, withCosts: boolean) => {
    const base: Record<string, unknown> = {
      producto: it.producto,
      descripcion: it.descripcion,
      modalidad: it.modalidad,
      kg: it.por === 'kg' || it.producto === 'otro' ? toNum(it.kg) : null,
      unidades: it.por === 'unidades' && it.producto !== 'otro' ? toNum(it.unidades) : null,
      peso_unidad_g: toNum(it.peso),
      molido: it.molido,
      porcentaje_cacao: toNum(it.pct),
    };
    if (isAdmin) {
      base.precio_mp_skg = toNum(it.precioMp);
      if (withCosts) {
        base.lineas = it.lineas.map(({ key, concepto, detalle, cantidad, unidad, costo_unitario }) => ({ key, concepto, detalle, cantidad, unidad, costo_unitario }));
        base.margen_pct = toNum(it.margen);
        base.precio_manual = toNum(it.precioManual);
      }
    }
    return base;
  }, [isAdmin]);

  const calcItem = useCallback(async (it: ItemState) => {
    patchItem(it.uid, { calculating: true, error: '' });
    try {
      const res = await authFetch('/api/cotizador/calcular', { method: 'POST', body: JSON.stringify(itemPayload(it, false)) });
      if (!res.ok) {
        patchItem(it.uid, { calculating: false, error: await apiErrorMessage(res, locale) });
        return;
      }
      const r: ItemResult = await res.json();
      patchItem(it.uid, {
        calculating: false, dirty: false, result: r,
        lineas: (r.lineas ?? []).map((l) => ({ ...l })),
        margen: s(r.margen_pct), precioManual: '',
        descripcion: it.descripcion || r.descripcion,
      });
    } catch {
      patchItem(it.uid, { calculating: false, error: es ? 'Sin conexión.' : 'No connection.' });
    }
  }, [authFetch, itemPayload, locale, es]);

  const totals = useMemo(() => {
    const pen = items.reduce((acc, it) => acc + (itemTotals(it, isAdmin).precio ?? 0), 0);
    const costo = isAdmin ? items.reduce((acc, it) => acc + (itemTotals(it, true).costo ?? 0), 0) : null;
    const fx = toNum(tc);
    return { pen, costo, usd: fx ? pen / fx : null };
  }, [items, isAdmin, tc]);

  const handleSave = async () => {
    setMsg(null);
    if (items.some((it) => it.producto !== 'otro' && (!it.result || it.dirty))) {
      setMsg({ kind: 'error', text: es ? 'Calcula (o recalcula) todos los ítems antes de guardar.' : 'Calculate (or recalculate) every item before saving.' });
      return;
    }
    setSaving(true);
    try {
      const body = {
        cliente_nombre: cliente.nombre, cliente_empresa: cliente.empresa || null, cliente_email: cliente.email || null,
        cliente_pais: cliente.pais || null, cliente_doc: cliente.doc || null,
        moneda, tipo_cambio: toNum(tc), validez_dias: toNum(validez) ?? 15,
        condiciones: condiciones || null, notas_internas: isAdmin ? notas || null : null,
        estado, origen: textoOrigen.trim() ? 'correo' : 'manual', texto_origen: textoOrigen.trim() || null,
        items: items.map((it) => itemPayload(it, true)),
      };
      const res = await authFetch(quoteId ? `/api/cotizaciones/${quoteId}` : '/api/cotizaciones', {
        method: quoteId ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setMsg({ kind: 'error', text: await apiErrorMessage(res, locale) });
        return;
      }
      const q = await res.json();
      setMsg({ kind: 'ok', text: es ? `Cotización ${q.numero} guardada.` : `Quote ${q.numero} saved.` });
      setNumero(q.numero);
      setItems((q.items as ItemResult[]).map(fromResult));
      if (!quoteId) router.replace(`/${locale}/portal/cotizaciones/editor?id=${q.id}`);
    } catch {
      setMsg({ kind: 'error', text: es ? 'Sin conexión.' : 'No connection.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!quoteId || !window.confirm(es ? `¿Eliminar la cotización ${numero}? No se puede deshacer.` : `Delete quote ${numero}? This cannot be undone.`)) return;
    const res = await authFetch(`/api/cotizaciones/${quoteId}`, { method: 'DELETE' });
    if (res.ok) router.replace(`/${locale}/portal/cotizaciones`);
    else setMsg({ kind: 'error', text: await apiErrorMessage(res, locale) });
  };

  if (isLoading || !token || !allowed || !ready) {
    return <PortalLoading />;
  }

  return (
    <PortalShell
      eyebrow={es ? 'Cotización' : 'Quote'}
      title={numero || (es ? 'Nueva cotización' : 'New quote')}
      back={{ href: `/${locale}/portal/cotizaciones`, label: es ? 'Cotizaciones' : 'Quotes' }}
      actions={
        isAdmin ? (
          <select value={estado} onChange={(e) => setEstado(e.target.value as Estado)} className="form-input text-sm py-2 w-auto" aria-label={es ? 'Estado' : 'Status'}>
            {(Object.keys(ESTADO_LABEL) as Estado[]).map((k) => <option key={k} value={k}>{ESTADO_LABEL[k][locale]}</option>)}
          </select>
        ) : (
          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ESTADO_LABEL[estado].cls}`}>{ESTADO_LABEL[estado][locale]}</span>
        )
      }
    >
        {readOnly && <p className="text-xs text-slate-500">{es ? 'Solo el administrador puede modificar una cotización guardada.' : 'Only the administrator can change a saved quote.'}</p>}

        {/* Pedido del cliente pegado como referencia (manual) */}
        {(!readOnly || textoOrigen) && (
          <details open={!quoteId || undefined} className="p-card p-4 text-sm">
            <summary className="font-bold text-slate-700 cursor-pointer">
              {es ? 'Pedido del cliente (pega aquí el correo o mensaje)' : 'Client request (paste the email or message here)'}
            </summary>
            <textarea
              rows={6}
              value={textoOrigen}
              disabled={readOnly}
              onChange={(e) => setTextoOrigen(e.target.value)}
              className="form-input text-sm w-full mt-3"
              placeholder={es ? 'Solo de referencia: tenlo a la vista mientras llenas la cotización. No sale en el documento.' : 'Reference only: keep it in view while you fill the quote. Not shown on the document.'}
            />
          </details>
        )}

        {/* Cliente y condiciones */}
        <section className="p-card p-5">
          <fieldset disabled={readOnly} className="grid sm:grid-cols-2 gap-3">
            <Field label={es ? 'Contacto' : 'Contact'}><input required value={cliente.nombre} onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })} className="form-input text-base" /></Field>
            <Field label={es ? 'Empresa' : 'Company'}><input value={cliente.empresa} onChange={(e) => setCliente({ ...cliente, empresa: e.target.value })} className="form-input text-base" /></Field>
            <Field label={es ? 'Correo' : 'Email'}><input type="email" value={cliente.email} onChange={(e) => setCliente({ ...cliente, email: e.target.value })} className="form-input text-base" /></Field>
            <Field label={es ? 'País' : 'Country'}><input value={cliente.pais} onChange={(e) => setCliente({ ...cliente, pais: e.target.value })} className="form-input text-base" /></Field>
            <Field label={es ? 'RUC / Tax ID' : 'Tax ID'}><input value={cliente.doc} onChange={(e) => setCliente({ ...cliente, doc: e.target.value })} className="form-input text-base" /></Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label={es ? 'Moneda' : 'Currency'}>
                <select value={moneda} onChange={(e) => setMoneda(e.target.value as 'PEN' | 'USD')} className="form-input text-base">
                  <option value="PEN">S/</option><option value="USD">US$</option>
                </select>
              </Field>
              <Field label="TC"><input inputMode="decimal" value={tc} placeholder={s(fxToday)} onChange={(e) => setTc(e.target.value)} className="form-input text-base" /></Field>
              <Field label={es ? 'Validez (días)' : 'Valid (days)'}><input inputMode="numeric" value={validez} onChange={(e) => setValidez(e.target.value)} className="form-input text-base" /></Field>
            </div>
            <div className="sm:col-span-2">
              <Field label={es ? 'Condiciones (plazo de entrega, pago, lugar de entrega)' : 'Terms (lead time, payment, delivery)'}>
                <textarea rows={3} value={condiciones} onChange={(e) => setCondiciones(e.target.value)} className="form-input text-sm w-full" placeholder={es ? 'Ej.: Entrega en 10 días hábiles en Ayacucho. 50 % adelanto, saldo contra entrega.' : 'E.g. Delivery in 10 business days. 50% upfront, balance on delivery.'} />
              </Field>
            </div>
            {isAdmin && (
              <div className="sm:col-span-2">
                <Field label={es ? 'Notas internas (no salen en la cotización)' : 'Internal notes (not on the quote)'}>
                  <textarea rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} className="form-input text-sm w-full" />
                </Field>
              </div>
            )}
          </fieldset>
        </section>

        {/* Ítems */}
        {items.map((it, i) => (
          <ItemEditor
            key={it.uid}
            it={it}
            index={i}
            catalog={catalog}
            isAdmin={isAdmin}
            readOnly={readOnly}
            locale={locale}
            onChange={(patch, recalc) => patchItem(it.uid, patch, recalc)}
            onCalc={() => calcItem(it)}
            onRemove={() => setItems((prev) => (prev.length > 1 ? prev.filter((x) => x.uid !== it.uid) : prev))}
          />
        ))}
        {!readOnly && (
          <button type="button" onClick={() => setItems((prev) => [...prev, newItem()])} className="w-full p-4 rounded-3xl border-2 border-dashed border-slate-300 text-slate-600 text-sm font-bold inline-flex justify-center items-center gap-1.5 cursor-pointer">
            <FiPlus /> {es ? 'Agregar producto' : 'Add product'}
          </button>
        )}

        {quoteId && numero && token && (
          <QuoteDocument
            key={quoteId}
            quoteId={quoteId}
            numero={numero}
            token={token}
            locale={locale}
            defaultEmail={cliente.email}
            defaultLang={moneda === 'USD' ? 'en' : 'es'}
            enviado={enviado}
            onSent={(r) => { setEstado(r.estado); setEnviado({ at: r.enviado_at, a: r.para.join(', ') }); }}
          />
        )}

        {/* Total */}
        <section className="bg-wari-navy text-white p-5 rounded-3xl space-y-1 sticky bottom-4 shadow-xl">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-slate-300">{es ? 'Total' : 'Total'}</span>
            <span className="text-2xl font-extrabold">{moneda === 'USD' ? money(totals.usd, 'USD') : soles(totals.pen)}</span>
          </div>
          {moneda === 'USD' && <p className="text-xs text-slate-400 text-right">{soles(totals.pen)} · TC {tc || '—'}</p>}
          {isAdmin && totals.costo != null && (
            <p className="text-xs text-slate-400 text-right">
              {es ? 'Costo' : 'Cost'} {soles(totals.costo)} · {es ? 'utilidad' : 'profit'} {soles(totals.pen - totals.costo)}
              {totals.pen ? ` (${(((totals.pen - totals.costo) / totals.pen) * 100).toFixed(1)} %)` : ''}
            </p>
          )}
          {!readOnly && (
            <div className="flex gap-2 pt-3">
              <button type="button" onClick={handleSave} disabled={saving} className="flex-1 p-btn-primary text-sm cursor-pointer disabled:opacity-50">
                {saving ? '…' : quoteId ? (es ? 'Guardar cambios' : 'Save changes') : (es ? 'Guardar cotización' : 'Save quote')}
              </button>
              {isAdmin && quoteId && (
                <button type="button" onClick={handleDelete} className="px-4 text-red-300 hover:text-red-200 cursor-pointer" aria-label={es ? 'Eliminar' : 'Delete'}><FiTrash2 /></button>
              )}
            </div>
          )}
          {msg && <p className={`text-sm font-semibold pt-1 ${msg.kind === 'ok' ? 'text-wari-lime' : 'text-red-300'}`}>{msg.text}</p>}
        </section>

    </PortalShell>
  );
}

export default function QuoteEditorPage() {
  return (
    <Suspense fallback={<PortalLoading />}>
      <QuoteEditor />
    </Suspense>
  );
}
