import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiArrowRight, FiCalendar, FiCheck, FiMapPin } from 'react-icons/fi';
import { routes } from '@/locales/pages';
import { fill, training } from '@/locales/training';
import { courseJsonLd, pageMetadata, toLocale } from '@/lib/seo';
import { displayPrice, formatDate, getCourse, getCourses, type CourseEdition } from '@/lib/training';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { TrainingInterestForm } from '@/components/TrainingInterestForm';
import { BTN_PRIMARY, CONTAINER, TrainingHero } from '@/components/training-ui';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const c = await getCourse(slug, locale);
  if (!c) return { title: training[locale].detail.back, robots: { index: false } };
  return pageMetadata(locale, `${routes.training}/${c.slug}`, c.titulo, c.resumen);
}

function EditionCard({ e, locale }: { e: CourseEdition; locale: ReturnType<typeof toLocale> }) {
  const d = training[locale].detail;
  const confirmed = e.estado === 'confirmada';
  const left = Math.max(0, e.cupo_maximo - e.separados);
  const pct = Math.min(100, Math.round((e.separados / e.cupo_minimo) * 100));
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-lg font-bold text-wari-navy"><FiCalendar className="text-wari-green" /> {formatDate(e.fecha_inicio, locale)}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><FiMapPin className="text-wari-green" /> {e.lugar}</p>
        </div>
        <p className="text-2xl font-bold text-wari-navy">S/ {e.precio_pen.toLocaleString('es-PE')}</p>
      </div>
      {confirmed ? (
        <p className="self-start rounded-full bg-[#eff7e6] px-3 py-1 text-xs font-bold uppercase tracking-wider text-wari-deep">{d.confirmed}</p>
      ) : (
        <div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={e.separados} aria-valuemin={0} aria-valuemax={e.cupo_minimo}>
            <div className="h-full rounded-full bg-wari-green" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm font-semibold text-wari-navy">{fill(d.seatsProgress, { min: e.cupo_minimo, n: e.separados })}</p>
          <p className="text-xs text-slate-500">{fill(d.deadline, { date: formatDate(e.fecha_limite_confirmacion, locale) })}</p>
        </div>
      )}
      <p className="text-sm text-slate-600">
        {left > 0 ? fill(d.seatsLeft, { n: left }) : d.full}
        {e.adelanto_pen > 0 && left > 0 ? ` · ${fill(d.deposit, { amount: e.adelanto_pen.toLocaleString('es-PE') })}` : ''}
      </p>
      {left > 0 && (
        <a
          href={`#fecha-${e.id}`}
          className="flex items-center justify-center gap-2.5 rounded-xl bg-wari-green px-5 py-3.5 font-bold text-white no-underline transition-colors hover:bg-wari-green-hover"
        >
          {d.chooseDate} <FiArrowRight size={18} />
        </a>
      )}
    </li>
  );
}

export default async function CoursePage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const t = training[locale];
  const d = t.detail;
  const [c, all] = await Promise.all([getCourse(slug, locale), getCourses(locale)]);
  if (!c) notFound();

  const price = displayPrice(c);
  const facts: [string, string][] = [
    [d.audience, c.publico],
    [d.format, t.formats[c.formato]],
    [d.level, t.levels[c.nivel]],
    ...(c.duracion_horas != null ? ([[d.duration, `${c.duracion_horas} ${t.hours}`]] as [string, string][]) : []),
    [d.price, price != null ? `${t.priceFrom} S/ ${price.toLocaleString('es-PE')}` : t.priceAsk],
  ];
  const lists: [string, string[]][] = [
    [d.learn, c.aprendizajes],
    [d.syllabus, c.temario],
    [d.includes, c.incluye],
  ];

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="training" extra={[c.titulo, `${routes.training}/${c.slug}`]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd(locale, c)) }} />

      <TrainingHero
        locale={locale}
        eyebrow={`${t.categories[c.categoria]} · ${t.status[c.estado]}`}
        title={c.titulo}
        subtitle={c.resumen}
        back={{ href: `/${locale}${routes.training}`, label: d.back }}
      >
        <a href="#lista" className={BTN_PRIMARY}>
          {t.interested} <FiArrowRight size={18} />
        </a>
      </TrainingHero>

      <section className="bg-white py-14 lg:py-20">
        <div className={`${CONTAINER} grid gap-10 lg:grid-cols-12 lg:gap-14`}>
          <div className="space-y-10 lg:col-span-7">
            {lists.filter(([, items]) => items.length).map(([title, items]) => (
              <div key={title}>
                <h2 className="font-body! mb-5 text-2xl font-bold tracking-tight text-wari-navy sm:text-3xl">{title}</h2>
                <ul className="flex flex-col gap-3 text-base text-slate-800">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <FiCheck size={20} strokeWidth={2.6} className="mt-0.5 shrink-0 text-wari-green" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <dl className="divide-y divide-[#e0d8cc] rounded-2xl bg-wari-cream">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-6 py-4 text-sm sm:text-base">
                  <dt className="shrink-0 font-semibold text-slate-600">{k}</dt>
                  <dd className="text-right font-bold text-wari-navy">{v}</dd>
                </div>
              ))}
            </dl>

            <div>
              <div className="mb-4 flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.16em] text-wari-navy">
                {d.dates}
                <span className="h-px grow bg-slate-300" aria-hidden="true" />
              </div>
              {c.ediciones.length ? (
                <ul className="space-y-4">
                  {c.ediciones.map((e) => <EditionCard key={e.id} e={e} locale={locale} />)}
                </ul>
              ) : (
                <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-slate-600">{t.noDate}</p>
              )}
              <p className="mt-3 text-sm text-slate-500">{d.policy}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-wari-cream py-14 lg:py-24">
        <div className="safe-x">
          <TrainingInterestForm
            locale={locale}
            courses={all.map((x) => ({ slug: x.slug, titulo: x.titulo }))}
            editions={c.ediciones}
            initialCourse={c.slug}
          />
        </div>
      </section>
    </div>
  );
}
