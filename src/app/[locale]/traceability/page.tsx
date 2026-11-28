import Link from 'next/link';
import type { Metadata } from 'next';
import { translations, type Locale } from '@/locales/translations';
import { quoteHref } from '@/locales/pages';
import { pageMetadata, toLocale } from '@/lib/seo';
import { FiArrowLeft, FiCheck, FiShield } from 'react-icons/fi';
import { BreadcrumbJsonLd } from '@/components/BreadcrumbJsonLd';

interface Props {
  params: Promise<{ locale: string }>;
}

const UI = {
  es: {
    title: 'Trazabilidad y cumplimiento EUDR',
    desc: 'Información de origen por lote y documentación de debida diligencia EUDR para compradores de café y cacao del VRAEM.',
    back: 'Volver a inicio', coop: 'Pedir diagnóstico gratuito (cooperativas)', buy: 'Comprar lotes con expediente EUDR',
  },
  en: {
    title: 'Traceability and EUDR compliance',
    desc: 'Lot-level origin information and EUDR due-diligence documentation for buyers of VRAEM coffee and cocoa.',
    back: 'Back home', coop: 'Request a free assessment (cooperatives)', buy: 'Buy lots with an EUDR file',
  },
  ja: {
    title: 'トレーサビリティと EUDR 対応',
    desc: 'VRAEM 産コーヒー・カカオのバイヤー様向けに、ロット単位の産地情報と EUDR デューデリジェンス書類をご用意します。',
    back: 'ホームに戻る', coop: '無料診断を依頼する（協同組合向け）', buy: 'EUDR 書類付きロットを購入する',
  },
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  return pageMetadata(locale, '/traceability', UI[locale].title, UI[locale].desc);
}

export default async function TraceabilityPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = toLocale(raw);
  const t = translations[locale].trace;
  const ui = UI[locale];

  return (
    <div className="section-padding bg-slate-50 flex-grow min-h-screen">
      <BreadcrumbJsonLd locale={locale} page="traceability" />
      <div className="container max-w-3xl">
        <Link href={`/${locale}`} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm font-semibold mb-8 no-underline">
          <FiArrowLeft />
          {ui.back}
        </Link>

        <span className="inline-flex items-center gap-2 text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
          <FiShield size={13} /> EUDR
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">{t.title}</h1>
        <p className="text-lg text-slate-500 mb-6">{t.subtitle}</p>
        <p className="text-sm text-slate-600 leading-relaxed mb-8">{t.body}</p>

        <ul className="space-y-3 mb-8">
          {t.points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-sm text-slate-700 font-medium bg-white border border-slate-100 rounded-xl p-4">
              <FiCheck className="text-emerald-500 flex-shrink-0 mt-0.5" />
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <p className="text-xs text-slate-400 italic mb-10">{t.disclaimer}</p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href={quoteHref(locale, 'eudr')} className="btn-primary no-underline justify-center">
            {ui.coop}
          </Link>
          <Link href={quoteHref(locale, 'grain')} className="btn-secondary no-underline justify-center">
            {ui.buy}
          </Link>
        </div>
      </div>
    </div>
  );
}
