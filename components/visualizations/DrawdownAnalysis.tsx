'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { useTradingStore } from '@/hooks/useTradingStore';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

interface DrawdownPoint {
  day: string;
  currentDdPct: number;
  historicalDdPct: number;
  equityUsd: number;
  marker?: 'Trough' | 'Recovered';
}

const DRAWDOWN_SERIES: DrawdownPoint[] = [{ day: 'D01', currentDdPct: 0, historicalDdPct: 0, equityUsd: 0 }]; // no real history

export function DrawdownAnalysis() {
  const theme = useTradingStore((s) => s.theme);
  const isDark = theme === 'dark';
  const [showHistorical, setShowHistorical] = useState(true);

  const stats = useMemo(() => {
    const maxDd = Math.min(...DRAWDOWN_SERIES.map((d) => d.currentDdPct));
    const avgDd =
      DRAWDOWN_SERIES.reduce((s, d) => s + d.currentDdPct, 0) /
      DRAWDOWN_SERIES.length;
    const netProfitUsd = 0; // no real closed trades
    const maxDdUsd = Math.abs((maxDd / 100) * 101200);
    const recoveryFactor = maxDdUsd > 0 ? netProfitUsd / maxDdUsd : 0;

    return {
      maxDd,
      avgDd,
      longestPeriodDays: 0,
      recoveryFactor,
    };
  }, []);

  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const axisColor = isDark ? '#94A3B8' : '#475569';

  return (
    <Card
      title="Underwater Drawdown Analysis"
      subtitle="Peak-to-trough depth, recovery milestones, and historical desk benchmark"
      action={
        <button
          type="button"
          onClick={() => setShowHistorical((s) => !s)}
          className={cn(
            'px-2.5 py-1 rounded-md text-xs font-medium border transition-colors',
            showHistorical
              ? 'border-[#F7931A]/60 bg-[#F7931A]/10 text-[#B45309] dark:text-[#F7931A]'
              : 'border-slate-200 dark:border-[#2a2a2a] text-slate-500 dark:text-slate-400'
          )}
        >
          {showHistorical ? 'Hide Historical Baseline' : 'Compare Historical'}
        </button>
      }
    >
      {DRAWDOWN_SERIES.length <= 1 && (
        <div className="mb-3 rounded-lg border border-amber-300/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          No closed trades yet — drawdown analysis populates as you trade. No simulated data.
        </div>
      )}
      {/* Summary KPI Row */}
      <div className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
        <div className="rounded-lg border border-slate-200 dark:border-[#1E2430] bg-slate-50 dark:bg-[#12161E] p-2.5">
          <div className="font-sans text-[11px] text-slate-500">Max Drawdown</div>
          <div className="mt-0.5 text-sm font-semibold text-red-500">
            {stats.maxDd.toFixed(2)}%
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-[#1E2430] bg-slate-50 dark:bg-[#12161E] p-2.5">
          <div className="font-sans text-[11px] text-slate-500">Average Drawdown</div>
          <div className="mt-0.5 text-sm font-semibold text-amber-500">
            {stats.avgDd.toFixed(2)}%
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-[#1E2430] bg-slate-50 dark:bg-[#12161E] p-2.5">
          <div className="font-sans text-[11px] text-slate-500">Longest Underwater</div>
          <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {stats.longestPeriodDays} days
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-[#1E2430] bg-slate-50 dark:bg-[#12161E] p-2.5">
          <div className="font-sans text-[11px] text-slate-500">Recovery Factor</div>
          <div className="mt-0.5 text-sm font-semibold text-emerald-500">
            {stats.recoveryFactor.toFixed(2)}x
          </div>
        </div>
      </div>

      {/* Underwater Equity Curve */}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={DRAWDOWN_SERIES}
            margin={{ top: 10, right: 16, left: -8, bottom: 0 }}
          >
            <defs>
              <linearGradient id="underwaterFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.08} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0.42} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="day"
              stroke={axisColor}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke={axisColor}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              domain={[-6, 0.5]}
              tickFormatter={(v: number) => `${v.toFixed(1)}%`}
            />
            <ReferenceLine y={0} stroke={axisColor} strokeOpacity={0.35} />
            <ReferenceLine
              y={-3}
              stroke="#EF4444"
              strokeDasharray="4 4"
              label={{
                value: 'G4 Crypto ±3% Daily Limit',
                position: 'insideBottomRight',
                fill: '#EF4444',
                fontSize: 10,
              }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const pt = payload[0]?.payload as DrawdownPoint | undefined;
                if (!pt) return null;
                return (
                  <div className="rounded-lg border border-slate-200 dark:border-[#2a2a2a] bg-white dark:bg-[#14171F] p-2.5 shadow-xl text-xs space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {pt.day} {pt.marker ? `· ${pt.marker}` : ''}
                    </div>
                    <div className="font-mono tabular-nums text-red-500">
                      Current DD: {pt.currentDdPct.toFixed(2)}%
                    </div>
                    {showHistorical && (
                      <div className="font-mono tabular-nums text-slate-400">
                        Historical Avg DD: {pt.historicalDdPct.toFixed(2)}%
                      </div>
                    )}
                    <div className="font-mono tabular-nums text-[#D97706] dark:text-[#F7931A]">
                      Equity: {formatCurrency(pt.equityUsd)}
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="currentDdPct"
              stroke="#EF4444"
              strokeWidth={2}
              fill="url(#underwaterFill)"
            />
            {showHistorical && (
              <Line
                type="monotone"
                dataKey="historicalDdPct"
                stroke="#64748B"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                dot={false}
              />
            )}
            {DRAWDOWN_SERIES.filter((d) => Boolean(d.marker)).map((pt) => (
              <ReferenceDot
                key={pt.day}
                x={pt.day}
                y={pt.currentDdPct}
                r={5}
                fill={pt.marker === 'Recovered' ? '#10B981' : '#F7931A'}
                stroke="#090B0E"
                strokeWidth={1.5}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
