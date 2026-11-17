'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { BarChart3, Plus, Sparkles, Layout, Layers } from 'lucide-react';

export default function DashboardsPage() {
  return (
    <AppShell title="Dashboard Builder" subtitle="Automated natural language and manual drag-and-drop dashboard composer">
      <div className="space-y-6">
        <div className="p-8 rounded-2xl bg-graphite-950 border border-graphite-800 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-4">
            <BarChart3 className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-warm-50 mb-1">Context-Aware Universal Dashboards</h2>
          <p className="text-xs text-graphite-400 leading-relaxed mb-6">
            Generate dashboards by instructing: <br />
            <span className="italic text-graphite-300">
              "Buat dashboard penjualan berdasarkan wilayah dengan KPI total penjualan, tren bulanan, dan produk terlaris."
            </span>
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => alert('Dashboard Builder is ready to ingest datasets in Phase 2 & 3!')}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate via AI</span>
            </button>
            <button
              onClick={() => alert('Manual Composer will open once dataset is selected.')}
              className="px-4 py-2 rounded-xl bg-graphite-850 hover:bg-graphite-800 border border-graphite-700 text-warm-50 text-xs font-semibold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Manual Builder</span>
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
