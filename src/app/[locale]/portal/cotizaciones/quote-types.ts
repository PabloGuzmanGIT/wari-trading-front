/** Tipos y utilidades compartidas del cotizador. */

export type ProductCode = 'cafe_tostado' | 'pasta_cacao' | 'chocolate' | 'otro';
export type Modalidad = 'producto_final' | 'maquila';
export type Estado = 'borrador' | 'enviada' | 'aceptada' | 'rechazada';

export interface Line {
  key?: string | null;
  concepto: string;
  detalle?: string;
  cantidad: number;
  unidad: string;
  costo_unitario: number;
  monto?: number;
}

/** Ítem tal como lo devuelve el backend (costos solo para admin). */
export interface ItemResult {
  producto: ProductCode;
  descripcion: string;
  modalidad: Modalidad;
  kg: number;
  unidades: number | null;
  peso_unidad_g: number | null;
  molido?: boolean | null;
  porcentaje_cacao?: number | null;
  precio_mp_skg?: number | null;
  kg_materia_prima?: number;
  materia_prima_nombre?: string;
  lineas?: Line[];
  costo_total?: number;
  margen_pct?: number;
  precio_total: number;
  precio_manual?: number | null;
  utilidad?: number;
  precio_kg?: number;
  precio_unidad?: number;
  avisos: string[];
}

export interface CatalogProduct {
  producto: Exclude<ProductCode, 'otro'>;
  nombre_es: string;
  nombre_en: string;
  peso_unidad_g: number;
  minimo_maquila_kg: number;
  materia_prima_nombre: string;
  precio_mp_hoy: boolean;
  porcentaje_cacao?: number;
  pesos_disponibles_g?: number[];
}

export interface AiDraft {
  cliente: { nombre: string | null; empresa: string | null; email: string | null; pais: string | null; idioma: 'es' | 'en' };
  moneda_sugerida: 'PEN' | 'USD';
  items: {
    producto: ProductCode;
    descripcion: string;
    modalidad: Modalidad;
    kg: number | null;
    unidades: number | null;
    peso_unidad_g: number | null;
    molido: boolean | null;
    porcentaje_cacao: number | null;
    notas: string;
  }[];
  datos_faltantes: string[];
  resumen: string;
  tipo_cambio_hoy: number | null;
  texto: string;
}

export const DRAFT_KEY = 'wari_quote_draft';

export const soles = (v: number | null | undefined) =>
  v == null ? '—' : `S/ ${v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const money = (v: number | null | undefined, moneda: 'PEN' | 'USD') =>
  v == null
    ? '—'
    : `${moneda === 'USD' ? 'US$' : 'S/'} ${v.toLocaleString(moneda === 'USD' ? 'en-US' : 'es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const toNum = (s: string): number | null => {
  const v = parseFloat(s.replace(',', '.'));
  return Number.isFinite(v) ? v : null;
};

export const ESTADO_LABEL: Record<Estado, { es: string; en: string; cls: string }> = {
  borrador: { es: 'Borrador', en: 'Draft', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  enviada: { es: 'Enviada', en: 'Sent', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  aceptada: { es: 'Aceptada', en: 'Accepted', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  rechazada: { es: 'Rechazada', en: 'Rejected', cls: 'bg-red-50 text-red-700 border-red-200' },
};
