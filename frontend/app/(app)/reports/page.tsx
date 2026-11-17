'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { FileText, Download, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

export default function ReportsPage() {
  return (
    <AppShell title="Automated Reports" subtitle="Generate verifiable PDF executive dossiers and raw Excel audit exports">
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="p-6 rounded-2xl bg-graphite-950 border border-graphite-800 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-3">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-warm-50 mb-1">Executive Report Generator</h3>
          <p className="text-xs text-graphite-400 max-w-md mx-auto mb-6">
            Export comprehensive reports including dataset metadata, statistical profiling, KPI summaries, and chart snapshots with complete traceability.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div className="p-4 rounded-xl bg-graphite-900 border border-graphite-800">
              <div className="flex items-center gap-2 text-warm-50 font-semibold text-xs mb-1">
                <FileText className="w-4 h-4 text-red-400" />
                <span>Executive PDF Dossier</span>
              </div>
              <p className="text-[11px] text-graphite-400 mb-3">
                Polished PDF with visual charts, key findings, and data quality scores.
              </p>
              <button
                disabled
                className="w-full py-1.5 rounded-lg bg-graphite-800 text-graphite-500 text-xs font-medium cursor-not-allowed"
              >
                Requires Active Dashboard
              </button>
            </div>

            <div className="p-4 rounded-xl bg-graphite-900 border border-graphite-800">
              <div className="flex items-center gap-2 text-warm-50 font-semibold text-xs mb-1">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Excel Audit Export (.xlsx)</span>
              </div>
              <p className="text-[11px] text-graphite-400 mb-3">
                Multi-sheet workbook with cleansed data tables and aggregation formulas.
              </p>
              <button
                disabled
                className="w-full py-1.5 rounded-lg bg-graphite-800 text-graphite-500 text-xs font-medium cursor-not-allowed"
              >
                Requires Active Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
