'use client';

/**
 * Capacitaciones (admin + colaborador): lista de interés, ediciones con cupo
 * mínimo, inscripciones y catálogo de cursos. Backend: app/training.py.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiAlertTriangle, FiCheckCircle, FiEdit2, FiExternalLink, FiPlus, FiSend, FiX } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/config';
import { Field, PortalLoading, PortalShell, apiErrorMessage, formatLima, usePortalLocale, type PortalLocale } from '../portal-shared';

/* ---------------------------------------------------------------------------
 * Tipos
 * ------------------------------------------------------------------------- */
interface CourseText { titulo: string; resumen: string; publico: string; aprendizajes: string[]; temario: string[]; incluye: string[] }
interface Course {
  id: number; slug: string; categoria: string; formato: string; nivel: string;
  duracion_horas: number | null; precio_referencial_pen: number | null; estado: string;
  destacado: boolean; orden: number; imagen_url: string | null;
  contenido: { es: CourseText; en: CourseText };
  interesados: number; interesados_activos: number;
  updated_at: string | null; actualizado_por: string | null;
}
interface Enrollment {
  id: number; edicion_id: number; interes_id: number | null; nombre: string; email: string | null; whatsapp: string | null;
  estado_pago: 'interesado' | 'separo' | 'pagado' | 'devuelto'; monto_pagado_pen: number; asistio: boolean; notas: string | null;
}
interface Edition {
  id: number; curso_id: number; curso_titulo: string; curso_slug: string | null;
  fecha_inicio: string; lugar: string; cupo_minimo: number; cupo_maximo: number; fecha_limite_confirmacion: string;
  precio_pen: number; adelanto_pen: number; honorario_especialista_pen: number; viaticos_pen: number;
  costos_fijos_pen: number; insumos_por_persona_pen: number; estado: string; notas: string | null;
  separados: number; alcanzo_minimo: boolean; dias_para_limite: number; alerta: 'por_vencer' | 'vencida' | null;
  cupo_minimo_sugerido: number | null; resultado_minimo_pen: number; resultado_actual_pen: number; cobrado_pen: number;
  inscripciones: Enrollment[];
}
interface Interest {
  id: number; curso_id: number | null; curso_titulo: string | null; edicion_id: number | null; tipo: 'individual' | 'corporativo';
  nombre: string; email: string | null; whatsapp: string | null; empresa: string | null; ciudad: string | null;
  n_personas: number | null; mensaje: string | null; idioma: string | null; estado: string; created_at: string | null;
}

type Api = <T>(path: string, init?: RequestInit) => Promise<{ ok: true; data: T } | { ok: false; error: string }>;

/* ---------------------------------------------------------------------------
 * Etiquetas
 * ------------------------------------------------------------------------- */
const LBL = {
  categoria: { cafe: ['Café', 'Coffee'], cacao: ['Cacao', 'Cocoa'], tostado: ['Tostado', 'Roasting'], marketing: ['Marketing', 'Marketing'], origen: ['Origen', 'Origin'], corporativo: ['Corporativo', 'Corporate'] },
  formato: { planta: ['En planta', 'At plant'], in_company: ['Planta / in-company', 'Plant / in-company'], gira: ['Gira de origen', 'Origin trip'] },
  nivel: { inicial: ['Inicial', 'Beginner'], intermedio: ['Intermedio', 'Intermediate'], avanzado: ['Avanzado', 'Advanced'] },
  estadoCurso: { borrador: ['Borrador (oculto)', 'Draft (hidden)'], en_preparacion: ['En preparación', 'In preparation'], abierto: ['Fechas abiertas', 'Dates open'], cerrado: ['Cerrado', 'Closed'] },
  estadoEdicion: { tentativa: ['Tentativa', 'Tentative'], confirmada: ['Confirmada', 'Confirmed'], reprogramada: ['Reprogramada', 'Rescheduled'], cancelada: ['Cancelada', 'Cancelled'], realizada: ['Realizada', 'Held'] },
  estadoInteres: { nuevo: ['Nuevo', 'New'], contactado: ['Contactado', 'Contacted'], inscrito: ['Inscrito', 'Enrolled'], descartado: ['Descartado', 'Discarded'] },
  pago: { interesado: ['Sin pago', 'No payment'], separo: ['Separó', 'Deposit paid'], pagado: ['Pagado', 'Paid'], devuelto: ['Devuelto', 'Refunded'] },
  aviso: { confirmacion: ['Confirmación', 'Confirmation'], reprogramacion: ['Reprogramación', 'Rescheduling'], cancelacion: ['Cancelación', 'Cancellation'], recordatorio: ['Recordatorio', 'Reminder'] },
} as const;

type LblGroup = keyof typeof LBL;
const lbl = (g: LblGroup, k: string, locale: PortalLocale) => {
  const pair = (LBL[g] as Record<string, readonly [string, string]>)[k];
  return pair ? pair[locale === 'es' ? 0 : 1] : k;
};
const opts = (g: LblGroup, locale: PortalLocale) =>
  Object.keys(LBL[g]).map((k) => <option key={k} value={k}>{lbl(g, k, locale)}</option>);

