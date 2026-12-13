import axios from 'axios';

const EODHD_API_KEY = process.env['EODHD_API_KEY'] || '';

const client = axios.create({
  timeout: 15000,
});

export interface HistoricalCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicator {
  date: string;
  value: number;
}

const SYMBOL_MAP: Record<string, string> = {
  BTCUSD: 'BTC-USD.CC',
  XAUUSD: 'XAUUSD.FOREX',
  ETHUSD: 'ETH-USD.CC',
};

function mapSymbol(symbol: string): string {
  return SYMBOL_MAP[symbol] || symbol;
}

export async function fetchHistoricalData(
  symbol: string,
  from: string,
  to: string,
  period: string = 'd'
): Promise<HistoricalCandle[]> {
  if (!EODHD_API_KEY) {
    console.warn('[EODHD] API key not configured');
    return [];
  }

  const mapped = mapSymbol(symbol);
  const url = `https://eodhd.com/api/eod/${mapped}`;

  try {
    const resp = await client.get(url, {
      params: {
        api_token: EODHD_API_KEY,
        fmt: 'json',
        from,
        to,
        period,
      },
    });

    const data = resp.data || [];
    return data.map((d: any) => ({
      date: d.date,
      open: Number(d.open),
      high: Number(d.high),
      low: Number(d.low),
      close: Number(d.close),
      volume: Number(d.volume || 0),
    }));
  } catch (err: any) {
    console.error('[EODHD] Historical data error:', err.message, err.config?.url);
    return [];
  }
}

export async function fetchTechnicalIndicators(
  symbol: string,
  function_name: string,
  period: number = 14
): Promise<TechnicalIndicator[]> {
  if (!EODHD_API_KEY) {
    console.warn('[EODHD] API key not configured');
    return [];
  }

  const mapped = mapSymbol(symbol);
  const url = `https://eodhd.com/api/technical/${mapped}`;

  try {
    const resp = await client.get(url, {
      params: {
        api_token: EODHD_API_KEY,
        fmt: 'json',
        function: function_name,
        period,
      },
    });

    const data = resp.data || [];
    return data.map((d: any) => ({
      date: d.date,
      value: Number(d.value || d.signal || 0),
    }));
  } catch (err: any) {
    console.error('[EODHD] Technical indicator error:', err.message);
    return [];
  }
}

export function getEodhdStatus() {
  return {
    configured: Boolean(EODHD_API_KEY),
    apiKey: EODHD_API_KEY ? `${EODHD_API_KEY.slice(0, 8)}...` : null,
  };
}
