import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowRight } from 'react-icons/fi';
import { TbBuildingFactory2, TbCertificate, TbPlant2, TbUsersGroup } from 'react-icons/tb';
import type { Locale } from '@/locales/config';
import { routes } from '@/locales/pages';
import { training } from '@/locales/training';
import { media } from '@/lib/media';
import { HomeHeading } from '@/components/Section';

const ICONS = [TbBuildingFactory2, TbPlant2, TbUsersGroup, TbCertificate];

/** Teaser de capacitaciones en el home (misma composición que OriginTeaser). */
export const TrainingBanner: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = training[locale];
  const href = `/${locale}${routes.training}`;
  const image = media.ROASTED_COFFEE;
  return (
    <section className="bg-white py-14 lg:py-20">
      <div className="mx-auto grid max-w-[1624px] items-center gap-10 safe-x lg:grid-cols-2 lg:gap-14">
        <div className="relative order-last aspect-[16/9] overflow-hidden rounded-2xl lg:order-first lg:aspect-[1.6/1]">
          <Image src={image.src} alt={image.alt[locale]} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <HomeHeading eyebrow={t.eyebrow} title={`${t.title} ${t.titleAccent}`} subtitle={t.subtitle} />
          <ul className="mt-8 grid grid-cols-2 gap-5 sm:gap-6">
            {t.why.map((w, i) => {
              const Icon = ICONS[i];
              return (
                <li key={w.t} className="flex items-center gap-3">
                  <Icon strokeWidth={1.5} className="h-10 w-10 shrink-0 text-wari-green" />
                  <span className="text-sm font-semibold leading-snug text-wari-navy lg:text-base">{w.t}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <Link
              href={href}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-wari-green px-7 py-4 font-semibold text-white no-underline transition-colors hover:bg-wari-green-hover"
            >
              {t.ctaCatalog} <FiArrowRight size={18} />
            </Link>
            <Link href={`${href}#corporativo`} className="inline-flex items-center gap-2 font-semibold text-wari-navy no-underline hover:text-wari-green-hover">
              {t.ctaCorporate} <FiArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
