'use client';

import React, { useEffect, useState } from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import type { Locale } from '@/locales/config';
import { training } from '@/locales/training';
import { company } from '@/lib/company';
import { API_BASE_URL } from '@/lib/config';
import { track } from '@/lib/analytics';
import { formatDate, type CourseEdition } from '@/lib/training';

type Kind = 'individual' | 'corporativo';

const EMPTY = { nombre: '', email: '', whatsapp: '', empresa: '', ciudad: '', n_personas: '', mensaje: '', website: '' };

/**
 * Lista de interés de capacitaciones (individual o corporativa).
 * Preselección por hash: #corporativo abre la pestaña de empresas y
 * #fecha-{id} elige esa edición (botón "Quiero esta fecha" del detalle).
 */
export function TrainingInterestForm({
  locale,
  courses,
  editions = [],
  initialCourse,
  initialType = 'individual',
  anchorId = 'lista',
}: {
  locale: Locale;
  courses: { slug: string; titulo: string }[];
  editions?: CourseEdition[];
  initialCourse?: string;
  initialType?: Kind;
  anchorId?: string;
}) {
  const t = training[locale];
  const [kind, setKind] = useState<Kind>(initialType);
  const [course, setCourse] = useState(initialCourse ?? '');
  const [edition, setEdition] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error' | 'contact'>('idle');

  const set = (k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const apply = () => {
      const h = window.location.hash;
      if (h === '#corporativo') setKind('corporativo');
      const m = h.match(/^#fecha-(\d+)$/);
      if (m && editions.some((e) => String(e.id) === m[1])) {
        setKind('individual');
        setEdition(m[1]);
        // #fecha-N no es un elemento de la página: se baja al formulario a mano.
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, [editions, anchorId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() && !form.whatsapp.trim()) {
      setStatus('contact');
      return;
    }
    setStatus('submitting');
    const corp = kind === 'corporativo';
    const people = parseInt(form.n_personas, 10);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cursos/interes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          curso_slug: course || null,
          edicion_id: !corp && edition ? Number(edition) : null,
          tipo: kind,
          nombre: form.nombre,
          email: form.email.trim() || null,
          whatsapp: form.whatsapp.trim() || null,
          empresa: corp ? form.empresa || null : null,
          ciudad: form.ciudad || null,
          n_personas: corp && Number.isFinite(people) ? people : null,
          mensaje: form.mensaje || null,
          idioma: locale,
          website: form.website,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track('generate_lead', { lead_type: corp ? 'training_corporate' : 'training' });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const wa = company.whatsapp
    ? `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(t.whatsappText)}`
    : null;

  if (status === 'success') {
    return (
      <div id={anchorId} className="scroll-mt-24 mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <FiCheckCircle className="mx-auto mb-3 text-wari-deep" size={40} />
        <p className="text-lg font-bold text-wari-navy">{kind === 'corporativo' ? t.successCorporate : t.success}</p>
      </div>
    );
  }

  const tab = (k: Kind, label: string) => (
    <button
      type="button"
      onClick={() => setKind(k)}
      aria-pressed={kind === k}
      className={`flex-1 cursor-pointer rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${
        kind === k ? 'bg-wari-navy text-white' : 'text-wari-navy hover:bg-slate-100'
      }`}
    >
      {label}
    </button>
  );

  const label = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500';

  return (
    <div id={anchorId} className="scroll-mt-24 mx-auto max-w-2xl">
      <div className="mb-6 text-center">
        <h2 className="font-body! text-3xl font-bold tracking-tight text-wari-navy sm:text-4xl">
          {kind === 'corporativo' ? t.formCorporateTitle : t.formTitle}
        </h2>
        <p className="mt-2 text-slate-600">{t.formSubtitle}</p>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
          {tab('individual', t.typeIndividual)}
          {tab('corporativo', t.typeCorporate)}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className={editions.length && kind === 'individual' ? '' : 'sm:col-span-2'}>
            <label className={label} htmlFor="tr-course">{t.fieldCourse}</label>
            <select id="tr-course" value={course} onChange={(e) => { setCourse(e.target.value); setEdition(''); }} className="form-input">
              <option value="">{t.courseAny}</option>
              {courses.map((c) => <option key={c.slug} value={c.slug}>{c.titulo}</option>)}
            </select>
          </div>
          {editions.length > 0 && kind === 'individual' && course === initialCourse && (
            <div>
              <label className={label} htmlFor="tr-date">{t.fieldDate}</label>
              <select id="tr-date" value={edition} onChange={(e) => setEdition(e.target.value)} className="form-input">
                <option value="">{t.dateAny}</option>
                {editions.map((ed) => <option key={ed.id} value={ed.id}>{formatDate(ed.fecha_inicio, locale)}</option>)}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className={label} htmlFor="tr-name">{t.fieldName}</label>
          <input id="tr-name" required minLength={2} maxLength={120} value={form.nombre} onChange={(e) => set('nombre', e.target.value)} className="form-input" autoComplete="name" />
        </div>

        {kind === 'corporativo' && (
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <div>
              <label className={label} htmlFor="tr-company">{t.fieldCompany}</label>
              <input id="tr-company" required maxLength={140} value={form.empresa} onChange={(e) => set('empresa', e.target.value)} className="form-input" autoComplete="organization" />
            </div>
            <div>
              <label className={label} htmlFor="tr-people">{t.fieldPeople}</label>
              <input id="tr-people" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={form.n_personas} onChange={(e) => set('n_personas', e.target.value.replace(/\D/g, ''))} className="form-input" />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="tr-email">{t.fieldEmail}</label>
            <input id="tr-email" type="email" maxLength={160} value={form.email} onChange={(e) => set('email', e.target.value)} className="form-input" autoComplete="email" />
          </div>
          <div>
            <label className={label} htmlFor="tr-wa">{t.fieldWhatsapp}</label>
            <input id="tr-wa" type="tel" maxLength={30} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} className="form-input" autoComplete="tel" />
          </div>
          <p className={`-mt-2 text-xs sm:col-span-2 ${status === 'contact' ? 'font-semibold text-red-600' : 'text-slate-400'}`}>
            {status === 'contact' ? t.needContact : t.contactHint}
          </p>
        </div>

        <div>
          <label className={label} htmlFor="tr-city">{t.fieldCity}</label>
          <input id="tr-city" maxLength={80} value={form.ciudad} onChange={(e) => set('ciudad', e.target.value)} className="form-input" autoComplete="address-level2" />
        </div>

        <div>
          <label className={label} htmlFor="tr-msg">{t.fieldMessage}</label>
          <textarea
            id="tr-msg"
            rows={3}
            maxLength={2000}
            value={form.mensaje}
            onChange={(e) => set('mensaje', e.target.value)}
            placeholder={kind === 'corporativo' ? t.messagePlaceholderCorporate : undefined}
            className="form-input"
          />
        </div>

        {/* Trampa antispam: invisible para personas. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} className="hidden" aria-hidden="true" />

        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-600">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#559e32]" />
          <span>{t.privacy}</span>
        </label>

        {status === 'error' && <p className="text-sm font-semibold text-red-600">{t.error}</p>}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="submit" disabled={status === 'submitting'} className="btn-primary cursor-pointer justify-center disabled:opacity-60">
            {status === 'submitting' ? t.submitting : t.submit}
          </button>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-wari-deep no-underline hover:underline">
              <FaWhatsapp size={18} /> {t.whatsappCta}
            </a>
          )}
        </div>
      </form>
    </div>
  );
}
