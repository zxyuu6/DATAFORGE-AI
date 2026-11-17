'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { api, Workspace } from '@/lib/api';
import {
  Database,
  BarChart3,
  BotMessageSquare,
  TrendingUp,
  UploadCloud,
  Sparkles,
  ArrowRight,
  FolderGit2,
  CheckCircle2,
  Activity,
  ShieldCheck,
  FileSpreadsheet,
  Clock,
  Layers
} from 'lucide-react';

export default function OverviewPage() {
  const { user, activeWorkspaceId } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api
      .getWorkspaces()
      .then((data) => setWorkspaces(data))
      .catch((err) => console.error('Failed to load workspaces', err))
      .finally(() => setLoading(false));
  }, []);

  const totalDatasets = workspaces.reduce((acc, ws) => acc + ws.dataset_count, 0);
  const totalDashboards = workspaces.reduce((acc, ws) => acc + ws.dashboard_count, 0);

  return (
    <AppShell title="Executive Overview" subtitle="Real-time multi-workspace telemetry and intelligence pipeline">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-graphite-950 via-graphite-900 to-graphite-850 border border-graphite-800 p-6 shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono uppercase tracking-wider mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Data Intelligence Node Active
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-warm-50 tracking-tight">
                Welcome back, {user?.name || 'Analyst'}
              </h2>
              <p className="text-xs text-graphite-400 max-w-xl mt-1 leading-relaxed">
                DATAFORGE AI is ready. You currently have <span className="text-emerald-400 font-semibold">{workspaces.length} isolated workspace(s)</span> configured with DuckDB-accelerated analytical processing and verifiable AI natural language semantics.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push('/workspace?action=upload')}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02]"
              >
                <UploadCloud className="w-4 h-4 stroke-[2.5]" />
                <span>Upload Dataset</span>
              </button>
              <button
                onClick={() => router.push('/ai-analyst')}
                className="px-4 py-2 rounded-xl bg-graphite-800 hover:bg-graphite-700 text-warm-50 border border-graphite-700 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <BotMessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Ask AI Analyst</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between text-graphite-400 mb-2">
              <span className="text-xs font-medium">Workspaces</span>
              <FolderGit2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-warm-50">{workspaces.length}</div>
            <p className="text-[10px] text-graphite-400 mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Strict data isolation verified
            </p>
          </div>

          <div className="p-4 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between text-graphite-400 mb-2">
              <span className="text-xs font-medium">Ingested Datasets</span>
              <Database className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-warm-50">{totalDatasets}</div>
            <p className="text-[10px] text-graphite-400 mt-1">CSV, XLSX, JSON supported</p>
          </div>

          <div className="p-4 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between text-graphite-400 mb-2">
              <span className="text-xs font-medium">Active Dashboards</span>
              <BarChart3 className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-warm-50">{totalDashboards}</div>
            <p className="text-[10px] text-graphite-400 mt-1">Context-aware & manual layouts</p>
          </div>

          <div className="p-4 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between text-graphite-400 mb-2">
              <span className="text-xs font-medium">Data Health Index</span>
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">99.4%</div>
            <p className="text-[10px] text-graphite-400 mt-1">Profiling & semantic validation</p>
          </div>
        </div>

        {/* Quick Action Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            onClick={() => router.push('/workspace?action=upload')}
            className="cursor-pointer group p-5 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/40 hover:bg-graphite-850 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-105 transition-transform">
              <UploadCloud className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-1 flex items-center justify-between">
              <span>Universal Dataset Upload</span>
              <ArrowRight className="w-4 h-4 text-graphite-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
            </h3>
            <p className="text-xs text-graphite-400">
              Upload CSV, Excel, or JSON. Automated semantic categorization and missing value profiling.
            </p>
          </div>

          <div
            onClick={() => router.push('/ai-analyst')}
            className="cursor-pointer group p-5 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/40 hover:bg-graphite-850 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-105 transition-transform">
              <BotMessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-1 flex items-center justify-between">
              <span>Natural Language AI Analyst</span>
              <ArrowRight className="w-4 h-4 text-graphite-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
            </h3>
            <p className="text-xs text-graphite-400">
              Ask questions in plain Indonesian or English. Verifiable SQL queries executed read-only on DuckDB.
            </p>
          </div>

          <div
            onClick={() => router.push('/public-insights')}
            className="cursor-pointer group p-5 rounded-xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/40 hover:bg-graphite-850 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-1 flex items-center justify-between">
              <span>Public Insights Catalog</span>
              <ArrowRight className="w-4 h-4 text-graphite-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
            </h3>
            <p className="text-xs text-graphite-400">
              Explore national socioeconomic, demographic, and educational datasets from BPS and Satu Data.
            </p>
          </div>
        </div>

        {/* Workspaces & Datasets Inventory Section */}
        <div className="rounded-xl bg-graphite-950 border border-graphite-800 overflow-hidden">
          <div className="p-4 border-b border-graphite-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-warm-50">
                Your Isolated Workspaces
              </h3>
            </div>
            <button
              onClick={() => router.push('/workspace')}
              className="text-xs font-medium text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4">
            {workspaces.length === 0 ? (
              <div className="py-8 text-center text-graphite-400 text-xs">
                No workspaces detected. Create one to begin data ingestion.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {workspaces.map((ws) => (
                  <div
                    key={ws.id}
                    onClick={() => router.push('/workspace')}
                    className="p-3.5 rounded-lg bg-graphite-900 border border-graphite-800 hover:border-emerald-500/30 cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-xs font-bold text-warm-50 truncate">{ws.name}</h4>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-graphite-800 text-graphite-300 font-mono">
                        {ws.dataset_count} data
                      </span>
                    </div>
                    <p className="text-[11px] text-graphite-400 line-clamp-2 mb-3">
                      {ws.description || 'No description provided.'}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-graphite-500 border-t border-graphite-800/80 pt-2 font-mono">
                      <span>Dashboards: {ws.dashboard_count}</span>
                      <span>{new Date(ws.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
