'use client';

/**
 * Productos (solo admin): CMS del catálogo público.
 * - Tienda (retail): presentaciones con precio S/ → /tienda, pedido por WhatsApp.
 * - Corporativo: sin precio, MOQ + cotización → /products.
 * Backend: app/catalog.py. Las imágenes van por URL hasta conectar Cloudinary.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiArrowDown, FiArrowUp, FiEdit2, FiExternalLink, FiEye, FiEyeOff, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, PortalLoading, PortalShell, apiErrorMessage, formatLima, usePortalLocale, type PortalLocale } from '../portal-shared';

/* ---------------------------------------------------------------------------
 * Tipos
 * ------------------------------------------------------------------------- */
type Linea = 'retail' | 'corporativo';
type Estado = 'borrador' | 'publicado' | 'archivado';
type Lang = 'es' | 'en' | 'ja';
interface Oferta { t: string; d: string; moq?: string | null; propio?: boolean | null }
interface ProductText {
  nombre: string; eyebrow: string; resumen: string; descripcion: string;
  notas: string[]; ofertas: Oferta[]; specs: [string, string][];
}
interface Imagen { url: string; public_id?: string | null; alt: Record<string, string> }
interface Presentacion {
  etiqueta: string; peso_g: number | null; molienda: 'grano' | 'molido' | 'na';
  precio_pen: number | null; sku: string | null; disponible: boolean;
}
interface Producto {
  id: number; slug: string; linea: Linea; categoria: string; estado: Estado;
  destacado: boolean; orden: number; origen: string | null; moq_kg: number | null; propio: boolean;
  cotizador_codigo: string | null;
  contenido: { es: ProductText; en: ProductText; ja?: ProductText };
  imagenes: Imagen[]; presentaciones: Presentacion[];
  updated_at: string | null; actualizado_por: string | null;
}

type Api = <T>(path: string, init?: RequestInit) => Promise<{ ok: true; data: T } | { ok: false; error: string }>;
type Msg = { kind: 'ok' | 'error'; text: string } | null;

/* ---------------------------------------------------------------------------
 * Etiquetas y utilidades
 * ------------------------------------------------------------------------- */
const LBL = {
  categoria: {
    cafe: ['Café', 'Coffee'], cacao: ['Cacao', 'Cocoa'], chocolate: ['Chocolate', 'Chocolate'],
    derivado: ['Derivado', 'Derivative'], maquila: ['Maquila', 'Toll processing'], private_label: ['Marca propia', 'Private label'],
  },
  estado: { borrador: ['Borrador (oculto)', 'Draft (hidden)'], publicado: ['Publicado', 'Published'], archivado: ['Archivado', 'Archived'] },
  molienda: { grano: ['En grano', 'Whole bean'], molido: ['Molido', 'Ground'], na: ['—', '—'] },
  cotizador: { '': ['Sin vínculo', 'Not linked'], cafe_tostado: ['Café tostado', 'Roasted coffee'], pasta_cacao: ['Pasta de cacao', 'Cocoa paste'], chocolate: ['Chocolate', 'Chocolate'] },
} as const;
type LblGroup = keyof typeof LBL;
const lbl = (g: LblGroup, k: string, locale: PortalLocale) => {
  const pair = (LBL[g] as Record<string, readonly [string, string]>)[k];
  return pair ? pair[locale === 'es' ? 0 : 1] : k;
};
const opts = (g: LblGroup, locale: PortalLocale) =>
  Object.keys(LBL[g]).map((k) => <option key={k} value={k}>{lbl(g, k, locale)}</option>);

