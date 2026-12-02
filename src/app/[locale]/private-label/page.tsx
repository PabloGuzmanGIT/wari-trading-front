import Link from 'next/link';
import type { Metadata } from 'next';
import { pages, routes, quoteHref } from '@/locales/pages';
import { pageMetadata, toLocale } from '@/lib/seo';
import { PageHeader, SanitarySeal, SectionHeading } from '@/components/Section';
import { ContactForm } from '@/components/ContactForm';
import { FiArrowRight, FiChevronDown } from 'react-icons/fi';
import { SITE_URL } from '@/lib/company';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = pages[locale].privateLabel;
  return pageMetadata(locale, routes.privateLabel, t.metaTitle, t.metaDescription);
}

export default async function PrivateLabelPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  const t = pages[locale].privateLabel;
  const m = pages[locale].maquila;
  const where = { own: m.own, partner: m.partner, both: m.both };
  const url = `${SITE_URL}/${locale}${routes.privateLabel}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${SITE_URL}/#private-label`,
        name: t.title,
        serviceType: t.eyebrow,
        description: t.summary,
        url,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: ['PE', 'Worldwide'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: t.tableTitle,
          itemListElement: t.rows.map((r) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: r.s } })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };

  return (
    <div className="flex flex-col">
      <BreadcrumbJsonLd locale={locale} page="privateLabel" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle}>
        <Link href={quoteHref(locale, 'brand')} className="btn-primary no-underline">
          {t.cta} <FiArrowRight />
        </Link>
      </PageHeader>

      {/* Respuesta directa: el párrafo que buscadores e IA pueden citar tal cual. */}
      <section className="bg-white pt-12 lg:pt-16">
        <div className="container max-w-4xl">
          <p className="text-lg leading-relaxed text-slate-700">{t.summary}</p>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container">
          <SectionHeading title={t.productsTitle} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.products.map((p) => (
              <div key={p.t} className="rounded-2xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 mb-1">{p.t}</h3>
                <p className="text-sm text-slate-500">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-[#fbfbfa]">
        <div className="container">
          <SectionHeading title={t.stepsTitle} />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {t.steps.map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-white border border-slate-200 p-5">
                <span className="text-3xl font-extrabold text-emerald-200 font-headings">0{i + 1}</span>
                <h3 className="font-bold text-slate-900 mt-2">{s.t}</h3>
                <p className="text-sm text-slate-500 mt-1">{s.d}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:flex sm:items-start sm:gap-6">
            <SanitarySeal label={pages[locale].maquila.seal} />
            <div className="mt-4 sm:mt-0">
              <h3 className="font-bold text-slate-900">{t.sanitaryTitle}</h3>
              <p className="text-sm text-slate-600 mt-1">{t.sanitaryBody}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Productos, mínimos y dónde se fabrican */}
      <section className="section-padding bg-white">
        <div className="container">
          <SectionHeading title={t.tableTitle} />
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-sm min-w-[520px]">
              <thead className="bg-slate-900 text-white text-left">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t.cols.product}</th>
                  <th className="px-5 py-3 font-semibold">{t.cols.min}</th>
                  <th className="px-5 py-3 font-semibold">{t.cols.where}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {t.rows.map((r) => (
                  <tr key={r.s} className="align-top">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{r.s}</td>
                    <td className="px-5 py-3.5 text-slate-600">{r.min}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block whitespace-nowrap text-[11px] font-bold uppercase tracking-wider rounded-full px-2.5 py-1 ${r.w === 'own' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {where[r.w]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-3">{t.sampleNote}</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding bg-[#fbfbfa]">
        <div className="container max-w-3xl">
          <SectionHeading title={t.faqTitle} center />
          <div className="space-y-3">
            {t.faq.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white">
                <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer list-none font-semibold text-slate-900">
                  {f.q}
                  <FiChevronDown className="flex-shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>

          {/* Enlaces internos */}
          <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-body! text-lg font-bold text-slate-900">{t.relatedTitle}</h2>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href={`/${locale}${routes.maquila}`} className="inline-flex items-center gap-2 font-semibold text-wari-navy no-underline hover:text-wari-green-hover">
                {t.relatedCta} <FiArrowRight />
              </Link>
              <Link href={`/${locale}${routes.derivatives}`} className="inline-flex items-center gap-2 font-semibold text-wari-navy no-underline hover:text-wari-green-hover">
                {t.derivativesCta} <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <ContactForm locale={locale} initialNeed="brand" />
      </section>
    </div>
  );
}
