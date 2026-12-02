import { company, SITE_URL } from '@/lib/company';
import { pages, routes } from '@/locales/pages';

export const dynamic = 'force-static';

/**
 * Versión extendida de /llms.txt para asistentes de IA (GEO): el texto de las
 * páginas de servicio en inglés y español, generado desde los mismos
 * diccionarios que la web para que nunca se desincronice.
 */
type Lang = 'en' | 'es';

const L = {
  en: { where: 'Where', from: 'From', lead: 'Lead time', faq: 'FAQ', steps: 'How it works', url: 'Page' },
  es: { where: 'Dónde', from: 'Desde', lead: 'Plazo', faq: 'Preguntas frecuentes', steps: 'Cómo trabajamos', url: 'Página' },
} as const;

function section(lang: Lang): string[] {
  const m = pages[lang].maquila;
  const pl = pages[lang].privateLabel;
  const l = L[lang];
  const where = { own: m.own, partner: m.partner, both: m.both };
  return [
    `## ${m.title}`,
    `${l.url}: ${SITE_URL}/${lang}${routes.maquila}`,
    '',
    m.summary,
    '',
    `### ${m.tableTitle}`,
    ...m.rows.map((r) => `- ${r.s} — ${l.from}: ${r.min}; ${l.lead}: ${r.time}; ${l.where}: ${where[r.w]}`),
    m.note,
    m.sampleNote,
    '',
    `### ${m.stepsTitle}`,
    ...m.steps.map((s, i) => `${i + 1}. ${s.t}: ${s.d}`),
    '',
    `### ${m.faqTitle}`,
    ...m.faq.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, '']),
    `## ${pl.title}`,
    `${l.url}: ${SITE_URL}/${lang}${routes.privateLabel}`,
    '',
    pl.summary,
    '',
    `### ${pl.tableTitle}`,
    ...pl.rows.map((r) => `- ${r.s} — ${l.from}: ${r.min}; ${l.where}: ${where[r.w]}`),
    pl.sampleNote,
    '',
    `### ${pl.stepsTitle}`,
    ...pl.steps.map((s, i) => `${i + 1}. ${s.t}: ${s.d}`),
    '',
    `### ${pl.faqTitle}`,
    ...pl.faq.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, '']),
  ];
}

export function GET() {
  const lines = [
    `# ${company.name} (${company.legalName}) — full text`,
    '',
    company.description.en,
    '',
    `Contact (international): ${company.email.en} · Quote: ${SITE_URL}/en${routes.quote}`,
    '',
    ...section('en'),
    '---',
    '',
    `# ${company.name} — texto completo (español)`,
    '',
    company.description.es,
    '',
    `Contacto (Perú): ${company.email.es} · Cotización: ${SITE_URL}/es${routes.quote}`,
    '',
    ...section('es'),
  ];
  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
