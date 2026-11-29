import type { Locale } from '@/locales/translations';
import { pages } from '@/locales/pages';
import { Hero } from '@/components/Hero';
import { AuthorityBar } from '@/components/AuthorityBar';
import { WorkWithUs } from '@/components/WorkWithUs';
import { CapacityChain } from '@/components/CapacityChain';
import { ProductCards } from '@/components/ProductCards';
import { MaquilaBanner } from '@/components/MaquilaBanner';
import { TrainingBanner } from '@/components/TrainingBanner';
import { OriginTeaser } from '@/components/OriginTeaser';
import { EudrTeaser } from '@/components/EudrTeaser';
import { MarketTeaser } from '@/components/MarketTeaser';
import { ContactForm } from '@/components/ContactForm';
import { toLocale } from '@/locales/config';

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = toLocale(raw);
  const t = pages[locale].home.quote;

  return (
    <div className="flex flex-col">
      <Hero locale={locale} />
      <AuthorityBar locale={locale} />
      <WorkWithUs locale={locale} />
      <OriginTeaser locale={locale} />
      <ProductCards locale={locale} />
      <CapacityChain locale={locale} />
      <MaquilaBanner locale={locale} />
      <TrainingBanner locale={locale} />
      {/* Dirigido a cooperativas peruanas: no aplica al comprador japonés. */}
      {locale !== 'ja' && <EudrTeaser locale={locale} />}
      <MarketTeaser locale={locale} />
      <section className="section-padding bg-white">
        <ContactForm locale={locale} title={t.title} subtitle={t.subtitle} />
      </section>
    </div>
  );
}