const soles = (v: number) => `S/ ${v.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const num = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) ? v : 0; };
const fmtDate = (iso: string, locale: PortalLocale) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale === 'es' ? 'es-PE' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Lima' });
const isoPlus = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
/** Celular peruano de 9 dígitos (9XXXXXXXX) → se antepone 51. */
const waLink = (n: string) => `https://wa.me/${n.replace(/\D/g, '').replace(/^(9\d{8})$/, '51$1')}`;

function Msg({ m }: { m: { kind: 'ok' | 'error'; text: string } | null }) {
  if (!m) return null;
  return <p className={`text-sm font-semibold ${m.kind === 'ok' ? 'text-wari-deep' : 'text-red-600'}`}>{m.text}</p>;
}

/* ---------------------------------------------------------------------------
 * Interesados
 * ------------------------------------------------------------------------- */
function InterestsTab({ api, locale, courses, editions, onChanged }: { api: Api; locale: PortalLocale; courses: Course[]; editions: Edition[]; onChanged: () => void }) {
  const es = locale === 'es';
  const [items, setItems] = useState<Interest[]>([]);
  const [curso, setCurso] = useState('');
  const [tipo, setTipo] = useState('');
  const [estado, setEstado] = useState('');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    const q = new URLSearchParams();
    if (curso && curso !== 'none') q.set('curso_id', curso);
    if (tipo) q.set('tipo', tipo);
    if (estado) q.set('estado', estado);
    const r = await api<Interest[]>(`/api/admin/cursos-interes?${q}`);
    if (r.ok) setItems(curso === 'none' ? r.data.filter((i) => i.curso_id == null) : r.data);
  }, [api, curso, tipo, estado]);

  useEffect(() => { const run = async () => { await load(); }; run(); }, [load]);

  const setStatus = async (i: Interest, value: string) => {
    const r = await api(`/api/admin/cursos-interes/${i.id}`, { method: 'PUT', body: JSON.stringify({ estado: value }) });
    if (r.ok) load(); else setMsg({ kind: 'error', text: r.error });
  };

  const enroll = async (i: Interest, edicionId: string) => {
    if (!edicionId) return;
    const r = await api('/api/admin/inscripciones', { method: 'POST', body: JSON.stringify({ edicion_id: Number(edicionId), interes_id: i.id }) });
    if (r.ok) { setMsg({ kind: 'ok', text: es ? `${i.nombre} inscrito(a).` : `${i.nombre} enrolled.` }); load(); onChanged(); }
    else setMsg({ kind: 'error', text: r.error });
  };

  const openEditions = editions.filter((e) => ['tentativa', 'confirmada', 'reprogramada'].includes(e.estado));

  return (
    <section className="p-card space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <select value={curso} onChange={(e) => setCurso(e.target.value)} className="form-input text-sm">
          <option value="">{es ? 'Todos los cursos' : 'All courses'}</option>
          <option value="none">{es ? 'A medida / sin curso' : 'Tailored / no course'}</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.contenido.es.titulo} ({c.interesados})</option>)}
        </select>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="form-input text-sm">
          <option value="">{es ? 'Individual y corporativo' : 'Individual and corporate'}</option>
          <option value="individual">Individual</option>
          <option value="corporativo">{es ? 'Corporativo' : 'Corporate'}</option>
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className="form-input text-sm">
          <option value="">{es ? 'Todos los estados' : 'All statuses'}</option>
          {opts('estadoInteres', locale)}
        </select>
      </div>
      <Msg m={msg} />
      {!items.length && <p className="text-sm italic text-slate-500">{es ? 'Aún no hay interesados con estos filtros.' : 'No leads match these filters yet.'}</p>}
      <ul className="divide-y divide-slate-100">
        {items.map((i) => {
          const eds = openEditions.filter((e) => e.curso_id === i.curso_id);
          return (
            <li key={i.id} className="space-y-2 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-wari-navy">
                    {i.nombre}
                    {i.tipo === 'corporativo' && (
                      <span className="ml-2 rounded-full bg-wari-navy px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        {es ? 'Corporativo' : 'Corporate'}{i.n_personas ? ` · ${i.n_personas}` : ''}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {i.curso_titulo ?? (es ? 'A medida / sin curso' : 'Tailored')}
                    {i.empresa ? ` · ${i.empresa}` : ''}{i.ciudad ? ` · ${i.ciudad}` : ''} · {formatLima(i.created_at, locale)}
                  </p>
                  <p className="mt-1 flex flex-wrap gap-3 text-xs">
                    {i.email && <a href={`mailto:${i.email}`} className="text-wari-deep">{i.email}</a>}
                    {i.whatsapp && <a href={waLink(i.whatsapp)} target="_blank" rel="noopener noreferrer" className="text-wari-deep">WhatsApp {i.whatsapp}</a>}
                  </p>
                  {i.mensaje && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{i.mensaje}</p>}
                </div>
                <div className="flex flex-col gap-2 sm:items-end">
                  <select value={i.estado} onChange={(e) => setStatus(i, e.target.value)} className="form-input py-1.5 text-sm">
                    {opts('estadoInteres', locale)}
                  </select>
                  {eds.length > 0 && i.estado !== 'inscrito' && (
                    <select value="" onChange={(e) => enroll(i, e.target.value)} className="form-input py-1.5 text-sm">
                      <option value="">{es ? 'Inscribir en fecha…' : 'Enroll in date…'}</option>
                      {eds.map((e) => <option key={e.id} value={e.id}>{fmtDate(e.fecha_inicio, locale)}{e.id === i.edicion_id ? (es ? ' (la eligió)' : ' (chosen)') : ''}</option>)}
                    </select>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Ediciones
 * ------------------------------------------------------------------------- */
const EMPTY_EDITION = (cursoId: number) => ({
  curso_id: cursoId, fecha_inicio: isoPlus(56), lugar: 'Planta Wari, Ayacucho', cupo_minimo: '8', cupo_maximo: '14',
  fecha_limite_confirmacion: isoPlus(42), precio_pen: '', adelanto_pen: '', honorario_especialista_pen: '',
  viaticos_pen: '', costos_fijos_pen: '', insumos_por_persona_pen: '', estado: 'tentativa', notas: '',
});
type EditionForm = ReturnType<typeof EMPTY_EDITION>;

const toForm = (e: Edition): EditionForm => ({
  curso_id: e.curso_id, fecha_inicio: e.fecha_inicio, lugar: e.lugar, cupo_minimo: String(e.cupo_minimo), cupo_maximo: String(e.cupo_maximo),
  fecha_limite_confirmacion: e.fecha_limite_confirmacion, precio_pen: String(e.precio_pen), adelanto_pen: String(e.adelanto_pen),
  honorario_especialista_pen: String(e.honorario_especialista_pen), viaticos_pen: String(e.viaticos_pen),
  costos_fijos_pen: String(e.costos_fijos_pen), insumos_por_persona_pen: String(e.insumos_por_persona_pen), estado: e.estado, notas: e.notas ?? '',
});

function EditionEditor({ api, locale, courses, initial, editionId, onDone }: {
  api: Api; locale: PortalLocale; courses: Course[]; initial: EditionForm; editionId?: number; onDone: () => void;
}) {
  const es = locale === 'es';
  const [f, setF] = useState(initial);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof EditionForm, v: string | number) => setF((x) => ({ ...x, [k]: v }));

  // Calculadora de cupo mínimo (misma fórmula que el backend).
  const precio = num(f.precio_pen);
  const fijos = num(f.honorario_especialista_pen) + num(f.viaticos_pen) + num(f.costos_fijos_pen);
  const contrib = precio - num(f.insumos_por_persona_pen);
  const sugerido = contrib > 0 ? (fijos > 0 ? Math.ceil(fijos / contrib) : 1) : null;
  const minimo = parseInt(f.cupo_minimo, 10) || 0;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const body = {
      ...f,
      cupo_minimo: minimo, cupo_maximo: parseInt(f.cupo_maximo, 10) || 0,
      precio_pen: precio, adelanto_pen: num(f.adelanto_pen), honorario_especialista_pen: num(f.honorario_especialista_pen),
      viaticos_pen: num(f.viaticos_pen), costos_fijos_pen: num(f.costos_fijos_pen), insumos_por_persona_pen: num(f.insumos_por_persona_pen),
      notas: f.notas || null,
    };
    const r = await api(editionId ? `/api/admin/ediciones/${editionId}` : '/api/admin/ediciones', {
      method: editionId ? 'PUT' : 'POST', body: JSON.stringify(body),
    });
    setSaving(false);
    if (r.ok) onDone(); else setMsg({ kind: 'error', text: r.error });
  };

  const money = (k: keyof EditionForm, label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input inputMode="decimal" value={f[k] as string} onChange={(e) => set(k, e.target.value)} className="form-input text-sm" placeholder="0" />
    </Field>
  );

  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-[#f7f9fb] p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={es ? 'Curso' : 'Course'}>
          <select value={f.curso_id} onChange={(e) => set('curso_id', Number(e.target.value))} className="form-input text-sm" disabled={!!editionId}>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.contenido.es.titulo}</option>)}
          </select>
        </Field>
        <Field label={es ? 'Estado' : 'Status'}>
          <select value={f.estado} onChange={(e) => set('estado', e.target.value)} className="form-input text-sm">{opts('estadoEdicion', locale)}</select>
        </Field>
        <Field label={es ? 'Fecha de inicio' : 'Start date'}>
          <input type="date" required value={f.fecha_inicio} onChange={(e) => set('fecha_inicio', e.target.value)} className="form-input text-sm" />
        </Field>
        <Field label={es ? 'Fecha límite de confirmación' : 'Confirmation deadline'} hint={es ? '~15 días antes: hasta aquí se junta el cupo mínimo.' : '~15 days before: minimum must be reached by then.'}>
          <input type="date" required value={f.fecha_limite_confirmacion} onChange={(e) => set('fecha_limite_confirmacion', e.target.value)} className="form-input text-sm" />
        </Field>
        <div className="sm:col-span-2">
          <Field label={es ? 'Lugar' : 'Venue'}>
            <input required value={f.lugar} onChange={(e) => set('lugar', e.target.value)} className="form-input text-sm" />
          </Field>
        </div>
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{es ? 'Precio y costos (los costos no se publican)' : 'Price and costs (costs are never published)'}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {money('precio_pen', es ? 'Precio por persona S/' : 'Price per person S/')}
        {money('adelanto_pen', es ? 'Adelanto para separar S/' : 'Deposit S/')}
        {money('insumos_por_persona_pen', es ? 'Insumos por persona S/' : 'Supplies per person S/')}
        {money('honorario_especialista_pen', es ? 'Honorario especialista S/' : 'Specialist fee S/')}
        {money('viaticos_pen', es ? 'Viáticos S/' : 'Travel S/')}
        {money('costos_fijos_pen', es ? 'Otros fijos (planta) S/' : 'Other fixed (plant) S/')}
      </div>

      <div className="rounded-xl border border-wari-green/30 bg-[#f1f7ec] p-3 text-sm text-wari-deep">
        {sugerido != null ? (
          <>
            <strong>{es ? `Cupo mínimo sugerido: ${sugerido}` : `Suggested minimum: ${sugerido}`}</strong>
            {' · '}{es ? 'fijos' : 'fixed'} {soles(fijos)} ÷ ({soles(precio)} − {soles(num(f.insumos_por_persona_pen))})
            {minimo > 0 && minimo < sugerido && (
              <span className="mt-1 block font-semibold text-amber-700">
                {es ? `Con ${minimo} personas pierdes ${soles(fijos - minimo * contrib)}.` : `With ${minimo} people you lose ${soles(fijos - minimo * contrib)}.`}
              </span>
            )}
            {sugerido > 0 && minimo !== sugerido && (
              <button type="button" onClick={() => set('cupo_minimo', String(sugerido))} className="ml-2 cursor-pointer text-xs font-bold underline">
                {es ? 'Usar' : 'Use'}
              </button>
            )}
          </>
        ) : (
          <span>{es ? 'Ingresa un precio mayor a los insumos por persona para calcular el cupo mínimo.' : 'Enter a price above supplies per person to compute the minimum.'}</span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={es ? 'Cupo mínimo' : 'Minimum seats'}>
          <input inputMode="numeric" required value={f.cupo_minimo} onChange={(e) => set('cupo_minimo', e.target.value.replace(/\D/g, ''))} className="form-input text-sm" />
        </Field>
        <Field label={es ? 'Cupo máximo (aforo)' : 'Maximum seats'}>
          <input inputMode="numeric" required value={f.cupo_maximo} onChange={(e) => set('cupo_maximo', e.target.value.replace(/\D/g, ''))} className="form-input text-sm" />
        </Field>
      </div>
      <Field label={es ? 'Notas internas' : 'Internal notes'}>
        <textarea rows={2} value={f.notas} onChange={(e) => set('notas', e.target.value)} className="form-input text-sm" />
      </Field>
      <Msg m={msg} />
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="p-btn-primary cursor-pointer text-sm">{saving ? '…' : es ? 'Guardar' : 'Save'}</button>
        <button type="button" onClick={onDone} className="p-btn-secondary cursor-pointer text-sm">{es ? 'Cancelar' : 'Cancel'}</button>
      </div>
    </form>
  );
}

function EnrollmentRow({ i, api, locale, onChanged }: { i: Enrollment; api: Api; locale: PortalLocale; onChanged: () => void }) {
  const [monto, setMonto] = useState(String(i.monto_pagado_pen || ''));
  const update = async (body: Partial<Enrollment>) => {
    const r = await api(`/api/admin/inscripciones/${i.id}`, { method: 'PUT', body: JSON.stringify(body) });
    if (r.ok) onChanged();
  };
  return (
    <li className="grid items-center gap-2 py-2.5 text-sm sm:grid-cols-[1fr_130px_110px_auto]">
      <div className="min-w-0">
        <p className="truncate font-semibold text-wari-navy">{i.nombre}</p>
        <p className="truncate text-xs text-slate-500">{[i.email, i.whatsapp].filter(Boolean).join(' · ') || '—'}</p>
      </div>
      <select value={i.estado_pago} onChange={(e) => update({ estado_pago: e.target.value as Enrollment['estado_pago'] })} className="form-input py-1.5 text-sm">
        {opts('pago', locale)}
      </select>
      <input
        inputMode="decimal"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
        onBlur={() => num(monto) !== i.monto_pagado_pen && update({ monto_pagado_pen: num(monto) })}
        placeholder="S/ 0"
        aria-label={locale === 'es' ? 'Monto pagado' : 'Amount paid'}
        className="form-input py-1.5 text-sm"
      />
      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
        <input type="checkbox" checked={i.asistio} onChange={(e) => update({ asistio: e.target.checked })} className="h-4 w-4 accent-[#559e32]" />
        {locale === 'es' ? 'Asistió' : 'Attended'}
      </label>
    </li>
  );
}

function EditionCard({ e, api, locale, courses, onChanged }: { e: Edition; api: Api; locale: PortalLocale; courses: Course[]; onChanged: () => void }) {
  const es = locale === 'es';
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [notify, setNotify] = useState(false);
  const [nuevo, setNuevo] = useState({ nombre: '', email: '', whatsapp: '' });
  const [aviso, setAviso] = useState({ tipo: 'confirmacion', mensaje: '', idioma: 'es' });
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const pct = Math.min(100, Math.round((e.separados / e.cupo_minimo) * 100));

  if (editing) {
    return <EditionEditor api={api} locale={locale} courses={courses} initial={toForm(e)} editionId={e.id} onDone={() => { setEditing(false); onChanged(); }} />;
  }

  const addPerson = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const r = await api('/api/admin/inscripciones', {
      method: 'POST',
      body: JSON.stringify({ edicion_id: e.id, nombre: nuevo.nombre, email: nuevo.email || null, whatsapp: nuevo.whatsapp || null }),
    });
    if (r.ok) { setNuevo({ nombre: '', email: '', whatsapp: '' }); setAdding(false); onChanged(); }
    else setMsg({ kind: 'error', text: r.error });
  };

  const sendNotice = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const r = await api<{ enviados: number; fallidos: string[] }>(`/api/admin/ediciones/${e.id}/avisar`, { method: 'POST', body: JSON.stringify(aviso) });
    if (r.ok) {
      setMsg({ kind: r.data.fallidos.length ? 'error' : 'ok', text: es
        ? `Enviados: ${r.data.enviados}.${r.data.fallidos.length ? ` Fallaron: ${r.data.fallidos.join(', ')}` : ''}`
        : `Sent: ${r.data.enviados}.${r.data.fallidos.length ? ` Failed: ${r.data.fallidos.join(', ')}` : ''}` });
      setNotify(false);
    } else setMsg({ kind: 'error', text: r.error });
  };

  return (
    <article className="p-card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold text-wari-navy">{e.curso_titulo}</p>
          <p className="text-sm text-slate-500">{fmtDate(e.fecha_inicio, locale)} · {e.lugar} · {soles(e.precio_pen)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{lbl('estadoEdicion', e.estado, locale)}</span>
          <button type="button" onClick={() => setEditing(true)} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiEdit2 /> {es ? 'Editar' : 'Edit'}</button>
          {e.curso_slug && (
            <a href={`/${locale}/training/${e.curso_slug}`} target="_blank" rel="noopener noreferrer" className="p-btn-secondary px-3 py-1.5 text-xs no-underline"><FiExternalLink /></a>
          )}
        </div>
      </div>

      {e.alerta && (
        <p className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
          <FiAlertTriangle className="shrink-0" />
          {e.alerta === 'vencida'
            ? (es ? 'Venció la fecha límite sin llegar al mínimo: reprograma o cancela.' : 'Deadline passed without reaching the minimum: reschedule or cancel.')
            : (es ? `Faltan ${e.dias_para_limite} días para la fecha límite y aún no se llega al mínimo.` : `${e.dias_para_limite} days to the deadline and the minimum is not reached yet.`)}
        </p>
      )}
      {e.alcanzo_minimo && ['tentativa', 'reprogramada'].includes(e.estado) && (
        <p className="flex items-center gap-2 rounded-xl border border-wari-green/30 bg-[#f1f7ec] p-3 text-sm font-semibold text-wari-deep">
          <FiCheckCircle className="shrink-0" />
          {es ? 'Se llegó al cupo mínimo: confirma al especialista y pasa la edición a "Confirmada".' : 'Minimum reached: book the specialist and set the edition to "Confirmed".'}
        </p>
      )}

      <div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className={`h-full rounded-full ${e.alcanzo_minimo ? 'bg-wari-green' : 'bg-amber-400'}`} style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600 sm:grid-cols-4">
          <p><strong className="text-wari-navy">{e.separados}/{e.cupo_minimo}</strong> {es ? 'separados / mínimo' : 'reserved / min'} (máx. {e.cupo_maximo})</p>
          <p>{es ? 'Límite' : 'Deadline'}: <strong className="text-wari-navy">{fmtDate(e.fecha_limite_confirmacion, locale)}</strong></p>
          <p>{es ? 'Cobrado' : 'Collected'}: <strong className="text-wari-navy">{soles(e.cobrado_pen)}</strong></p>
          <p>
            {es ? 'Resultado actual' : 'Current result'}:{' '}
            <strong className={e.resultado_actual_pen >= 0 ? 'text-wari-deep' : 'text-red-600'}>{soles(e.resultado_actual_pen)}</strong>
          </p>
        </div>
        {e.cupo_minimo_sugerido != null && e.cupo_minimo < e.cupo_minimo_sugerido && (
          <p className="mt-1 text-xs font-semibold text-amber-700">
            {es ? `Ojo: con los costos cargados el mínimo para no perder es ${e.cupo_minimo_sugerido}.` : `Note: with these costs the break-even minimum is ${e.cupo_minimo_sugerido}.`}
          </p>
        )}
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{es ? 'Inscritos' : 'Participants'} ({e.inscripciones.length})</p>
        {e.inscripciones.length ? (
          <ul className="divide-y divide-slate-100">
            {e.inscripciones.map((i) => <EnrollmentRow key={i.id} i={i} api={api} locale={locale} onChanged={onChanged} />)}
          </ul>
        ) : (
          <p className="mt-1 text-sm italic text-slate-500">{es ? 'Inscribe desde la pestaña Interesados o agrega a alguien a mano.' : 'Enroll from the Leads tab or add someone manually.'}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setAdding((v) => !v)} className="p-btn-secondary cursor-pointer text-xs"><FiPlus /> {es ? 'Agregar participante' : 'Add participant'}</button>
        <button type="button" onClick={() => setNotify((v) => !v)} className="p-btn-secondary cursor-pointer text-xs"><FiSend /> {es ? 'Avisar a inscritos' : 'Notify participants'}</button>
      </div>

      {adding && (
        <form onSubmit={addPerson} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <input required placeholder={es ? 'Nombre' : 'Name'} value={nuevo.nombre} onChange={(ev) => setNuevo({ ...nuevo, nombre: ev.target.value })} className="form-input py-1.5 text-sm" />
          <input type="email" placeholder="Email" value={nuevo.email} onChange={(ev) => setNuevo({ ...nuevo, email: ev.target.value })} className="form-input py-1.5 text-sm" />
          <input placeholder="WhatsApp" value={nuevo.whatsapp} onChange={(ev) => setNuevo({ ...nuevo, whatsapp: ev.target.value })} className="form-input py-1.5 text-sm" />
          <button type="submit" className="p-btn-primary cursor-pointer text-xs">{es ? 'Agregar' : 'Add'}</button>
        </form>
      )}

      {notify && (
        <form onSubmit={sendNotice} className="space-y-2 rounded-xl border border-slate-200 p-3">
          <p className="text-xs text-slate-500">{es ? 'Se envía por correo a quienes separaron o pagaron y tienen email.' : 'Emailed to participants who reserved or paid and have an email.'}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <select value={aviso.tipo} onChange={(ev) => setAviso({ ...aviso, tipo: ev.target.value })} className="form-input py-1.5 text-sm">{opts('aviso', locale)}</select>
            <select value={aviso.idioma} onChange={(ev) => setAviso({ ...aviso, idioma: ev.target.value })} className="form-input py-1.5 text-sm">
              <option value="es">Español</option><option value="en">English</option>
            </select>
          </div>
          <textarea rows={3} placeholder={es ? 'Mensaje adicional (horario, qué traer, cuenta para el saldo…)' : 'Extra message (schedule, what to bring, payment details…)'} value={aviso.mensaje} onChange={(ev) => setAviso({ ...aviso, mensaje: ev.target.value })} className="form-input text-sm" />
          <button type="submit" className="p-btn-primary cursor-pointer text-xs"><FiSend /> {es ? 'Enviar' : 'Send'}</button>
        </form>
      )}
      <Msg m={msg} />
    </article>
  );
}

function EditionsTab({ api, locale, courses, editions, onChanged }: { api: Api; locale: PortalLocale; courses: Course[]; editions: Edition[]; onChanged: () => void }) {
  const es = locale === 'es';
  const [creating, setCreating] = useState(false);
  const [showPast, setShowPast] = useState(false);
  const active = editions.filter((e) => showPast || !['cancelada', 'realizada'].includes(e.estado));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} className="h-4 w-4 accent-[#559e32]" />
          {es ? 'Ver canceladas y realizadas' : 'Show cancelled and held'}
        </label>
        {!creating && courses.length > 0 && (
          <button type="button" onClick={() => setCreating(true)} className="p-btn-primary cursor-pointer text-sm"><FiPlus /> {es ? 'Nueva fecha' : 'New date'}</button>
        )}
      </div>
      {creating && (
        <div className="p-card p-5">
          <EditionEditor api={api} locale={locale} courses={courses} initial={EMPTY_EDITION(courses[0].id)} onDone={() => { setCreating(false); onChanged(); }} />
        </div>
      )}
      {!active.length && !creating && (
        <p className="p-card p-5 text-sm italic text-slate-500">
          {es ? 'Aún no hay fechas. Cuando un curso junte interesados, crea una fecha tentativa con su cupo mínimo.' : 'No dates yet. When a course gathers leads, create a tentative date with its minimum.'}
        </p>
      )}
      {active.map((e) => <EditionCard key={e.id} e={e} api={api} locale={locale} courses={courses} onChanged={onChanged} />)}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Cursos
 * ------------------------------------------------------------------------- */
const EMPTY_TEXT: CourseText = { titulo: '', resumen: '', publico: '', aprendizajes: [], temario: [], incluye: [] };
const NEW_COURSE = {
  slug: '', categoria: 'cafe', formato: 'planta', nivel: 'inicial', duracion_horas: null, precio_referencial_pen: null,
  estado: 'borrador', destacado: false, orden: 99, imagen_url: null, contenido: { es: EMPTY_TEXT, en: EMPTY_TEXT },
} as unknown as Course;

function CourseEditor({ api, locale, course, onDone }: { api: Api; locale: PortalLocale; course: Course; onDone: () => void }) {
  const es = locale === 'es';
  const [c, setC] = useState(course);
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [hours, setHours] = useState(course.duracion_horas == null ? '' : String(course.duracion_horas));
  const [price, setPrice] = useState(course.precio_referencial_pen == null ? '' : String(course.precio_referencial_pen));
  const tx = c.contenido[lang];
  const setTx = (k: keyof CourseText, v: string | string[]) => setC((x) => ({ ...x, contenido: { ...x.contenido, [lang]: { ...x.contenido[lang], [k]: v } } }));
  const lines = (k: 'aprendizajes' | 'temario' | 'incluye') => (
    <Field label={{ aprendizajes: es ? 'Qué aprenderás (1 por línea)' : 'Learning outcomes (1 per line)', temario: es ? 'Temario (1 por línea)' : 'Syllabus (1 per line)', incluye: es ? 'Incluye (1 por línea)' : 'Includes (1 per line)' }[k]}>
      <textarea rows={4} value={tx[k].join('\n')} onChange={(e) => setTx(k, e.target.value.split('\n'))} className="form-input text-sm" />
    </Field>
  );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = (t: CourseText) => ({ ...t, aprendizajes: t.aprendizajes.map((s) => s.trim()).filter(Boolean), temario: t.temario.map((s) => s.trim()).filter(Boolean), incluye: t.incluye.map((s) => s.trim()).filter(Boolean) });
    if (!c.contenido.en.titulo.trim()) {
      setMsg({ kind: 'error', text: es ? 'Falta el título en inglés (pestaña EN).' : 'English title is missing (EN tab).' });
      return;
    }
    const body = {
      slug: c.slug, categoria: c.categoria, formato: c.formato, nivel: c.nivel,
      duracion_horas: hours ? num(hours) : null, precio_referencial_pen: price ? num(price) : null,
      estado: c.estado, destacado: c.destacado, orden: c.orden, imagen_url: c.imagen_url || null,
      contenido: { es: clean(c.contenido.es), en: clean(c.contenido.en) },
    };
    const r = await api(course.id ? `/api/admin/cursos/${course.id}` : '/api/admin/cursos', { method: course.id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    if (r.ok) onDone(); else setMsg({ kind: 'error', text: r.error });
  };

  return (
    <form onSubmit={save} className="p-card space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Slug (URL)" hint="/training/…">
          <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={c.slug} onChange={(e) => setC({ ...c, slug: e.target.value.toLowerCase() })} className="form-input text-sm" />
        </Field>
        <Field label={es ? 'Estado' : 'Status'}>
          <select value={c.estado} onChange={(e) => setC({ ...c, estado: e.target.value })} className="form-input text-sm">{opts('estadoCurso', locale)}</select>
        </Field>
        <Field label={es ? 'Categoría' : 'Category'}>
          <select value={c.categoria} onChange={(e) => setC({ ...c, categoria: e.target.value })} className="form-input text-sm">{opts('categoria', locale)}</select>
        </Field>
        <Field label={es ? 'Formato' : 'Format'}>
          <select value={c.formato} onChange={(e) => setC({ ...c, formato: e.target.value })} className="form-input text-sm">{opts('formato', locale)}</select>
        </Field>
        <Field label={es ? 'Nivel' : 'Level'}>
          <select value={c.nivel} onChange={(e) => setC({ ...c, nivel: e.target.value })} className="form-input text-sm">{opts('nivel', locale)}</select>
        </Field>
        <Field label={es ? 'Duración (horas)' : 'Duration (hours)'}>
          <input inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value)} className="form-input text-sm" />
        </Field>
        <Field label={es ? 'Precio referencial S/' : 'Reference price S/'} hint={es ? 'Vacío = "Precio por confirmar"' : 'Empty = "Price to be confirmed"'}>
          <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className="form-input text-sm" />
        </Field>
        <Field label={es ? 'Orden' : 'Order'}>
          <input inputMode="numeric" value={c.orden} onChange={(e) => setC({ ...c, orden: parseInt(e.target.value, 10) || 0 })} className="form-input text-sm" />
        </Field>
        <label className="flex cursor-pointer items-center gap-2 self-end pb-3 text-sm font-semibold text-slate-600">
          <input type="checkbox" checked={c.destacado} onChange={(e) => setC({ ...c, destacado: e.target.checked })} className="h-4 w-4 accent-[#559e32]" />
          {es ? 'Destacado' : 'Featured'}
        </label>
      </div>

      <div className="flex gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 sm:w-48">
        {(['es', 'en'] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} className={`flex-1 cursor-pointer rounded-full py-1.5 text-xs font-bold ${lang === l ? 'bg-wari-navy text-white' : 'text-wari-navy'}`}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <Field label={es ? 'Título' : 'Title'}>
        <input required={lang === 'es'} value={tx.titulo} onChange={(e) => setTx('titulo', e.target.value)} className="form-input text-sm" />
      </Field>
      <Field label={es ? 'Resumen' : 'Summary'}>
        <textarea rows={2} value={tx.resumen} onChange={(e) => setTx('resumen', e.target.value)} className="form-input text-sm" />
      </Field>
      <Field label={es ? 'Dirigido a' : 'Audience'}>
        <input value={tx.publico} onChange={(e) => setTx('publico', e.target.value)} className="form-input text-sm" />
      </Field>
      <div className="grid gap-3 sm:grid-cols-3">
        {lines('aprendizajes')}
        {lines('temario')}
        {lines('incluye')}
      </div>
      <Msg m={msg} />
      <div className="flex gap-3">
        <button type="submit" className="p-btn-primary cursor-pointer text-sm">{es ? 'Guardar' : 'Save'}</button>
        <button type="button" onClick={onDone} className="p-btn-secondary cursor-pointer text-sm"><FiX /> {es ? 'Cancelar' : 'Cancel'}</button>
      </div>
    </form>
  );
}

function CoursesTab({ api, locale, courses, onChanged }: { api: Api; locale: PortalLocale; courses: Course[]; onChanged: () => void }) {
  const es = locale === 'es';
  const [editing, setEditing] = useState<Course | null>(null);
  if (editing) return <CourseEditor api={api} locale={locale} course={editing} onDone={() => { setEditing(null); onChanged(); }} />;
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing(NEW_COURSE)} className="p-btn-primary cursor-pointer text-sm"><FiPlus /> {es ? 'Nuevo curso' : 'New course'}</button>
      </div>
      <section className="p-card divide-y divide-slate-100 p-2">
        {courses.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="min-w-0">
              <p className="font-bold text-wari-navy">{c.contenido.es.titulo}{c.destacado ? ' ★' : ''}</p>
              <p className="text-xs text-slate-500">
                {lbl('categoria', c.categoria, locale)} · {lbl('formato', c.formato, locale)} · {lbl('estadoCurso', c.estado, locale)}
                {c.precio_referencial_pen != null ? ` · ${soles(c.precio_referencial_pen)}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-600">
                <strong className="text-lg text-wari-navy">{c.interesados_activos}</strong> {es ? 'interesados activos' : 'active leads'} ({c.interesados})
              </span>
              <button type="button" onClick={() => setEditing(c)} className="p-btn-secondary cursor-pointer px-3 py-1.5 text-xs"><FiEdit2 /> {es ? 'Editar' : 'Edit'}</button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Página
 * ------------------------------------------------------------------------- */
type Tab = 'interes' | 'ediciones' | 'cursos';

export default function CapacitacionesPage() {
  const locale = usePortalLocale();
  const es = locale === 'es';
  const router = useRouter();
  const { token, user, isLoading } = useAuth();
  const allowed = user?.role === 'admin' || user?.role === 'colaborador';
  const [tab, setTab] = useState<Tab>('interes');
  const [courses, setCourses] = useState<Course[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!isLoading && (!token || !allowed)) router.replace(`/${locale}/portal`);
  }, [isLoading, token, allowed, router, locale]);

  const api: Api = useCallback(async (path, init) => {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init?.headers ?? {}) },
    });
    if (!res.ok) return { ok: false, error: await apiErrorMessage(res, locale) };
    return { ok: true, data: await res.json() };
  }, [token, locale]);

  const load = useCallback(async () => {
    if (!token || !allowed) return;
    const [c, e] = await Promise.all([api<Course[]>('/api/admin/cursos'), api<Edition[]>('/api/admin/ediciones')]);
    if (c.ok) setCourses(c.data);
    if (e.ok) setEditions(e.data);
    setLoaded(true);
  }, [api, token, allowed]);

  useEffect(() => { const run = async () => { await load(); }; run(); }, [load, refresh]);

  const changed = useCallback(() => setRefresh((n) => n + 1), []);
  const alerts = useMemo(() => editions.filter((e) => e.alerta || (e.alcanzo_minimo && ['tentativa', 'reprogramada'].includes(e.estado))).length, [editions]);

  if (isLoading || !token || !allowed) return <PortalLoading />;

  const tabs: [Tab, string][] = [
    ['interes', es ? 'Interesados' : 'Leads'],
    ['ediciones', `${es ? 'Fechas' : 'Dates'}${alerts ? ` (${alerts})` : ''}`],
    ['cursos', es ? 'Cursos' : 'Courses'],
  ];

  return (
    <PortalShell
      width="lg"
      eyebrow={es ? 'Capacitaciones' : 'Training'}
      title={es ? 'Cursos y fechas' : 'Courses and dates'}
      subtitle={es
        ? 'Junta interesados, abre fechas tentativas con cupo mínimo y confírmalas solo cuando el grupo cubra al especialista.'
        : 'Gather leads, open tentative dates with a minimum group and confirm only when the group covers the specialist.'}
      back={{ href: `/${locale}/portal`, label: es ? 'Volver al portal' : 'Back to portal' }}
      actions={
        <a href={`/${locale}/training`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 no-underline hover:text-white">
          {es ? 'Ver página pública' : 'View public page'} <FiExternalLink />
        </a>
      }
    >
      <div className="flex gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`flex-1 cursor-pointer rounded-full px-3 py-2 text-sm font-bold ${tab === k ? 'bg-wari-navy text-white' : 'text-wari-navy hover:bg-slate-50'}`}>
            {label}
          </button>
        ))}
      </div>
      {!loaded && <p className="text-sm italic text-slate-500">{es ? 'Cargando…' : 'Loading…'}</p>}
      {loaded && tab === 'interes' && <InterestsTab api={api} locale={locale} courses={courses} editions={editions} onChanged={changed} />}
      {loaded && tab === 'ediciones' && <EditionsTab api={api} locale={locale} courses={courses} editions={editions} onChanged={changed} />}
      {loaded && tab === 'cursos' && <CoursesTab api={api} locale={locale} courses={courses} onChanged={changed} />}
    </PortalShell>
  );
}
