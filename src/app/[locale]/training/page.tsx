import type { Metadata } from 'next';
import { FiArrowRight, FiChevronDown } from 'react-icons/fi';
import { TbBuildingFactory2, TbCertificate, TbPlant2, TbUsersGroup } from 'react-icons/tb';
import { routes } from '@/locales/pages';
import { training } from '@/locales/training';
import { pageMetadata, toLocale } from '@/lib/seo';
import { getCourses } from '@/lib/training';
import { PageHeader, SectionHeading } from '@/components/Section';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { TrainingCatalog } from '@/components/TrainingCatalog';
import { TrainingInterestForm } from '@/components/TrainingInterestForm';

interface Props {
  params: Promise<{ locale: string }>;
}

const WHY_ICONS = [TbBuildingFactory2, TbPlant2, TbUsersGroup, TbCertificate];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = training[locale];
  return pageMetadata(locale, routes.training, t.metaTitle, t.metaDescription);
}

export default async function TrainingPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  const t = training[locale];
  const courses = await getCourses(locale);

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="training" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <PageHeader eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#cursos" className="btn-primary justify-center no-underline">
            {t.ctaCatalog} <FiArrowRight />
          </a>
          <a href="#corporativo" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-5 py-3 font-semibold text-white no-underline hover:bg-white/10">
            {t.ctaCorporate}
          </a>
        </div>
      </PageHeader>

      {/* Por qué con nosotros */}
      <section className="section-padding bg-white">
        <div className="container">
          <SectionHeading title={t.whyTitle} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.why.map((w, i) => {
              const Icon = WHY_ICONS[i];
              return (
                <div key={w.t}>
                  <Icon size={40} strokeWidth={1.5} className="mb-3 text-wari-deep" />
                  <h3 className="font-bold text-slate-900">{w.t}</h3>
                  <p className="mt-1 text-sm text-slate-500">{w.d}</p>
                </div>
              );
            })}
          </div>
          {/* TODO: fotos reales de la planta, una cata y el tostador en operación. */}
        </div>
      </section>

      {/* Catálogo */}
      <section id="cursos" className="section-padding scroll-mt-20 bg-[#fbfbfa]">
        <div className="container">
          <SectionHeading title={t.catalogTitle} subtitle={t.catalogSubtitle} />
          <TrainingCatalog courses={courses} locale={locale} />
        </div>
      </section>

      {/* Cómo se abre una fecha (aforo mínimo) */}
      <section className="section-padding bg-white">
        <div className="container">
          <SectionHeading title={t.howTitle} subtitle={t.howSubtitle} />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.how.map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500 font-bold text-white">{i + 1}</span>
                <div>
                  <h3 className="font-bold text-slate-900">{s.t}</h3>
                  <p className="text-sm text-slate-500">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Corporativo */}
      <section className="section-padding bg-emerald-800 text-white">
        <div className="container grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow={t.corporateEyebrow} title={t.corporateTitle} subtitle={t.corporateSubtitle} dark />
            <a href="#corporativo" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-headings font-semibold text-emerald-800 no-underline transition-colors hover:bg-emerald-50">
              {t.corporateCta} <FiArrowRight />
            </a>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {t.corporate.map((c) => (
              <li key={c.t} className="rounded-2xl border border-white/15 bg-white/5 p-5">
                <h3 className="font-bold">{c.t}</h3>
                <p className="mt-1 text-sm text-emerald-100/85">{c.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding bg-white">
        <div className="container max-w-3xl">
          <SectionHeading title={t.faqTitle} center />
          <div className="space-y-3">
            {t.faq.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-semibold text-slate-900">
                  {f.q}
                  <FiChevronDown className="flex-shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-5 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Formulario: ancla #lista (individual) y #corporativo (empresas) */}
      <section className="section-padding bg-[#fbfbfa]">
        <span id="corporativo" className="block scroll-mt-24" aria-hidden="true" />
        <TrainingInterestForm locale={locale} courses={courses.map((c) => ({ slug: c.slug, titulo: c.titulo }))} />
      </section>
    </div>
  );
}
