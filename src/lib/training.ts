import { API_INTERNAL_URL } from '@/lib/config';

export type CourseCategory = 'cafe' | 'cacao' | 'tostado' | 'marketing' | 'origen' | 'corporativo';
export type CourseFormat = 'planta' | 'in_company' | 'gira';
export type CourseLevel = 'inicial' | 'intermedio' | 'avanzado';
export type CourseStatus = 'borrador' | 'en_preparacion' | 'abierto' | 'cerrado';

export interface CourseEdition {
  id: number;
  fecha_inicio: string;
  lugar: string;
  cupo_minimo: number;
  cupo_maximo: number;
  separados: number;
  fecha_limite_confirmacion: string;
  precio_pen: number;
  adelanto_pen: number;
  estado: 'tentativa' | 'confirmada' | 'reprogramada';
}

export interface CourseSummary {
  slug: string;
  categoria: CourseCategory;
  formato: CourseFormat;
  nivel: CourseLevel;
  duracion_horas: number | null;
  precio_referencial_pen: number | null;
  estado: CourseStatus;
  destacado: boolean;
  imagen_url: string | null;
  titulo: string;
  resumen: string;
  publico: string;
  ediciones: CourseEdition[];
}

export interface CourseDetail extends CourseSummary {
  aprendizajes: string[];
  temario: string[];
  incluye: string[];
}

/** Los cursos existen en es/en: /ja usa el inglés. */
const courseLocale = (l: string) => (l === 'es' ? 'es' : 'en');

/** Catálogo desde el backend. Si la API no responde, devuelve [] (la UI muestra el aviso). */
export async function getCourses(locale: string): Promise<CourseSummary[]> {
  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/cursos?locale=${courseLocale(locale)}`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch (err) {
    console.error('Error fetching courses:', err);
    return [];
  }
}

export async function getCourse(slug: string, locale: string): Promise<CourseDetail | null> {
  try {
    const res = await fetch(
      `${API_INTERNAL_URL}/api/cursos/${encodeURIComponent(slug)}?locale=${courseLocale(locale)}`,
      { next: { revalidate: 120 } },
    );
    if (!res.ok) return null;
    return res.json();
  } catch (err) {
    console.error('Error fetching course:', err);
    return null;
  }
}

/** Precio a mostrar: el de la próxima edición o el referencial. null = por confirmar. */
export function displayPrice(c: CourseSummary): number | null {
  return c.ediciones[0]?.precio_pen ?? c.precio_referencial_pen;
}

export function formatDate(iso: string, locale: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(
    locale === 'es' ? 'es-PE' : locale === 'ja' ? 'ja-JP' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' },
  );
}