const soles = (v: number) => `S/ ${v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const numOrNull = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) ? v : null; };

const EMPTY_TEXT: ProductText = { nombre: '', eyebrow: '', resumen: '', descripcion: '', notas: [], ofertas: [], specs: [] };
const normText = (t?: Partial<ProductText>): ProductText => ({
  ...EMPTY_TEXT, ...(t ?? {}),
  notas: t?.notas ?? [], ofertas: t?.ofertas ?? [], specs: (t?.specs ?? []) as [string, string][],
});

const newProduct = (linea: Linea): Producto => ({
  id: 0, slug: '', linea, categoria: 'cafe', estado: 'borrador', destacado: false, orden: 999,
  origen: 'VRAEM — Ayacucho', moq_kg: null, propio: true, cotizador_codigo: null,
  contenido: { es: { ...EMPTY_TEXT }, en: { ...EMPTY_TEXT } },
  imagenes: [],
  presentaciones: linea === 'retail'
    ? [{ etiqueta: '250 g', peso_g: 250, molienda: 'grano', precio_pen: null, sku: null, disponible: true }]
    : [],
  updated_at: null, actualizado_por: null,
});

const publicHref = (p: Producto, locale: PortalLocale) =>
  `/${locale}/${p.linea === 'retail' ? 'tienda' : 'products'}/${p.slug}`;

function MsgLine({ m }: { m: Msg }) {
  if (!m) return null;
  return <p className={`text-sm font-semibold ${m.kind === 'ok' ? 'text-wari-deep' : 'text-red-600'}`}>{m.text}</p>;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="border-b border-slate-100 pb-2 text-sm font-bold uppercase tracking-wider text-wari-navy">{children}</h3>;
}

/** Mueve el elemento i a i+dir dentro de una copia del arreglo. */
function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/* ---------------------------------------------------------------------------
 * Editor
 * ------------------------------------------------------------------------- */
function ProductEditor({ api, locale, product, onDone }: { api: Api; locale: PortalLocale; product: Producto; onDone: (msg?: string) => void }) {
  const es = locale === 'es';
  const [p, setP] = useState<Producto>(() => ({
    ...product,
    contenido: {
      es: normText(product.contenido.es),
      en: normText(product.contenido.en),
      ...(product.contenido.ja ? { ja: normText(product.contenido.ja) } : {}),
    },
  }));
  const [lang, setLang] = useState<Lang>('es');
  const [moq, setMoq] = useState(product.moq_kg == null ? '' : String(product.moq_kg));
  const [prices, setPrices] = useState<string[]>(product.presentaciones.map((x) => (x.precio_pen == null ? '' : String(x.precio_pen))));
  const [msg, setMsg] = useState<Msg>(null);
  const [saving, setSaving] = useState(false);
  const retail = p.linea === 'retail';

  const tx: ProductText = p.contenido[lang] ?? normText();
  const setTx = <K extends keyof ProductText>(k: K, v: ProductText[K]) =>
    setP((x) => ({ ...x, contenido: { ...x.contenido, [lang]: { ...(x.contenido[lang] ?? normText()), [k]: v } } }));

  const setPres = (i: number, patch: Partial<Presentacion>) =>
    setP((x) => ({ ...x, presentaciones: x.presentaciones.map((pr, k) => (k === i ? { ...pr, ...patch } : pr)) }));
  const addPres = () => {
    setP((x) => ({ ...x, presentaciones: [...x.presentaciones, { etiqueta: '', peso_g: null, molienda: 'na', precio_pen: null, sku: null, disponible: true }] }));
    setPrices((a) => [...a, '']);
  };
  const delPres = (i: number) => {
    setP((x) => ({ ...x, presentaciones: x.presentaciones.filter((_, k) => k !== i) }));
    setPrices((a) => a.filter((_, k) => k !== i));
  };
  const movePres = (i: number, dir: -1 | 1) => {
    setP((x) => ({ ...x, presentaciones: move(x.presentaciones, i, dir) }));
    setPrices((a) => move(a, i, dir));
  };

  const setImg = (i: number, patch: Partial<Imagen>) =>
    setP((x) => ({ ...x, imagenes: x.imagenes.map((im, k) => (k === i ? { ...im, ...patch } : im)) }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!p.contenido.en.nombre.trim()) {
      setMsg({ kind: 'error', text: es ? 'Falta el nombre en inglés (pestaña EN).' : 'English name is missing (EN tab).' });
      setLang('en');
      return;
    }
    if (p.contenido.ja && !p.contenido.ja.nombre.trim()) {
      setMsg({ kind: 'error', text: es ? 'Falta el nombre en japonés (o quita la versión JA).' : 'Japanese name is missing (or remove the JA version).' });
      setLang('ja');
      return;
    }
    const clean = (t: ProductText): ProductText => ({
      ...t,
      notas: t.notas.map((s) => s.trim()).filter(Boolean),
      ofertas: t.ofertas.filter((o) => o.t.trim()).map((o) => ({ ...o, moq: o.moq?.trim() || null })),
      specs: t.specs.filter(([a, b]) => a.trim() || b.trim()),
    });
    const body = {
      slug: p.slug, linea: p.linea, categoria: p.categoria, estado: p.estado, destacado: p.destacado,
      orden: p.orden, origen: p.origen || null, moq_kg: retail ? null : numOrNull(moq), propio: p.propio,
      cotizador_codigo: p.cotizador_codigo || null,
      contenido: { es: clean(p.contenido.es), en: clean(p.contenido.en), ...(p.contenido.ja ? { ja: clean(p.contenido.ja) } : {}) },
      imagenes: p.imagenes.filter((im) => im.url.trim()).map((im) => ({ ...im, url: im.url.trim() })),
      presentaciones: p.presentaciones.map((pr, i) => ({ ...pr, precio_pen: retail ? numOrNull(prices[i] ?? '') : null })),
    };
    setSaving(true);
    const r = await api<Producto>(p.id ? `/api/admin/productos/${p.id}` : '/api/admin/productos', { method: p.id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    setSaving(false);
    if (r.ok) onDone(es ? 'Producto guardado.' : 'Product saved.');
    else setMsg({ kind: 'error', text: r.error });
  };

  const langs: Lang[] = p.contenido.ja ? ['es', 'en', 'ja'] : ['es', 'en'];

  return (
    <form onSubmit={save} className="p-card space-y-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-wari-navy">
          {p.id ? (p.contenido.es.nombre || p.slug) : (es ? 'Nuevo producto' : 'New product')}
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 align-middle text-[11px] font-bold uppercase text-slate-500">
            {retail ? (es ? 'Tienda' : 'Shop') : (es ? 'Corporativo' : 'Corporate')}
          </span>
        </h2>
        {p.id > 0 && p.estado === 'publicado' && (
          <a href={publicHref(p, locale)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-wari-deep no-underline">
            {es ? 'Ver en sitio' : 'View on site'} <FiExternalLink />
          </a>
        )}
      </div>

      {/* 1. General */}
      <div className="space-y-3">
        <SectionTitle>{es ? 'General' : 'General'}</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Slug (URL)" hint={`/${retail ? 'tienda' : 'products'}/${p.slug || '…'}`}>
            <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={p.slug} onChange={(e) => setP({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="form-input text-sm" />
          </Field>
          <Field label={es ? 'Estado' : 'Status'}>
            <select value={p.estado} onChange={(e) => setP({ ...p, estado: e.target.value as Estado })} className="form-input text-sm">{opts('estado', locale)}</select>
          </Field>
          <Field label={es ? 'Categoría' : 'Category'}>
            <select value={p.categoria} onChange={(e) => setP({ ...p, categoria: e.target.value })} className="form-input text-sm">{opts('categoria', locale)}</select>
          </Field>
          <Field label={es ? 'Origen' : 'Origin'}>
            <input value={p.origen ?? ''} onChange={(e) => setP({ ...p, origen: e.target.value })} className="form-input text-sm" />
          </Field>
          {!retail && (
            <Field label={es ? 'Pedido mínimo (kg)' : 'Minimum order (kg)'} hint={es ? 'Vacío = "A cotizar"' : 'Empty = "On quote"'}>
              <input inputMode="decimal" value={moq} onChange={(e) => setMoq(e.target.value)} className="form-input text-sm" />
            </Field>
          )}
          {!retail && (
            <Field label={es ? 'Cotizador' : 'Quote tool'} hint={es ? 'Preselecciona el producto al cotizar' : 'Preselects the product when quoting'}>
              <select value={p.cotizador_codigo ?? ''} onChange={(e) => setP({ ...p, cotizador_codigo: e.target.value || null })} className="form-input text-sm">{opts('cotizador', locale)}</select>
            </Field>
          )}
          <div className="flex flex-col justify-end gap-2 pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600">
              <input type="checkbox" checked={p.destacado} onChange={(e) => setP({ ...p, destacado: e.target.checked })} className="h-4 w-4 accent-[#559e32]" />
              {es ? 'Destacado en la portada' : 'Featured on home page'}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600">
              <input type="checkbox" checked={p.propio} onChange={(e) => setP({ ...p, propio: e.target.checked })} className="h-4 w-4 accent-[#559e32]" />
              {es ? 'Planta propia (no aliada)' : 'Own plant (not partner)'}
            </label>
          </div>
        </div>
      </div>

      {/* 2. Textos */}
      <div className="space-y-3">
        <SectionTitle>{es ? 'Textos' : 'Copy'}</SectionTitle>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
            {langs.map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${lang === l ? 'bg-wari-navy text-white' : 'text-wari-navy'}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          {p.contenido.ja ? (
            <button type="button" onClick={() => { setP((x) => { const c = { ...x.contenido }; delete c.ja; return { ...x, contenido: c }; }); setLang('es'); }} className="cursor-pointer text-xs font-semibold text-red-600">
              {es ? 'Quitar versión JA' : 'Remove JA version'}
            </button>
          ) : (
            <button type="button" onClick={() => { setP((x) => ({ ...x, contenido: { ...x.contenido, ja: normText() } })); setLang('ja'); }} className="cursor-pointer text-xs font-semibold text-wari-deep">
              <FiPlus className="inline" /> {es ? 'Añadir japonés (si no, se muestra en inglés)' : 'Add Japanese (otherwise English is shown)'}
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={es ? 'Nombre' : 'Name'}>
            <input required={lang === 'es'} value={tx.nombre} onChange={(e) => setTx('nombre', e.target.value)} className="form-input text-sm" />
          </Field>
          <Field label={es ? 'Antetítulo' : 'Eyebrow'} hint={es ? 'Texto corto sobre el título, ej. "Café"' : 'Short label above the title, e.g. "Coffee"'}>
            <input value={tx.eyebrow} onChange={(e) => setTx('eyebrow', e.target.value)} className="form-input text-sm" />
          </Field>
        </div>
        <Field label={es ? 'Resumen (tarjeta)' : 'Summary (card)'}>
          <textarea rows={2} value={tx.resumen} onChange={(e) => setTx('resumen', e.target.value)} className="form-input text-sm" />
        </Field>
        <Field label={es ? 'Descripción (ficha)' : 'Description (detail page)'}>
          <textarea rows={4} value={tx.descripcion} onChange={(e) => setTx('descripcion', e.target.value)} className="form-input text-sm" />
        </Field>
        {retail && (
          <Field label={es ? 'Notas de cata (1 por línea)' : 'Tasting notes (1 per line)'} hint={es ? 'Ej.: Chocolate, Panela, Cítrico' : 'E.g.: Chocolate, Panela, Citrus'}>
            <textarea rows={3} value={tx.notas.join('\n')} onChange={(e) => setTx('notas', e.target.value.split('\n'))} className="form-input text-sm" />
          </Field>
        )}

        {/* Ofertas / variantes */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {retail ? (es ? 'Puntos destacados' : 'Highlights') : (es ? 'Ofertas / variantes' : 'Offers / variants')}
          </p>
          {tx.ofertas.map((o, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_2fr_auto]">
              <input placeholder={es ? 'Título' : 'Title'} value={o.t} onChange={(e) => setTx('ofertas', tx.ofertas.map((x, k) => (k === i ? { ...x, t: e.target.value } : x)))} className="form-input text-sm" />
              <input placeholder={es ? 'Descripción' : 'Description'} value={o.d} onChange={(e) => setTx('ofertas', tx.ofertas.map((x, k) => (k === i ? { ...x, d: e.target.value } : x)))} className="form-input text-sm" />
              <button type="button" aria-label={es ? 'Quitar' : 'Remove'} onClick={() => setTx('ofertas', tx.ofertas.filter((_, k) => k !== i))} className="cursor-pointer self-center p-2 text-red-600"><FiTrash2 /></button>
              {!retail && (
                <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                  <input placeholder={es ? 'Mínimo, ej. "Desde 25 kg"' : 'Minimum, e.g. "From 25 kg"'} value={o.moq ?? ''} onChange={(e) => setTx('ofertas', tx.ofertas.map((x, k) => (k === i ? { ...x, moq: e.target.value } : x)))} className="form-input max-w-xs text-sm" />
                  <select value={o.propio == null ? '' : o.propio ? 'si' : 'no'} onChange={(e) => setTx('ofertas', tx.ofertas.map((x, k) => (k === i ? { ...x, propio: e.target.value === '' ? null : e.target.value === 'si' } : x)))} className="form-input max-w-[12rem] text-sm">
                    <option value="">{es ? 'Sin etiqueta' : 'No badge'}</option>
                    <option value="si">{es ? 'Planta propia' : 'Own plant'}</option>
                    <option value="no">{es ? 'Planta aliada' : 'Partner plant'}</option>
                  </select>
                </div>
              )}
            </div>
          ))}
          <button type="button" onClick={() => setTx('ofertas', [...tx.ofertas, { t: '', d: '' }])} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiPlus /> {es ? 'Añadir' : 'Add'}</button>
        </div>

        {/* Ficha técnica */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{es ? 'Ficha técnica' : 'Spec sheet'}</p>
          {tx.specs.map(([a, b], i) => (
            <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
              <input placeholder={es ? 'Parámetro' : 'Parameter'} value={a} onChange={(e) => setTx('specs', tx.specs.map((r, k) => (k === i ? [e.target.value, r[1]] : r)))} className="form-input text-sm" />
              <input placeholder={es ? 'Valor' : 'Value'} value={b} onChange={(e) => setTx('specs', tx.specs.map((r, k) => (k === i ? [r[0], e.target.value] : r)))} className="form-input text-sm" />
              <button type="button" aria-label={es ? 'Quitar' : 'Remove'} onClick={() => setTx('specs', tx.specs.filter((_, k) => k !== i))} className="cursor-pointer p-2 text-red-600"><FiTrash2 /></button>
            </div>
          ))}
          <button type="button" onClick={() => setTx('specs', [...tx.specs, ['', '']])} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiPlus /> {es ? 'Añadir fila' : 'Add row'}</button>
        </div>
      </div>

      {/* 3. Presentaciones */}
      <div className="space-y-3">
        <SectionTitle>{es ? 'Presentaciones' : 'Pack sizes'}</SectionTitle>
        {!retail && (
          <p className="text-xs text-slate-500">
            {es ? 'Opcional (ej. "Saco 69 kg"). En corporativo nunca se muestra precio: se cotiza según el día y el volumen.' : 'Optional (e.g. "69 kg bag"). Corporate products never show a price: quoted by day and volume.'}
          </p>
        )}
        {p.presentaciones.map((pr, i) => (
          <div key={i} className={`grid gap-2 rounded-xl border border-slate-200 p-3 ${retail ? 'sm:grid-cols-[1fr_6rem_9rem_7rem_7rem_auto]' : 'sm:grid-cols-[1fr_6rem_9rem_7rem_auto]'}`}>
            <input required placeholder={es ? 'Etiqueta, ej. 250 g' : 'Label, e.g. 250 g'} value={pr.etiqueta} onChange={(e) => setPres(i, { etiqueta: e.target.value })} className="form-input text-sm" />
            <input inputMode="numeric" placeholder={es ? 'Gramos' : 'Grams'} value={pr.peso_g ?? ''} onChange={(e) => setPres(i, { peso_g: parseInt(e.target.value, 10) || null })} className="form-input text-sm" />
            <select value={pr.molienda} onChange={(e) => setPres(i, { molienda: e.target.value as Presentacion['molienda'] })} className="form-input text-sm">{opts('molienda', locale)}</select>
            {retail && (
              <input inputMode="decimal" placeholder="S/" value={prices[i] ?? ''} onChange={(e) => setPrices((a) => a.map((v, k) => (k === i ? e.target.value : v)))} className="form-input text-sm" />
            )}
            <input placeholder="SKU" value={pr.sku ?? ''} onChange={(e) => setPres(i, { sku: e.target.value || null })} className="form-input text-sm" />
            <div className="flex items-center gap-1">
              <label className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-600" title={es ? 'Disponible' : 'Available'}>
                <input type="checkbox" checked={pr.disponible} onChange={(e) => setPres(i, { disponible: e.target.checked })} className="h-4 w-4 accent-[#559e32]" />
                {es ? 'Disp.' : 'Avail.'}
              </label>
              <button type="button" aria-label="↑" onClick={() => movePres(i, -1)} className="cursor-pointer p-1.5 text-slate-500"><FiArrowUp /></button>
              <button type="button" aria-label="↓" onClick={() => movePres(i, 1)} className="cursor-pointer p-1.5 text-slate-500"><FiArrowDown /></button>
              <button type="button" aria-label={es ? 'Quitar' : 'Remove'} onClick={() => delPres(i)} className="cursor-pointer p-1.5 text-red-600"><FiTrash2 /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={addPres} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiPlus /> {es ? 'Añadir presentación' : 'Add pack size'}</button>
      </div>

      {/* 4. Imágenes */}
      <div className="space-y-3">
        <SectionTitle>{es ? 'Imágenes' : 'Images'}</SectionTitle>
        <p className="text-xs text-slate-500">
          {es ? 'Por ahora pega la URL (https://… o /images/…). La primera es la portada. La subida directa llega con Cloudinary.' : 'For now paste the URL (https://… or /images/…). The first one is the cover. Direct upload comes with Cloudinary.'}
        </p>
        {p.imagenes.map((im, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[4rem_2fr_1fr_1fr_auto]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {im.url ? <img src={im.url} alt="" className="h-16 w-16 rounded-lg bg-slate-100 object-cover" /> : <div className="h-16 w-16 rounded-lg bg-slate-100" />}
            <input placeholder="URL" value={im.url} onChange={(e) => setImg(i, { url: e.target.value })} className="form-input self-center text-sm" />
            <input placeholder="Alt ES" value={im.alt.es ?? ''} onChange={(e) => setImg(i, { alt: { ...im.alt, es: e.target.value } })} className="form-input self-center text-sm" />
            <input placeholder="Alt EN" value={im.alt.en ?? ''} onChange={(e) => setImg(i, { alt: { ...im.alt, en: e.target.value } })} className="form-input self-center text-sm" />
            <div className="flex items-center gap-1">
              <button type="button" aria-label="↑" onClick={() => setP((x) => ({ ...x, imagenes: move(x.imagenes, i, -1) }))} className="cursor-pointer p-1.5 text-slate-500"><FiArrowUp /></button>
              <button type="button" aria-label="↓" onClick={() => setP((x) => ({ ...x, imagenes: move(x.imagenes, i, 1) }))} className="cursor-pointer p-1.5 text-slate-500"><FiArrowDown /></button>
              <button type="button" aria-label={es ? 'Quitar' : 'Remove'} onClick={() => setP((x) => ({ ...x, imagenes: x.imagenes.filter((_, k) => k !== i) }))} className="cursor-pointer p-1.5 text-red-600"><FiTrash2 /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setP((x) => ({ ...x, imagenes: [...x.imagenes, { url: '', alt: {} }] }))} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiPlus /> {es ? 'Añadir imagen' : 'Add image'}</button>
      </div>

      {p.actualizado_por && (
        <p className="text-xs text-slate-400">{es ? 'Ajustado por' : 'Updated by'} {p.actualizado_por} · {formatLima(p.updated_at, locale)}</p>
      )}
      <MsgLine m={msg} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="p-btn-primary cursor-pointer text-sm disabled:opacity-60">{saving ? '…' : es ? 'Guardar' : 'Save'}</button>
        <button type="button" onClick={() => onDone()} className="p-btn-secondary cursor-pointer text-sm"><FiX /> {es ? 'Cancelar' : 'Cancel'}</button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------------------
 * Lista
 * ------------------------------------------------------------------------- */
const ESTADO_BADGE: Record<Estado, string> = {
  publicado: 'bg-[#f1f7ec] text-wari-deep',
  borrador: 'bg-amber-50 text-amber-700',
  archivado: 'bg-slate-100 text-slate-500',
};

function ProductList({ api, locale, items, linea, onEdit, onChanged }: {
  api: Api; locale: PortalLocale; items: Producto[]; linea: Linea;
  onEdit: (p: Producto) => void; onChanged: (msg?: Msg) => void;
}) {
  const es = locale === 'es';
  const [filtro, setFiltro] = useState<Estado | 'activos'>('activos');
  const visibles = items.filter((p) => (filtro === 'activos' ? p.estado !== 'archivado' : p.estado === filtro));

  const reorder = async (i: number, dir: -1 | 1) => {
    // Se reordena la lista completa de la línea (activos), no solo lo filtrado.
    const activos = items.filter((p) => p.estado !== 'archivado');
    const idx = activos.findIndex((p) => p.id === visibles[i].id);
    const next = move(activos, idx, dir);
    if (next === activos) return;
    const r = await api('/api/admin/productos-orden', { method: 'PUT', body: JSON.stringify({ ids: next.map((p) => p.id) }) });
    onChanged(r.ok ? null : { kind: 'error', text: r.error });
  };

  const setEstado = async (p: Producto, estado: Estado) => {
    const r = await api(`/api/admin/productos/${p.id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado }) });
    onChanged(r.ok
      ? { kind: 'ok', text: estado === 'publicado' ? (es ? 'Publicado.' : 'Published.') : (es ? 'Oculto del sitio.' : 'Hidden from site.') }
      : { kind: 'error', text: r.error });
  };

  const archive = async (p: Producto) => {
    if (!confirm(es ? `¿Archivar "${p.contenido.es.nombre}"? Deja de verse en el sitio.` : `Archive "${p.contenido.en.nombre}"? It will disappear from the site.`)) return;
    const r = await api(`/api/admin/productos/${p.id}`, { method: 'DELETE' });
    onChanged(r.ok ? { kind: 'ok', text: es ? 'Archivado.' : 'Archived.' } : { kind: 'error', text: r.error });
  };

  const chips: [Estado | 'activos', string][] = [
    ['activos', es ? 'Activos' : 'Active'],
    ['publicado', es ? 'Publicados' : 'Published'],
    ['borrador', es ? 'Borradores' : 'Drafts'],
    ['archivado', es ? 'Archivados' : 'Archived'],
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {chips.map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFiltro(k)} className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold ${filtro === k ? 'border-wari-navy bg-wari-navy text-white' : 'border-slate-200 bg-white text-wari-navy'}`}>
              {label} ({k === 'activos' ? items.filter((p) => p.estado !== 'archivado').length : items.filter((p) => p.estado === k).length})
            </button>
          ))}
        </div>
        <button type="button" onClick={() => onEdit(newProduct(linea))} className="p-btn-primary cursor-pointer text-sm">
          <FiPlus /> {es ? 'Nuevo producto' : 'New product'}
        </button>
      </div>

      {!visibles.length && <p className="p-card p-5 text-sm italic text-slate-500">{es ? 'No hay productos con este filtro.' : 'No products match this filter.'}</p>}

      <section className="space-y-3">
        {visibles.map((p, i) => {
          const precios = p.presentaciones.filter((x) => x.disponible && x.precio_pen).map((x) => x.precio_pen as number);
          const cover = p.imagenes[0]?.url;
          return (
            <article key={p.id} className="p-card flex flex-wrap items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {cover ? <img src={cover} alt="" className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-xl bg-slate-100" />}
              <div className="min-w-0 flex-1">
                <p className="font-bold text-wari-navy">
                  {p.contenido[locale]?.nombre || p.contenido.es.nombre}{p.destacado ? ' ★' : ''}
                  <span className={`ml-2 rounded-full px-2 py-0.5 align-middle text-[11px] font-bold ${ESTADO_BADGE[p.estado]}`}>{lbl('estado', p.estado, locale)}</span>
                </p>
                <p className="text-xs text-slate-500">
                  {lbl('categoria', p.categoria, locale)} · /{linea === 'retail' ? 'tienda' : 'products'}/{p.slug}
                  {linea === 'retail'
                    ? ` · ${p.presentaciones.length} ${es ? 'presentaciones' : 'pack sizes'}${precios.length ? ` · ${es ? 'desde' : 'from'} ${soles(Math.min(...precios))}` : ` · ${es ? 'sin precio' : 'no price'}`}`
                    : p.moq_kg ? ` · MOQ ${p.moq_kg.toLocaleString('es-PE')} kg` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {p.estado !== 'archivado' && (
                  <>
                    <button type="button" aria-label={es ? 'Subir' : 'Move up'} onClick={() => reorder(i, -1)} className="cursor-pointer p-2 text-slate-500 hover:text-wari-navy"><FiArrowUp /></button>
                    <button type="button" aria-label={es ? 'Bajar' : 'Move down'} onClick={() => reorder(i, 1)} className="cursor-pointer p-2 text-slate-500 hover:text-wari-navy"><FiArrowDown /></button>
                  </>
                )}
                {p.estado === 'publicado' ? (
                  <button type="button" onClick={() => setEstado(p, 'borrador')} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiEyeOff /> {es ? 'Ocultar' : 'Hide'}</button>
                ) : (
                  <button type="button" onClick={() => setEstado(p, 'publicado')} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiEye /> {es ? 'Publicar' : 'Publish'}</button>
                )}
                <button type="button" onClick={() => onEdit(p)} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiEdit2 /> {es ? 'Editar' : 'Edit'}</button>
                {p.estado !== 'archivado' && (
                  <button type="button" aria-label={es ? 'Archivar' : 'Archive'} onClick={() => archive(p)} className="cursor-pointer p-2 text-red-600"><FiTrash2 /></button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Página
 * ------------------------------------------------------------------------- */
export default function ProductosAdminPage() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, isAdmin, isLoading } = useAuth();
  const [linea, setLinea] = useState<Linea>('retail');
  const [items, setItems] = useState<Producto[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState<Producto | null>(null);
  const [msg, setMsg] = useState<Msg>(null);

  useEffect(() => {
    if (!isLoading && (!token || !isAdmin)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, isAdmin, router, locale]);

  const api: Api = useCallback(async (path, init) => {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init?.headers ?? {}) },
    });
    if (!res.ok) return { ok: false, error: await apiErrorMessage(res, locale) };
    return { ok: true, data: await res.json() };
  }, [token, locale]);

  const load = useCallback(async () => {
    if (!token || !isAdmin) return;
    const r = await api<Producto[]>('/api/admin/productos');
    if (r.ok) setItems(r.data);
    else setMsg({ kind: 'error', text: r.error });
    setLoaded(true);
  }, [api, token, isAdmin]);

  useEffect(() => { const run = async () => { await load(); }; run(); }, [load]);

  const delLinea = useMemo(() => items.filter((p) => p.linea === linea), [items, linea]);

  if (isLoading || !token || !isAdmin) return <PortalLoading />;

  return (
    <PortalShell
      width="lg"
      eyebrow={es ? 'Catálogo' : 'Catalogue'}
      title={es ? 'Productos' : 'Products'}
      subtitle={es
        ? 'Tienda: presentaciones con precio y pedido por WhatsApp. Corporativo: sin precio, con pedido mínimo y cotización. Los cambios se ven en el sitio en unos minutos.'
        : 'Shop: pack sizes with price and WhatsApp ordering. Corporate: no price, minimum order and quote. Changes show on the site within a few minutes.'}
      back={{ href: `/${locale}/portal`, label: es ? 'Volver al portal' : 'Back to portal' }}
      actions={
        <a href={`/${locale}/${linea === 'retail' ? 'tienda' : 'products'}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 no-underline hover:text-white">
          {es ? 'Ver página pública' : 'View public page'} <FiExternalLink />
        </a>
      }
    >
      {!editing && (
        <div className="flex gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
          {([['retail', es ? 'Tienda (público final)' : 'Shop (consumers)'], ['corporativo', es ? 'Corporativo' : 'Corporate']] as [Linea, string][]).map(([k, label]) => (
            <button key={k} type="button" onClick={() => { setLinea(k); setMsg(null); }} className={`flex-1 cursor-pointer rounded-full px-3 py-2 text-sm font-bold ${linea === k ? 'bg-wari-navy text-white' : 'text-wari-navy hover:bg-slate-50'}`}>
              {label}
            </button>
          ))}
        </div>
      )}
      {!editing && <MsgLine m={msg} />}
      {!loaded && <p className="text-sm italic text-slate-500">{es ? 'Cargando…' : 'Loading…'}</p>}
      {loaded && editing && (
        <ProductEditor
          key={editing.id || 'new'}
          api={api}
          locale={locale}
          product={editing}
          onDone={(text) => { setEditing(null); if (text) setMsg({ kind: 'ok', text }); load(); }}
        />
      )}
      {loaded && !editing && (
        <ProductList
          api={api}
          locale={locale}
          items={delLinea}
          linea={linea}
          onEdit={(p) => { setMsg(null); setEditing(p); }}
          onChanged={(m) => { setMsg(m ?? null); load(); }}
        />
      )}
    </PortalShell>
  );
}
