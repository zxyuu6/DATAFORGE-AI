'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { TrendingUp, AlertTriangle, Activity, Sliders } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <AppShell title="Predictive Analytics & Anomaly Detection" subtitle="Time-series forecasting models and statistical anomaly detectors">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <div className="p-6 rounded-2xl bg-graphite-950 border border-graphite-800">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-warm-50 mb-1">Time-Series Forecasting</h3>
          <p className="text-xs text-graphite-400 leading-relaxed mb-4">
            Automated eligibility validation (temporal continuity, frequency inference) with Moving Average, Exponential Smoothing, ARIMA, and Regression baselines.
          </p>
          <div className="p-3 rounded-lg bg-graphite-900 border border-graphite-800 text-[11px] font-mono text-graphite-400">
            Status: Engine Loaded (Statsmodels & Scikit-learn)
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-graphite-950 border border-graphite-800">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-3">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-warm-50 mb-1">Anomaly Detection</h3>
          <p className="text-xs text-graphite-400 leading-relaxed mb-4">
            Detect multivariate and univariate outliers using IQR thresholds, Z-score distributions, and Isolation Forest with human-interpretable contextual evidence.
          </p>
          <div className="p-3 rounded-lg bg-graphite-900 border border-graphite-800 text-[11px] font-mono text-graphite-400">
            Status: Engine Loaded (IQR, Z-Score, Isolation Forest)
          </div>
        </div>
      </div>
    </AppShell>
  );
}
