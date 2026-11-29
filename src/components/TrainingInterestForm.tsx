'use client';

import React, { useEffect, useState } from 'react';
import { FiCheck, FiCheckCircle, FiChevronDown } from 'react-icons/fi';
import { TbBuildingCommunity, TbCalendar, TbMail, TbMapPin, TbPhone, TbSchool, TbSend, TbUser, TbUsersGroup } from 'react-icons/tb';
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
      <div id={anchorId} className="mx-auto max-w-3xl scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-12">
        <FiCheckCircle className="mx-auto mb-4 text-wari-deep" size={48} />
        <p className="font-body! text-2xl font-bold text-wari-navy">{kind === 'corporativo' ? t.successCorporate : t.success}</p>
      </div>
    );
  }

  const kinds: { k: Kind; label: string; Icon: IconType }[] = [
    { k: 'individual', label: t.typeIndividual, Icon: TbUser },
    { k: 'corporativo', label: t.typeCorporate, Icon: TbBuildingCommunity },
  ];

  return (
    <div id={anchorId} className="mx-auto max-w-3xl scroll-mt-28">
      <div className="mb-8 text-center">
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-wari-green">{t.eyebrow}</p>
        <h2 className="font-body! text-balance text-3xl font-bold tracking-tight text-wari-navy sm:text-4xl lg:text-[clamp(2.4rem,3.1vw,3.25rem)] lg:leading-[1.1]">
          {kind === 'corporativo' ? t.formCorporateTitle : t.formTitle}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">{t.formSubtitle}</p>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg sm:p-8">
        {/* Selector como las tarjetas de solicitud del formulario del home */}
        <div className="grid grid-cols-2 gap-3">
          {kinds.map(({ k, label, Icon }) => {
            const active = kind === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                aria-pressed={active}
                className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  active ? 'border-wari-deep bg-[#eff7e6]' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {active && (
                  <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-wari-deep text-white">
                    <FiCheck size={13} />
                  </span>
                )}
                <Icon size={32} strokeWidth={1.5} className="shrink-0 text-wari-deep" />
                <span className="pr-5 text-sm font-bold leading-tight text-wari-navy">{label}</span>
              </button>
            );
          })}
        </div>

        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
        </div>

        <div className={`grid gap-4 ${editions.length && kind === 'individual' && course === initialCourse ? 'sm:grid-cols-2' : ''}`}>
          <Field label={t.fieldCourse} icon={TbSchool}>
            <select value={course} onChange={(e) => { setCourse(e.target.value); setEdition(''); }} className={`${INPUT} cursor-pointer appearance-none pr-10!`}>
              <option value="">{t.courseAny}</option>
              {courses.map((c) => <option key={c.slug} value={c.slug}>{c.titulo}</option>)}
            </select>
            <FiChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
          </Field>
          {editions.length > 0 && kind === 'individual' && course === initialCourse && (
            <Field label={t.fieldDate} icon={TbCalendar}>
              <select value={edition} onChange={(e) => setEdition(e.target.value)} className={`${INPUT} cursor-pointer appearance-none pr-10!`}>
                <option value="">{t.dateAny}</option>
                {editions.map((ed) => <option key={ed.id} value={ed.id}>{formatDate(ed.fecha_inicio, locale)}</option>)}
              </select>
              <FiChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
            </Field>
          )}
        </div>

        <Field label={`${t.fieldName} *`} icon={TbUser}>
          <input required minLength={2} maxLength={120} value={form.nombre} onChange={(e) => set('nombre', e.target.value)} className={INPUT} autoComplete="name" />
        </Field>

        {kind === 'corporativo' && (
          <div className="grid gap-4 sm:grid-cols-[1.45fr_1fr]">
            <Field label={`${t.fieldCompany} *`} icon={TbBuildingCommunity}>
              <input required maxLength={140} value={form.empresa} onChange={(e) => set('empresa', e.target.value)} className={INPUT} autoComplete="organization" />
            </Field>
            <Field label={t.fieldPeople} icon={TbUsersGroup}>
              <input inputMode="numeric" pattern="[0-9]*" maxLength={4} value={form.n_personas} onChange={(e) => set('n_personas', e.target.value.replace(/\D/g, ''))} className={INPUT} />
            </Field>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.fieldEmail} icon={TbMail}>
            <input type="email" maxLength={160} value={form.email} onChange={(e) => set('email', e.target.value)} className={INPUT} autoComplete="email" />
          </Field>
          <Field label={t.fieldWhatsapp} icon={TbPhone}>
            <input type="tel" maxLength={30} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} className={INPUT} autoComplete="tel" placeholder="+51 9..." />
          </Field>
        </div>
        <p role={status === 'contact' ? 'alert' : undefined} className={`-mt-2 text-xs ${status === 'contact' ? 'font-semibold text-red-600' : 'text-slate-500'}`}>
          {status === 'contact' ? t.needContact : t.contactHint}
        </p>

        <Field label={t.fieldCity} icon={TbMapPin}>
          <input maxLength={80} value={form.ciudad} onChange={(e) => set('ciudad', e.target.value)} className={INPUT} autoComplete="address-level2" />
        </Field>

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-wari-navy">{t.fieldMessage}</span>
          <textarea
            rows={3}
            maxLength={2000}
            value={form.mensaje}
            onChange={(e) => set('mensaje', e.target.value)}
            placeholder={kind === 'corporativo' ? t.messagePlaceholderCorporate : undefined}
            className="form-input text-sm"
          />
        </label>

        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-600">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#559e32]" />
          <span>{t.privacy}</span>
        </label>

        <button type="submit" disabled={status === 'submitting'} className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-wari-deep px-6 py-4 text-lg font-semibold text-white transition-colors hover:bg-[#0e5a0c] disabled:opacity-70">
          <TbSend size={24} strokeWidth={1.6} />
          {status === 'submitting' ? t.submitting : t.submit}
        </button>
        {status === 'error' && <p role="alert" className="text-center text-sm font-semibold text-red-600">{t.error}</p>}

        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 pt-1 text-[15px] font-semibold text-wari-deep no-underline hover:underline">
            <FaWhatsapp size={20} /> {t.whatsappCta}
          </a>
        )}
      </form>
    </div>
  );
}

type IconType = React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

const INPUT = 'form-input pl-11! text-sm';

/** Campo con etiqueta navy e ícono, igual que el formulario del home (ContactForm). */
const Field: React.FC<{ label: string; icon: IconType; children: React.ReactNode }> = ({ label, icon: Icon, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-bold text-wari-navy">{label}</span>
    <span className="relative block">
      <Icon size={20} strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />
      {children}
    </span>
  </label>
);
