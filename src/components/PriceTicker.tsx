'use client';

import React, { useEffect, useState } from 'react';
import { translations } from '@/locales/translations';
import { FiTrendingUp, FiRefreshCw } from 'react-icons/fi';
import { API_BASE_URL } from '@/lib/config';
import { BCP47, type Locale } from '@/locales/config';
import type { MarketPrices } from '@/lib/market';

// Zona fija: el servidor (UTC) y el navegador deben formatear igual la hora,
// si no React marca error de hidratación. Fechas del negocio en hora de Lima.
const TIME_ZONE = 'America/Lima';

/**
 * Ticker de precios. Recibe `initialPrices` del servidor (layout) para que el
 * HTML ya traiga los precios; luego se refresca en el navegador cada 2 min.
 */
export const PriceTicker: React.FC<{ locale: Locale; initialPrices: MarketPrices | null }> = ({ locale, initialPrices }) => {
  const ui = { es: { source: 'Fuente: ICE', refresh: 'Refrescar Precios' }, en: { source: 'Source: ICE', refresh: 'Refresh Prices' }, ja: { source: '出典：ICE', refresh: '価格を更新' } }[locale];
  const t = translations[locale].hero;

  const [prices, setPrices] = useState<MarketPrices | null>(initialPrices);
  const [loading, setLoading] = useState(!initialPrices);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPrices = async (force = false) => {
    try {
      setRefreshing(true);
      const url = `${API_BASE_URL}/api/market-prices${force ? '?force=true' : ''}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPrices(data);
      }
    } catch (err) {
      console.error('Error fetching prices:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Con precios del servidor no hace falta pedirlos al montar.
    if (!initialPrices) {
      const loadPrices = async () => { await fetchPrices(); };
      loadPrices();
    }
    // Actualizar cada 2 minutos
    const interval = setInterval(fetchPrices, 120000);
    return () => clearInterval(interval);
    // Solo al montar: initialPrices es el valor inicial del servidor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Hora en Lima; si el dato no es de hoy, antepone la fecha (un precio de otro día queda a la vista). */
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const fmt = (o: Intl.DateTimeFormatOptions) => date.toLocaleString(BCP47[locale], { timeZone: TIME_ZONE, ...o });
    const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
    // 24 h en todos los idiomas: "p. m."/"PM" varía entre Node y navegadores.
    const time = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    return day(date) === day(new Date()) ? time : `${fmt({ day: '2-digit', month: '2-digit' })} ${time}`;
  };

  if (loading) {
    return (
      <div className="ticker-wrap flex justify-center items-center">
        <p className="text-white text-xs font-semibold animate-pulse">
          {t.tickerLoading}
        </p>
      </div>
    );
  }

  // Generamos múltiples duplicados de la lista para que la animación de la marquesina sea fluida y continua
  const tickerItems = prices
    ? [
        { label: t.tickerCacao, value: `$${prices.cacao_international.toLocaleString('en-US')} USD/MT`, type: 'up' },
        { label: t.tickerCafe, value: `$${prices.cafe_international.toFixed(2)} USD/lb`, type: 'up' },
        { label: `${t.tickerCompra} (Cacao)`, value: `S/. ${prices.cacao_local.toFixed(2)}`, type: 'local' },
        { label: `${t.tickerCompra} (Café)`, value: `S/. ${prices.cafe_local.toFixed(2)}`, type: 'local' },
      ]
    : [];

  // Duplicar el array de items para crear una marquesina infinita sin cortes
  const repeatedItems = [...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems];

  return (
    <div className="ticker-wrap relative z-20 flex justify-between items-center w-full">
      <div className="flex-1 overflow-hidden relative">
        <div className="ticker">
          {repeatedItems.map((item, idx) => (
            <div
              key={idx}
              className={`ticker-item ${item.type === 'up' ? 'up' : 'local'}`}
              aria-hidden={idx >= tickerItems.length ? true : undefined}
            >
              <FiTrendingUp />
              <span>{item.label}:</span>
              <span className="font-bold">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
      
      {prices && (
        <div className="hidden md:flex items-center px-4 border-l border-slate-800 text-[10px] text-slate-400 gap-2 whitespace-nowrap h-full">
          <span>
            {t.tickerUpdated}: {formatTime(prices.last_updated)} | {ui.source}
          </span>
          <button
            onClick={() => fetchPrices(true)}
            disabled={refreshing}
            className={`hover:text-white transition-colors cursor-pointer ${refreshing ? 'animate-spin' : ''}`}
            title={ui.refresh}
            aria-label={ui.refresh}
          >
            <FiRefreshCw size={12} />
          </button>
        </div>
      )}
    </div>
  );
};
