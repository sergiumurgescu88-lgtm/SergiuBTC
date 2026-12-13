export interface EodhdCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function fetchEodhdCandles(
  symbol: string,
  startDate: string,
  endDate: string
): Promise<EodhdCandle[]> {
  try {
    const url = `/api/eodhd/historical?symbol=${encodeURIComponent(symbol)}&from=${encodeURIComponent(startDate)}&to=${encodeURIComponent(endDate)}`;
    const resp = await fetch(url, { cache: 'no-store' });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    }
    const data = await resp.json();
    const candles = data.candles || [];
    return candles.map((c: any) => ({
      date: c.date,
      open: Number(c.open),
      high: Number(c.high),
      low: Number(c.low),
      close: Number(c.close),
      volume: Number(c.volume || 0),
    }));
  } catch (err: any) {
    console.error('[EODHD Backtest] Fetch error:', err.message);
    return [];
  }
}

export function eodhdCandlesToCandlePoint(candles: EodhdCandle[]) {
  return candles.map((c) => ({
    time: Math.floor(new Date(c.date).getTime() / 1000),
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
    volume: c.volume,
  }));
}
