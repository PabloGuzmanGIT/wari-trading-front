import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import type { Locale } from '@/locales/config';
import { routes } from '@/locales/pages';
import { training } from '@/locales/training';
import { SectionHeading } from '@/components/Section';

/** Teaser de capacitaciones en el home. */
export const TrainingBanner: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = training[locale];
  const href = `/${locale}${routes.training}`;
  return (
    <section className="section-padding bg-[#fbfbfa]">
      <div className="container grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={href} className="btn-primary justify-center no-underline">
              {t.ctaCatalog} <FiArrowRight />
            </Link>
            <Link href={`${href}#corporativo`} className="btn-secondary justify-center no-underline">
              {t.ctaCorporate}
            </Link>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 lg:col-span-5">
          {t.why.map((w) => (
            <li key={w.t} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="font-bold leading-tight text-wari-navy">{w.t}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
