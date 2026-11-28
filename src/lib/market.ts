import { API_INTERNAL_URL } from '@/lib/config';

export interface MarketPrices {
  cacao_international: number;
  cafe_international: number;
  cacao_local: number;
  cafe_local: number;
  last_updated: string;
}

/**
 * Precios para el ticker, leídos en el SERVIDOR (red privada de Railway) para
 * que el HTML ya los traiga: Google y el primer pintado ven precios reales en
 * vez de "Actualizando precios...". Caché de 5 min; el navegador sigue
 * refrescando cada 2 min. Si el backend no responde (p. ej. en el build), null.
 */
export async function getMarketPrices(): Promise<MarketPrices | null> {
  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/market-prices`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as MarketPrices;
    return typeof data?.cacao_international === 'number' ? data : null;
  } catch {
    return null;
  }
}
