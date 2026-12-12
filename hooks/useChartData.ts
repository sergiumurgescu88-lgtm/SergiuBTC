'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchHistoricalCandles, fetchMacroCalendar } from '@/lib/api';
import type { Timeframe } from '@/types/trading';

export function useChartData(timeframe: Timeframe) {
  return useQuery({
    queryKey: ['btcusd', 'candles', timeframe],
    queryFn: () => fetchHistoricalCandles(timeframe),
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useMacroEvents() {
  return useQuery({
    queryKey: ['btcusd', 'macro-events'],
    queryFn: () => fetchMacroCalendar(),
    staleTime: 300_000,
    refetchOnWindowFocus: false,
  });
}
