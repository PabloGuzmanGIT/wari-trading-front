import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiCalendar, FiCheck, FiMapPin } from 'react-icons/fi';
import { routes } from '@/locales/pages';
import { fill, training } from '@/locales/training';
import { courseJsonLd, pageMetadata, toLocale } from '@/lib/seo';
import { displayPrice, formatDate, getCourse, getCourses, type CourseEdition } from '@/lib/training';
import { PageHeader } from '@/components/Section';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { TrainingInterestForm } from '@/components/TrainingInterestForm';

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
    <li className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-bold text-wari-navy"><FiCalendar /> {formatDate(e.fecha_inicio, locale)}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500"><FiMapPin /> {e.lugar}</p>
        </div>
        <p className="text-lg font-extrabold text-wari-navy">S/ {e.precio_pen.toLocaleString('es-PE')}</p>
      </div>
      {confirmed ? (
        <p className="mt-3 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">{d.confirmed}</p>
      ) : (
        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={e.separados} aria-valuemin={0} aria-valuemax={e.cupo_minimo}>
            <div className="h-full rounded-full bg-wari-green" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs font-semibold text-slate-600">{fill(d.seatsProgress, { min: e.cupo_minimo, n: e.separados })}</p>
          <p className="text-xs text-slate-400">{fill(d.deadline, { date: formatDate(e.fecha_limite_confirmacion, locale) })}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
        <span className="text-slate-500">
          {left > 0 ? fill(d.seatsLeft, { n: left }) : d.full}
          {e.adelanto_pen > 0 && left > 0 ? ` · ${fill(d.deposit, { amount: e.adelanto_pen.toLocaleString('es-PE') })}` : ''}
        </span>
        {left > 0 && (
          <a href={`#fecha-${e.id}`} className="font-bold text-wari-deep no-underline hover:underline">{d.chooseDate}</a>
        )}
      </div>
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

      <PageHeader
        eyebrow={`${t.categories[c.categoria]} · ${t.status[c.estado]}`}
        title={c.titulo}
        subtitle={c.resumen}
        back={{ href: `/${locale}${routes.training}`, label: d.back }}
      >
        <a href="#lista" className="btn-primary justify-center no-underline">{t.interested}</a>
      </PageHeader>

      <section className="section-padding bg-white">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            {lists.filter(([, items]) => items.length).map(([title, items]) => (
              <div key={title}>
                <h2 className="mb-4 text-2xl font-extrabold tracking-tight text-slate-900">{title}</h2>
                <ul className="space-y-2.5">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 text-slate-700">
                      <FiCheck className="mt-1 shrink-0 text-wari-green" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <dl className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-[#fbfbfa]">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                  <dt className="shrink-0 font-semibold text-slate-500">{k}</dt>
                  <dd className="text-right font-semibold text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>

            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-900">{d.dates}</h2>
              {c.ediciones.length ? (
                <ul className="space-y-3">
                  {c.ediciones.map((e) => <EditionCard key={e.id} e={e} locale={locale} />)}
                </ul>
              ) : (
                <p className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">{t.noDate}</p>
              )}
              <p className="mt-3 text-xs text-slate-400">{d.policy}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section-padding bg-[#fbfbfa]">
        <TrainingInterestForm
          locale={locale}
          courses={all.map((x) => ({ slug: x.slug, titulo: x.titulo }))}
          editions={c.ediciones}
          initialCourse={c.slug}
        />
      </section>
    </div>
  );
}
