'use client';

import { useEffect, useState } from 'react';
import { Brain, TrendingUp, TrendingDown, Minus, Activity, BarChart3, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MLPrediction {
  symbol: string;
  prediction: number;
  direction: 'UP' | 'DOWN' | 'NEUTRAL';
  confidence: string;
  accuracy: string;
  train_size: number;
  test_size: number;
  top_features: Record<string, number>;
  generated_at: string;
}

interface MLBacktest {
  symbol: string;
  walk_forward_accuracy: string;
  total_signals: number;
  correct_signals: number;
  strategy_return: string;
  buy_hold_return: string;
}

interface MLHealth {
  status: string;
  service: string;
  data_files: string[];
  timestamp: string;
}

export function MLSignalsView() {
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [backtest, setBacktest] = useState<MLBacktest | null>(null);
  const [health, setHealth] = useState<MLHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [symbol, setSymbol] = useState('BTCUSD');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      fetch('/api/qlib/health').then((r) => r.json()),
      fetch(`/api/qlib/predict?symbol=${encodeURIComponent(symbol)}`).then((r) => r.json()),
      fetch(`/api/qlib/backtest-ml?symbol=${encodeURIComponent(symbol)}`).then((r) => r.json()),
    ])
      .then(([h, p, b]) => {
        if (!cancelled) {
          setHealth(h);
          setPrediction(p);
          setBacktest(b);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [symbol]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <Activity className="mx-auto h-8 w-8 animate-pulse text-[#F7931A]" />
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Running ML pipeline (LightGBM + walk-forward)...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-sm text-red-500">
        ML service error: {error}
      </div>
    );
  }

  const DirectionIcon =
    prediction?.direction === 'UP' ? TrendingUp : prediction?.direction === 'DOWN' ? TrendingDown : Minus;
  const directionColor =
    prediction?.direction === 'UP'
      ? 'text-emerald-500'
      : prediction?.direction === 'DOWN'
      ? 'text-red-500'
      : 'text-slate-400';

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            ML Signals (Qlib + LightGBM)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Microsoft Qlib feature pipeline · 731 days EODHD data · Walk-forward validation
          </p>
        </div>
        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-[#1E2430] bg-white dark:bg-[#0B0E12] px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
        >
          <option value="BTCUSD">BTCUSD</option>
          <option value="XAUUSD">XAUUSD</option>
          <option value="ETHUSD">ETHUSD</option>
        </select>
      </div>

      {/* Health badge */}
      {health && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className={cn('h-2 w-2 rounded-full', health.status === 'ok' ? 'bg-emerald-500' : 'bg-red-500')} />
          Qlib service: {health.status} · Data files: {health.data_files.join(', ')}
        </div>
      )}

      {/* Prediction card */}
      {prediction && (
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2430] bg-white dark:bg-[#101318] p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Next-Day Direction
              </p>
              <div className="mt-2 flex items-center gap-3">
                <DirectionIcon className={cn('h-8 w-8', directionColor)} />
                <span className={cn('text-3xl font-bold', directionColor)}>
                  {prediction.direction}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Confidence</p>
              <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {prediction.confidence}
              </p>
              <p className="text-xs text-slate-500 mt-1">Accuracy (OOS)</p>
              <p className="text-lg font-semibold text-[#F7931A]">{prediction.accuracy}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B0E12] p-3">
              <p className="text-slate-500">Train size</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{prediction.train_size} days</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B0E12] p-3">
              <p className="text-slate-500">Test size</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{prediction.test_size} days</p>
            </div>
          </div>
        </div>
      )}

      {/* Top features */}
      {prediction?.top_features && Object.keys(prediction.top_features).length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2430] bg-white dark:bg-[#101318] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-4 w-4 text-[#F7931A]" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Top ML Features (by gain importance)
            </h3>
          </div>
          <div className="space-y-2">
            {Object.entries(prediction.top_features).map(([feature, importance], idx) => {
              const maxImportance = Math.max(...Object.values(prediction.top_features));
              const pct = (importance / maxImportance) * 100;
              return (
                <div key={feature} className="flex items-center gap-3">
                  <span className="w-6 text-xs font-bold text-slate-400">#{idx + 1}</span>
                  <span className="w-32 text-xs font-mono text-slate-700 dark:text-slate-300">
                    {feature}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-[#0B0E12] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F7931A] to-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right text-xs font-mono text-slate-500">
                    {importance.toFixed(1)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Walk-forward backtest */}
      {backtest && (
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2430] bg-white dark:bg-[#101318] p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-[#F7931A]" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Walk-Forward ML Backtest
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B0E12] p-3">
              <p className="text-xs text-slate-500">WF Accuracy</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {backtest.walk_forward_accuracy}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B0E12] p-3">
              <p className="text-xs text-slate-500">Signals</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {backtest.correct_signals}/{backtest.total_signals}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B0E12] p-3">
              <p className="text-xs text-slate-500">ML Strategy</p>
              <p className={cn(
                'text-lg font-semibold',
                backtest.strategy_return.startsWith('-') ? 'text-red-500' : 'text-emerald-500'
              )}>
                {backtest.strategy_return}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B0E12] p-3">
              <p className="text-xs text-slate-500">Buy & Hold</p>
              <p className={cn(
                'text-lg font-semibold',
                backtest.buy_hold_return.startsWith('-') ? 'text-red-500' : 'text-emerald-500'
              )}>
                {backtest.buy_hold_return}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="rounded-lg border border-amber-200 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-950/20 p-3 text-xs text-amber-800 dark:text-amber-300">
        <strong>⚠️ Research only.</strong> ML predictions are generated from historical EODHD data using
        LightGBM. Past performance does not guarantee future results. Do not use as sole trading signal.
        Always validate with out-of-sample data and apply proper risk management.
      </div>
    </div>
  );
}
