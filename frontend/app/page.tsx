'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { ArrowRight, BarChart3, Database, ShieldCheck, Sparkles } from 'lucide-react';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/overview');
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-graphite-950 flex flex-col justify-between selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <header className="px-8 py-5 border-b border-graphite-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-black text-xl">
            DF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-widest text-warm-50">DATAFORGE</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold uppercase">
                AI
              </span>
            </div>
            <p className="text-[10px] text-graphite-400 font-mono">BUSINESS INTELLIGENCE PLATFORM</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-xs font-semibold text-graphite-300 hover:text-warm-50 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Universal AI-Powered Data Intelligence & BI Platform</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-warm-50 tracking-tight leading-tight mb-6">
          Turn Raw Datasets Into <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
            Actionable Intelligence
          </span>
        </h1>
        <p className="max-w-2xl mx-auto text-sm md:text-base text-graphite-300 leading-relaxed mb-10">
          Upload CSV, XLSX, or JSON datasets from any domain. Automatically generate dashboards,
          interrogate data with verifiable natural-language SQL queries, predict future trends, and collaborate securely.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            href="/login"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/25"
          >
            <span>Open Intelligence Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-graphite-850 hover:bg-graphite-800 border border-graphite-700 text-warm-50 text-sm font-semibold transition-all"
          >
            Create Free Account
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 rounded-2xl bg-graphite-900 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-2">Universal Ingestion</h3>
            <p className="text-xs text-graphite-400 leading-relaxed">
              Auto-profiling, semantic schema inference, and user-approved data preparation across multidomain datasets.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-graphite-900 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-2">Context-Aware BI</h3>
            <p className="text-xs text-graphite-400 leading-relaxed">
              Automated KPI and chart selection powered by statistical cardinality and natural language prompts.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-graphite-900 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-2">Verifiable & Isolated</h3>
            <p className="text-xs text-graphite-400 leading-relaxed">
              Strict workspace isolation, read-only analytical DuckDB queries, and evidence-backed AI answers.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-6 border-t border-graphite-800 text-center text-xs text-graphite-500">
        DATAFORGE AI © 2026. Universal AI-Powered Data Intelligence Platform. All rights reserved.
      </footer>
    </div>
  );
}
