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
  // 1. Încearcă EODHD
  try {
    const url = `/api/eodhd/historical?symbol=${encodeURIComponent(symbol)}&from=${encodeURIComponent(startDate)}&to=${encodeURIComponent(endDate)}`;
    const resp = await fetch(url, { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      const candles = data.candles || [];
      if (candles.length > 0) {
        console.log('[EODHD] Încărcate', candles.length, 'lumânări');
        return candles.map((c: any) => ({
          date: c.date,
          open: Number(c.open),
          high: Number(c.high),
          low: Number(c.low),
          close: Number(c.close),
          volume: Number(c.volume || 0),
        }));
      }
    }
  } catch (err: any) {
    console.warn('[EODHD] Eșec, încerc fallback Qlib:', err.message);
  }

  // 2. FALLBACK: citește de la Qlib (date locale CSV)
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 30);
    const qlibUrl = `/api/qlib/features?symbol=${encodeURIComponent(symbol)}&days=${days}`;
    const resp = await fetch(qlibUrl, { cache: 'no-store' });
    if (!resp.ok) throw new Error('Qlib HTTP ' + resp.status);
    const data = await resp.json();
    const feats = data.features || [];
    console.log('[Qlib Fallback] Încărcate', feats.length, 'lumânări');
    return feats.map((f: any) => ({
      date: String(f.date).split(' ')[0],
      open: Number(f.open),
      high: Number(f.high),
      low: Number(f.low),
      close: Number(f.close),
      volume: Number(f.volume || 0),
    }));
  } catch (err: any) {
    console.error('[Qlib Fallback] Eșec:', err.message);
    throw new Error('Nu s-au putut încărca date pentru ' + symbol + '. Verifică conexiunea la server.');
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
