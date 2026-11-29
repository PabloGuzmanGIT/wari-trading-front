import { API_INTERNAL_URL } from '@/lib/config';
import { company } from '@/lib/company';
import { media } from '@/lib/media';
import { pages } from '@/locales/pages';
import { translations, type Locale } from '@/locales/translations';

/**
 * Catálogo de productos desde el backend (/api/catalogo, CMS en /portal/productos).
 * - retail → /tienda: presentaciones con precio S/, pedido por WhatsApp.
 * - corporativo → /products: sin precio (la API nunca lo envía), MOQ + cotización.
 * Si la API no responde, los 3 productos corporativos históricos salen del copy
 * estático (locales/pages.ts) para que /products no quede vacío.
 */
export type Linea = 'retail' | 'corporativo';
export type Categoria = 'cafe' | 'cacao' | 'chocolate' | 'derivado' | 'maquila' | 'private_label';

export interface Presentacion {
  id: number;
  etiqueta: string;
  peso_g: number | null;
  molienda: 'grano' | 'molido' | 'na';
  precio_pen: number | null;
  sku: string | null;
  disponible: boolean;
}

export interface Oferta { t: string; d: string; moq?: string | null; propio?: boolean | null }
export interface ImagenPublica { url: string; alt: string }

export interface ProductoResumen {
  slug: string;
  linea: Linea;
  categoria: Categoria;
  destacado: boolean;
  origen: string | null;
  moq_kg: number | null;
  propio: boolean;
  cotizador_codigo: string | null;
  nombre: string;
  eyebrow: string;
  resumen: string;
  notas: string[];
  portada: ImagenPublica | null;
  precio_desde_pen: number | null;
  presentaciones: Presentacion[];
  updated_at: string | null;
}

export interface ProductoDetalle extends ProductoResumen {
  descripcion: string;
  ofertas: Oferta[];
  specs: [string, string][];
  imagenes: ImagenPublica[];
}

const REVALIDATE = 300;

/* ---------------------------------------------------------------------------
 * Fallback estático (solo corporativo)
 * ------------------------------------------------------------------------- */
const FALLBACK_IMG = { coffee: media.COFFEE_MAIN, cocoa: media.COCOA_MAIN, derivatives: media.COCOA_NIBS } as const;

function fallbackProduct(slug: 'coffee' | 'cocoa' | 'derivatives', locale: Locale): ProductoDetalle {
  const t = pages[locale].products;
  const nav = translations[locale].nav;
  const specs = translations[locale].specs;
  const img = FALLBACK_IMG[slug];
  const base = {
    slug,
    linea: 'corporativo' as const,
    destacado: true,
    origen: null,
    propio: true,
    cotizador_codigo: null,
    notas: [],
    portada: { url: img.src, alt: img.alt[locale] },
    imagenes: [{ url: img.src, alt: img.alt[locale] }],
    precio_desde_pen: null,
    presentaciones: [],
    updated_at: null,
  };
  if (slug === 'derivatives') {
    const d = t.derivatives;
    return {
      ...base,
      categoria: 'derivado',
      moq_kg: company.plant.coffeeRoasterKgBatch,
      nombre: nav.derivatives,
      eyebrow: d.eyebrow,
      resumen: d.subtitle,
      descripcion: d.subtitle,
      ofertas: d.items.map((i) => ({ t: i.t, d: i.d, moq: i.moq, propio: i.own })),
      specs: [],
    };
  }
  const p = t[slug];
  return {
    ...base,
    categoria: slug === 'coffee' ? 'cafe' : 'cacao',
    moq_kg: 1000,
    nombre: slug === 'coffee' ? nav.coffee : nav.cocoa,
    eyebrow: p.eyebrow,
    resumen: p.subtitle,
    descripcion: p.subtitle,
    ofertas: p.offers,
    specs: specs[slug].rows as [string, string][],
  };
}

const FALLBACK_SLUGS = ['coffee', 'cocoa', 'derivatives'] as const;
const isFallbackSlug = (s: string): s is (typeof FALLBACK_SLUGS)[number] =>
  (FALLBACK_SLUGS as readonly string[]).includes(s);

/* ---------------------------------------------------------------------------
 * API
 * ------------------------------------------------------------------------- */
export async function getCatalog(
  locale: Locale,
  opts: { linea?: Linea; destacado?: boolean } = {},
): Promise<ProductoResumen[]> {
  const q = new URLSearchParams({ locale });
  if (opts.linea) q.set('linea', opts.linea);
  if (opts.destacado != null) q.set('destacado', String(opts.destacado));
  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/catalogo?${q}`, {
      next: { revalidate: REVALIDATE, tags: ['catalogo'] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (err) {
    console.error('Error fetching catalog:', err);
    if (opts.linea === 'retail') return [];
    return FALLBACK_SLUGS.map((s) => fallbackProduct(s, locale));
  }
}

export async function getProduct(slug: string, locale: Locale): Promise<ProductoDetalle | null> {
  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/catalogo/${encodeURIComponent(slug)}?locale=${locale}`, {
      next: { revalidate: REVALIDATE, tags: ['catalogo'] },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (err) {
    console.error('Error fetching product:', err);
    return isFallbackSlug(slug) ? fallbackProduct(slug, locale) : null;
  }
}

/* ---------------------------------------------------------------------------
 * Utilidades de presentación
 * ------------------------------------------------------------------------- */
export const soles = (v: number) =>
  `S/ ${v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** "1 000 kg" / "1 TM" para el MOQ corporativo. */
export function formatMoq(kg: number | null, locale: Locale): string | null {
  if (kg == null) return null;
  if (kg >= 1000 && kg % 1000 === 0) return `${kg / 1000} ${locale === 'en' ? 'MT' : locale === 'ja' ? 't' : 'TM'}`;
  return `${kg.toLocaleString('es-PE')} kg`;
}

/** Ruta pública según la línea. */
export const productPath = (p: { linea: Linea; slug: string }) =>
  `${p.linea === 'retail' ? '/tienda' : '/products'}/${p.slug}`;

/** Foto por defecto según la categoría, mientras el producto no tenga imagen en el CMS. */
const CATEGORY_IMG: Record<Categoria, { src: string; alt: Record<Locale, string> }> = {
  cafe: media.COFFEE_MAIN,
  cacao: media.COCOA_MAIN,
  chocolate: media.COCOA_NIBS,
  derivado: media.COCOA_NIBS,
  maquila: media.ROASTED_COFFEE,
  private_label: media.ROASTED_COFFEE,
};

/** Portada a mostrar: la del CMS o la de su categoría (nunca un hueco vacío). */
export function coverFor(p: Pick<ProductoResumen, 'portada' | 'categoria' | 'linea'>, locale: Locale): ImagenPublica {
  if (p.portada) return p.portada;
  // Café de tienda = café tostado (no el grano verde de la línea corporativa).
  const img = p.linea === 'retail' && p.categoria === 'cafe' ? media.ROASTED_COFFEE : CATEGORY_IMG[p.categoria] ?? media.COFFEE_MAIN;
  return { url: img.src, alt: img.alt[locale] };
}
