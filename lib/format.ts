import type { OrderSide } from '@/types/trading';

const CONTRACT_SIZE: Record<string, number> = {
  BTCUSD: 1,
  ETHUSD: 10,
  XAUUSD: 100,
  EURUSD: 100000,
  GBPUSD: 100000,
  USDJPY: 1000,
};

function contractSize(symbol: string): number {
  return CONTRACT_SIZE[symbol.toUpperCase()] ?? 1;
}

export function formatPrice(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCurrency(value: number, showSign = false): string {
  const absFormatted = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (value < 0) {
    return `-$${absFormatted}`;
  }
  if (showSign && value > 0) {
    return `+$${absFormatted}`;
  }
  return `$${absFormatted}`;
}

export function formatLots(lots: number): string {
  return lots.toFixed(2);
}

export function formatPercent(value: number, showSign = true): string {
  const absFormatted = Math.abs(value).toFixed(2);
  if (value < 0) return `-${absFormatted}%`;
  if (showSign && value > 0) return `+${absFormatted}%`;
  return `${absFormatted}%`;
}

export function calculatePositionPnl(
  side: OrderSide,
  entryPrice: number,
  currentPrice: number,
  volumeLots: number,
  symbol = 'BTCUSD'
): number {
  const direction = side === 'BUY' ? 1 : -1;
  return (currentPrice - entryPrice) * direction * volumeLots * contractSize(symbol);
}

export function calculateRequiredMargin(
  price: number,
  volumeLots: number,
  leverage: number,
  symbol = 'BTCUSD'
): number {
  if (leverage <= 0) return 0;
  return (price * volumeLots * contractSize(symbol)) / leverage;
}

export function calculatePipDistance(priceA: number, priceB: number, symbol = 'BTCUSD'): number {
  const pipSize = symbol.toUpperCase() === 'XAUUSD' ? 0.1 : 1;
  return Math.abs(priceA - priceB) / pipSize;
}
