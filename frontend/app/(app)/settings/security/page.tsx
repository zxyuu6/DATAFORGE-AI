'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { ShieldCheck, Lock, Key, Database, FileCheck } from 'lucide-react';

export default function SecurityPage() {
  return (
    <AppShell title="Privacy & Security" subtitle="Tenant isolation, audit logging, and verifiable LLM safety boundaries">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="p-6 rounded-2xl bg-graphite-950 border border-graphite-800 space-y-4">
          <h3 className="text-sm font-bold text-warm-50 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Active Security Controls (PRD Section 12)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-graphite-900 border border-graphite-800">
              <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Workspace Tenant Isolation</span>
              </div>
              <p className="text-[11px] text-graphite-400">
                All dataset queries, dashboard layouts, and AI conversations are strictly scoped by workspace ownership.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-graphite-900 border border-graphite-800">
              <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                <span>Read-Only Analytical DuckDB</span>
              </div>
              <p className="text-[11px] text-graphite-400">
                Generated SQL statements are parsed, validated, and restricted to SELECT statements. No mutations permitted.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-graphite-900 border border-graphite-800">
              <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5" />
                <span>Zero Hallucination Mandate</span>
              </div>
              <p className="text-[11px] text-graphite-400">
                All analytics calculations come directly from verified dataset queries. AI produces explanatory narratives only.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-graphite-900 border border-graphite-800">
              <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5" />
                <span>Server-Side Key Vault</span>
              </div>
              <p className="text-[11px] text-graphite-400">
                API keys and cryptographic secrets reside exclusively in the backend runtime. No client-side exposure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
