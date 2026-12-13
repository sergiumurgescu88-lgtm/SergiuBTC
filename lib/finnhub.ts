import axios from 'axios';

const FINNHUB_API_KEY = process.env['FINNHUB_API_KEY'] || '';
const FINNHUB_BASE = 'https://finnhub.io/api/v1';

const client = axios.create({
  baseURL: FINNHUB_BASE,
  timeout: 10000,
});

export interface EconomicCalendarEvent {
  id: string;
  time: string;
  country: string;
  event: string;
  currency: string;
  impact: 'high' | 'medium' | 'low';
  actual?: string;
  estimate?: string;
  previous?: string;
}

export interface NewsItem {
  headline: string;
  source: string;
  url: string;
  datetime: number;
  summary: string;
  related: string;
  image?: string;
}

export async function fetchEconomicCalendar(
  from: string,
  to: string,
  importance: number = 3
): Promise<EconomicCalendarEvent[]> {
  if (!FINNHUB_API_KEY) {
    console.warn('[Finnhub] API key not configured');
    return [];
  }

  try {
    const resp = await client.get('/calendar/economic', {
      params: {
        from,
        to,
        importance,
        token: FINNHUB_API_KEY,
      },
    });

    const events = resp.data?.economicCalendar || [];
    return events.map((e: any) => ({
      id: String(e.id || `${e.time}-${e.event}`),
      time: e.time,
      country: e.country || 'US',
      event: e.event || 'Unknown',
      currency: e.currency || 'USD',
      impact: e.impact === 3 ? 'high' : e.impact === 2 ? 'medium' : 'low',
      actual: e.actual,
      estimate: e.estimate,
      previous: e.previous,
    }));
  } catch (err: any) {
    console.warn('[Finnhub] Calendar not available in current plan:', err.message);
    return [];
  }
}

export async function fetchCompanyNews(
  symbol: string = 'AAPL',
  from: string,
  to: string,
  limit: number = 10
): Promise<NewsItem[]> {
  if (!FINNHUB_API_KEY) {
    console.warn('[Finnhub] API key not configured');
    return [];
  }

  try {
    const resp = await client.get('/company-news', {
      params: {
        symbol,
        from,
        to,
        token: FINNHUB_API_KEY,
      },
    });

    const news = resp.data || [];
    return news.slice(0, limit).map((n: any) => ({
      headline: n.headline || '',
      source: n.source || '',
      url: n.url || '',
      datetime: n.datetime || 0,
      summary: n.summary || '',
      related: n.related || symbol,
      image: n.image,
    }));
  } catch (err: any) {
    console.error('[Finnhub] Company news error:', err.message);
    return [];
  }
}

export function getFinnhubStatus() {
  return {
    configured: Boolean(FINNHUB_API_KEY),
    apiKey: FINNHUB_API_KEY ? `${FINNHUB_API_KEY.slice(0, 8)}...` : null,
  };
}
