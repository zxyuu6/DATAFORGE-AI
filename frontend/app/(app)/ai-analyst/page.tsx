'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { BotMessageSquare, Sparkles, Send, ShieldCheck, Database, Code2 } from 'lucide-react';

export default function AiAnalystPage() {
  return (
    <AppShell title="AI Data Analyst" subtitle="Verifiable natural-language query interface powered by DuckDB & LLM Semantic Engine">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="p-6 rounded-2xl bg-graphite-950 border border-graphite-800 text-center">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mx-auto mb-4">
            <BotMessageSquare className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-warm-50 mb-1">Evidence-Based AI Analytics</h2>
          <p className="text-xs text-graphite-400 max-w-md mx-auto leading-relaxed mb-6">
            Ask complex business and statistical questions in plain Indonesian or English. 
            DATAFORGE AI generates read-only SQL, runs it against your active workspace dataset via DuckDB, 
            and cites the exact query evidence.
          </p>

          <div className="p-4 rounded-xl bg-graphite-900 border border-graphite-800 text-left mb-6">
            <p className="text-[10px] uppercase font-bold text-graphite-400 tracking-wider mb-2">Example Prompts</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-graphite-850 border border-graphite-700/60 text-graphite-300 hover:text-warm-50 cursor-pointer">
                "Berapa total penjualan dan rata-rata transaksi per bulan?"
              </div>
              <div className="p-2.5 rounded-lg bg-graphite-850 border border-graphite-700/60 text-graphite-300 hover:text-warm-50 cursor-pointer">
                "Wilayah mana yang memiliki pertumbuhan persediaan terendah?"
              </div>
            </div>
          </div>

          <div className="relative">
            <input
              type="text"
              disabled
              placeholder="Select or upload a dataset in My Workspace to activate AI Analyst queries..."
              className="w-full pl-4 pr-24 py-3 bg-graphite-900 border border-graphite-700 rounded-xl text-xs text-graphite-400 placeholder:text-graphite-500 cursor-not-allowed"
            />
            <button
              disabled
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg bg-graphite-800 text-graphite-500 text-xs font-semibold flex items-center gap-1.5 cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask</span>
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
