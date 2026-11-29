import React from 'react';
import type { Metadata } from 'next';
import { FiArrowRight, FiChevronDown } from 'react-icons/fi';
import {
  TbBuildingCommunity, TbBuildingFactory2, TbCalendarPlus, TbCash, TbCertificate, TbCircleCheck,
  TbClipboardText, TbCoffee, TbHeartHandshake, TbPlant2, TbUsersGroup, TbWorld,
} from 'react-icons/tb';
import { routes } from '@/locales/pages';
import { training } from '@/locales/training';
import { pageMetadata, toLocale } from '@/lib/seo';
import { getCourses } from '@/lib/training';
import { HomeHeading } from '@/components/Section';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';
import { TrainingCatalog } from '@/components/TrainingCatalog';
import { TrainingInterestForm } from '@/components/TrainingInterestForm';
import { BTN_LIME, BTN_OUTLINE_LIGHT, BTN_PRIMARY, CONTAINER, ICON_BOX, TrainingHero } from '@/components/training-ui';

interface Props {
  params: Promise<{ locale: string }>;
}

const WHY_ICONS = [TbBuildingFactory2, TbPlant2, TbUsersGroup, TbCertificate];
const CORP_ICONS = [TbCoffee, TbHeartHandshake, TbBuildingCommunity, TbWorld];
const STEP_ICONS = [TbClipboardText, TbCalendarPlus, TbCash, TbCircleCheck];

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

      <TrainingHero locale={locale} eyebrow={t.eyebrow} title={t.title} accent={t.titleAccent} subtitle={t.subtitle}>
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
          <a href="#cursos" className={BTN_PRIMARY}>
            {t.ctaCatalog} <FiArrowRight size={18} />
          </a>
          <a href="#corporativo" className={BTN_OUTLINE_LIGHT}>{t.ctaCorporate}</a>
        </div>
      </TrainingHero>

      {/* Por qué con nosotros */}
      <section className="bg-white py-14 lg:py-20">
        <div className={CONTAINER}>
          <HomeHeading eyebrow={t.eyebrow} title={t.whyTitle} />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
            {t.why.map((w, i) => {
              const Icon = WHY_ICONS[i];
              return (
                <li key={w.t} className="flex flex-col gap-4">
                  <span className={ICON_BOX}><Icon className="h-8 w-8" strokeWidth={1.6} /></span>
                  <div>
                    <h3 className="font-body! text-lg font-bold leading-snug text-wari-navy">{w.t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 lg:text-base">{w.d}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          {/* TODO: fotos reales de la planta, una cata y el tostador en operación. */}
        </div>
      </section>

      {/* Catálogo */}
      <section id="cursos" className="scroll-mt-28 bg-wari-cream py-14 lg:py-24">
        <div className={CONTAINER}>
          <div className="max-w-3xl">
            <HomeHeading eyebrow={t.eyebrow} title={t.catalogTitle} subtitle={t.catalogSubtitle} />
          </div>
          <div className="mt-10 lg:mt-12">
            <TrainingCatalog courses={courses} locale={locale} />
          </div>
        </div>
      </section>

      {/* Cómo se abre una fecha (aforo mínimo) — mismo diagrama que CapacityChain */}
      <section className="bg-white py-16 lg:py-24">
        <div className={CONTAINER}>
          <div className="max-w-4xl">
            <HomeHeading eyebrow={t.eyebrow} title={t.howTitle} subtitle={t.howSubtitle} />
          </div>
          <ol className="relative mt-10 grid gap-4 lg:mt-14 lg:grid-cols-4 lg:gap-0">
            {t.how.map((s, i) => (
              <li key={s.t} className="relative flex gap-4 lg:flex-col lg:gap-0 lg:pr-6">
                {i < t.how.length - 1 && (
                  <span className="absolute bottom-[-1rem] left-6 top-14 w-px bg-slate-200 lg:bottom-auto lg:left-14 lg:right-0 lg:top-6 lg:h-px lg:w-auto" aria-hidden="true" />
                )}
                <span className="relative z-10 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-wari-green bg-white text-wari-green ring-8 ring-white">
                  {React.createElement(STEP_ICONS[i], { size: 22, strokeWidth: 1.6 })}
                </span>
                <div className="pb-2 lg:mt-5">
                  <div className="text-[11px] font-bold tracking-[0.14em] text-wari-green">0{i + 1}</div>
                  <h3 className="font-body! mb-1 text-lg font-bold leading-snug text-wari-navy">{s.t}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Corporativo — verde bosque como la tarjeta «Vendo mi cosecha» */}
      <section className="bg-wari-forest py-14 text-white lg:py-24">
        <div className={`${CONTAINER} grid items-start gap-10 lg:grid-cols-12 lg:gap-14`}>
          <div className="lg:col-span-5">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-wari-lime">{t.corporateEyebrow}</p>
            <h2 className="font-body! text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-[clamp(2.4rem,3.1vw,3.25rem)] lg:leading-[1.1]">
              {t.corporateTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg lg:text-xl">{t.corporateSubtitle}</p>
            <a href="#corporativo" className={`${BTN_LIME} mt-8`}>
              {t.corporateCta} <FiArrowRight size={18} />
            </a>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {t.corporate.map((c, i) => {
              const Icon = CORP_ICONS[i];
              return (
                <li key={c.t} className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/5 p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-wari-lime/15 text-wari-lime">
                    <Icon className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="font-body! text-lg font-bold">{c.t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/75">{c.d}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-14 lg:py-24">
        <div className="mx-auto max-w-3xl safe-x">
          <HomeHeading eyebrow={t.eyebrow} title={t.faqTitle} center />
          <div className="mt-10 space-y-3">
            {t.faq.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-wari-navy [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <FiChevronDown className="flex-shrink-0 text-wari-green transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-5 text-sm leading-relaxed text-slate-600 sm:text-base">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Formulario: ancla #lista (individual) y #corporativo (empresas) */}
      <section className="bg-wari-cream py-14 lg:py-24">
        <span id="corporativo" className="block scroll-mt-28" aria-hidden="true" />
        <div className="safe-x">
          <TrainingInterestForm locale={locale} courses={courses.map((c) => ({ slug: c.slug, titulo: c.titulo }))} />
        </div>
      </section>
    </div>
  );
}
