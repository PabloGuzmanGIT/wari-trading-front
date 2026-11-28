import React from 'react';
import { translations, type Locale } from '@/locales/translations';
import { FiChevronDown } from 'react-icons/fi';

/**
 * Componente de servidor con <details>: todas las respuestas quedan en el HTML
 * (Google las necesita para el schema FAQPage). `name` compartido hace que se
 * comporte como acordeón (una abierta a la vez) sin JavaScript.
 */
export const Faq: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = translations[locale].faq;

  return (
    <section id="faq" className="scroll-mt-24 bg-[#f8f8f4] px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-body! mb-8 text-center text-3xl font-bold tracking-tight text-wari-navy sm:text-4xl">{t.title}</h2>

        <div className="space-y-3">
          {t.items.map((item, i) => (
            <details
              key={item.q}
              name="faq"
              open={i === 0}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden"
            >
              <summary className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="font-semibold text-wari-navy text-sm sm:text-base">{item.q}</span>
                <FiChevronDown className="flex-shrink-0 text-slate-600 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 text-sm text-slate-700 leading-relaxed">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
