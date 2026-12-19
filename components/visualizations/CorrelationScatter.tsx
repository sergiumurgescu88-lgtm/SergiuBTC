'use client';

import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { useTradingStore } from '@/hooks/useTradingStore';
import { calculatePearsonCorrelation } from '@/lib/indicators';
import { cn } from '@/lib/utils';

type PairPreset = 'XAU_DXY' | 'XAU_US10Y' | 'XAU_EUR' | 'XAU_BTC';

interface ScatterPoint {
  date: string;
  x: number;
  y: number;
  session: string;
}

const PAIR_META: Record<
  PairPreset,
  { label: string; xName: string; yName: string; slopeBias: number; noise: number }
> = {
  XAU_DXY: {
    label: 'BTCUSD vs DXY',
    xName: 'BTCUSD Return (%)',
    yName: 'DXY Return (%)',
    slopeBias: -0.78,
    noise: 0.34,
  },
  XAU_US10Y: {
    label: 'BTCUSD vs US10Y Yield',
    xName: 'BTCUSD Return (%)',
    yName: 'US10Y Change (bps)',
    slopeBias: -0.64,
    noise: 0.42,
  },
  XAU_EUR: {
    label: 'BTCUSD vs EURUSD',
    xName: 'BTCUSD Return (%)',
    yName: 'EURUSD Return (%)',
    slopeBias: 0.71,
    noise: 0.36,
  },
  XAU_BTC: {
    label: 'BTCUSD vs ETHUSD',
    xName: 'BTCUSD Return (%)',
    yName: 'ETHUSD Return (%)',
    slopeBias: 0.76,
    noise: 0.55,
  },
};

function generateScatterData(_preset: PairPreset, _totalDays = 180): ScatterPoint[] {
  // Date reale cross-asset indisponibile (necesită istoric multi-symbol real).
  // Nu generăm puncte sintetice — stare onestă: gol + mesaj. Corelații reale în CorrelationMatrix.
  return [];
}

export function CorrelationScatter() {
  const theme = useTradingStore((s) => s.theme);
  const isDark = theme === 'dark';

  const [preset, setPreset] = useState<PairPreset>('XAU_DXY');
  const [dateFrom, setDateFrom] = useState('2026-09-01');
  const [dateTo, setDateTo] = useState('2026-12-10');

  const fullSeries = useMemo(() => generateScatterData(preset, 180), [preset]);

  const filteredPoints = useMemo(() => {
    return fullSeries.filter(
      (pt) => (!dateFrom || pt.date >= dateFrom) && (!dateTo || pt.date <= dateTo)
    );
  }, [fullSeries, dateFrom, dateTo]);

  const { r, r2, regSegment } = useMemo(() => {
    if (filteredPoints.length < 2) {
      return {
        r: 0,
        r2: 0,
        regSegment: [
          { x: -1.5, y: 0 },
          { x: 1.5, y: 0 },
        ] as const,
      };
    }

    const xs = filteredPoints.map((p) => p.x);
    const ys = filteredPoints.map((p) => p.y);
    const corr = calculatePearsonCorrelation(xs, ys);

    const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
    let num = 0;
    let den = 0;
    for (let i = 0; i < xs.length; i++) {
      num += (xs[i] - meanX) * (ys[i] - meanY);
      den += Math.pow(xs[i] - meanX, 2);
    }
    const slope = den !== 0 ? num / den : 0;
    const intercept = meanY - slope * meanX;
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);

    return {
      r: corr,
      r2: Number((corr * corr).toFixed(2)),
      regSegment: [
        { x: minX, y: Number((slope * minX + intercept).toFixed(2)) },
        { x: maxX, y: Number((slope * maxX + intercept).toFixed(2)) },
      ] as const,
    };
  }, [filteredPoints]);

  const meta = PAIR_META[preset];
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const axisColor = isDark ? '#94A3B8' : '#475569';

  return (
    <Card
      title="Asset Return Correlation Scatter Plot"
      subtitle="OLS linear regression fit across filtered trading sessions"
      action={
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(PAIR_META) as PairPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap',
                preset === key
                  ? 'bg-[#F7931A] text-[#090B0E] font-semibold'
                  : 'border border-slate-200 dark:border-[#2a2a2a] text-slate-600 dark:text-slate-300'
              )}
            >
              {PAIR_META[key].label}
            </button>
          ))}
        </div>
      }
    >
      {filteredPoints.length === 0 && (
        <div className="mb-3 rounded-lg border border-amber-300/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          No real cross-asset scatter data yet — requires real multi-symbol history. No simulated data. Real correlations are in the Correlation Matrix above.
        </div>
      )}
      {/* Date Range Filters & Coefficient Readout */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span>From</span>
            <input
              type="date"
              aria-label="Filter scatter start date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-[#2a2a2a] bg-white dark:bg-[#12161E] px-2 py-1 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span>To</span>
            <input
              type="date"
              aria-label="Filter scatter end date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-[#2a2a2a] bg-white dark:bg-[#12161E] px-2 py-1 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span>
            Pearson r:{' '}
            <strong className={r >= 0 ? 'text-emerald-500' : 'text-red-500'}>
              {r >= 0 ? `+${r.toFixed(2)}` : r.toFixed(2)}
            </strong>
          </span>
          <span>
            R²: <strong className="text-[#D97706] dark:text-[#F7931A]">{r2.toFixed(2)}</strong>
          </span>
          <span className="text-slate-500">n = {filteredPoints.length}</span>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 16, bottom: 16, left: -8 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="x"
              name={meta.xName}
              stroke={axisColor}
              tick={{ fontSize: 11 }}
              unit="%"
            />
            <YAxis
              type="number"
              dataKey="y"
              name={meta.yName}
              stroke={axisColor}
              tick={{ fontSize: 11 }}
            />
            <ZAxis range={[44, 44]} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: '#F7931A' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const pt = payload[0]?.payload as ScatterPoint | undefined;
                if (!pt) return null;
                return (
                  <div className="rounded-lg border border-slate-200 dark:border-[#2a2a2a] bg-white dark:bg-[#14171F] p-2.5 shadow-xl text-xs space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {pt.date} · {pt.session}
                    </div>
                    <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {meta.xName}: {pt.x >= 0 ? `+${pt.x}` : pt.x}%
                    </div>
                    <div className="font-mono tabular-nums text-[#D97706] dark:text-[#F7931A]">
                      {meta.yName}: {pt.y >= 0 ? `+${pt.y}` : pt.y}
                    </div>
                  </div>
                );
              }}
            />
            <ReferenceLine x={0} stroke={gridColor} />
            <ReferenceLine y={0} stroke={gridColor} />
            <ReferenceLine
              segment={regSegment}
              stroke="#F7931A"
              strokeWidth={2}
              ifOverflow="extendDomain"
            />
            <Scatter
              name={meta.label}
              data={filteredPoints}
              fill={r >= 0 ? '#10B981' : '#EF4444'}
              fillOpacity={0.78}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
