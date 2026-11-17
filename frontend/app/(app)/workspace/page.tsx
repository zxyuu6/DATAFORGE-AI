'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { api, Workspace } from '@/lib/api';
import {
  FolderGit2,
  Database,
  BarChart3,
  Plus,
  Trash2,
  Edit2,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Search,
  Filter,
  Sparkles,
  Layers
} from 'lucide-react';

function WorkspaceView() {
  const { user, activeWorkspaceId, setActiveWorkspaceId } = useAuth();
  const searchParams = useSearchParams();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'datasets' | 'dashboards' | 'settings'>('datasets');
  
  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchWorkspaces = async () => {
    try {
      const data = await api.getWorkspaces();
      setWorkspaces(data);
      if (data.length > 0 && !activeWorkspaceId) {
        setActiveWorkspaceId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
    if (searchParams.get('action') === 'upload') {
      setIsUploadOpen(true);
    }
  }, [searchParams]);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setActionLoading(true);
    try {
      const created = await api.createWorkspace({ name: nameInput, description: descInput });
      await fetchWorkspaces();
      setActiveWorkspaceId(created.id);
      setIsCreateOpen(false);
      setNameInput('');
      setDescInput('');
    } catch (err: any) {
      alert(err.message || 'Failed to create');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace || !nameInput.trim()) return;
    setActionLoading(true);
    try {
      await api.updateWorkspace(activeWorkspace.id, { name: nameInput, description: descInput });
      await fetchWorkspaces();
      setIsEditOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to update');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!activeWorkspace) return;
    if (!confirm(`Are you sure you want to delete workspace '${activeWorkspace.name}'? All datasets and dashboards will be removed.`)) return;
    setActionLoading(true);
    try {
      await api.deleteWorkspace(activeWorkspace.id);
      setActiveWorkspaceId(null);
      await fetchWorkspaces();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Context & Action Bar */}
      <div className="p-5 rounded-2xl bg-graphite-950 border border-graphite-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-warm-50">
                {activeWorkspace ? activeWorkspace.name : 'Loading Workspace...'}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20">
                Isolated Environment
              </span>
            </div>
            <p className="text-xs text-graphite-400 mt-0.5">
              {activeWorkspace?.description || 'Personal workspace for intelligence analytics and forecasting.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              if (activeWorkspace) {
                setNameInput(activeWorkspace.name);
                setDescInput(activeWorkspace.description || '');
                setIsEditOpen(true);
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-graphite-850 hover:bg-graphite-800 border border-graphite-700 text-xs font-medium text-warm-50 flex items-center gap-1.5 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5 text-graphite-400" />
            <span>Edit Details</span>
          </button>
          <button
            onClick={() => {
              setNameInput('');
              setDescInput('');
              setIsCreateOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-graphite-850 hover:bg-graphite-800 border border-graphite-700 text-xs font-medium text-warm-50 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>New Workspace</span>
          </button>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02]"
          >
            <UploadCloud className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Upload Dataset</span>
          </button>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex items-center gap-2 border-b border-graphite-800 pb-1">
        <button
          onClick={() => setActiveTab('datasets')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors ${
            activeTab === 'datasets'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'text-graphite-400 hover:text-warm-50'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Ingested Datasets ({activeWorkspace?.dataset_count || 0})</span>
        </button>
        <button
          onClick={() => setActiveTab('dashboards')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors ${
            activeTab === 'dashboards'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'text-graphite-400 hover:text-warm-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Dashboards ({activeWorkspace?.dashboard_count || 0})</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors ${
            activeTab === 'settings'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'text-graphite-400 hover:text-warm-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Access & Governance</span>
        </button>
      </div>

      {/* Tab Content: Datasets */}
      {activeTab === 'datasets' && (
        <div className="rounded-2xl bg-graphite-950 border border-graphite-800 p-8 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-4">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-1">Universal Dataset Ingestion</h3>
            <p className="text-xs text-graphite-400 leading-relaxed mb-6">
              Drag and drop CSV, XLSX, or JSON files. DATAFORGE AI automatically conducts statistical profiling,
              infers semantic classifications (Currency, Geography, Quantity, Date), and flags missing values.
            </p>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold inline-flex items-center gap-2 shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02]"
            >
              <UploadCloud className="w-4 h-4 stroke-[2.5]" />
              <span>Upload First Dataset</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab Content: Dashboards */}
      {activeTab === 'dashboards' && (
        <div className="rounded-2xl bg-graphite-950 border border-graphite-800 p-8 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-4">
              <BarChart3 className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-warm-50 mb-1">Context-Aware AI Dashboards</h3>
            <p className="text-xs text-graphite-400 leading-relaxed mb-6">
              Once a dataset is uploaded, you can generate comprehensive multi-chart dashboards automatically using natural language prompts or build them manually.
            </p>
          </div>
        </div>
      )}

      {/* Tab Content: Settings */}
      {activeTab === 'settings' && (
        <div className="rounded-2xl bg-graphite-950 border border-graphite-800 p-6 space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-warm-50 mb-1">Workspace Isolation & Governance</h3>
          <div className="p-4 rounded-xl bg-graphite-900 border border-graphite-800 text-xs text-graphite-300 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-graphite-400">Workspace ID</span>
              <span className="font-mono text-[11px] text-warm-50">{activeWorkspace?.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-graphite-400">Owner User ID</span>
              <span className="font-mono text-[11px] text-warm-50">{activeWorkspace?.user_id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-graphite-400">Data Isolation Policy</span>
              <span className="text-emerald-400 font-semibold">Strict (Tenant-Scoped)</span>
            </div>
          </div>

          <div className="pt-4 border-t border-graphite-800 flex justify-between items-center">
            <div>
              <h4 className="text-xs font-bold text-red-400">Danger Zone</h4>
              <p className="text-[11px] text-graphite-400">Permanently delete this workspace and all associated files.</p>
            </div>
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Workspace</span>
            </button>
          </div>
        </div>
      )}

      {/* Edit Workspace Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-graphite-900 border border-graphite-700 rounded-2xl shadow-2xl p-6">
            <h3 className="text-base font-bold text-warm-50 mb-1">Edit Workspace</h3>
            <form onSubmit={handleUpdate} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1">Workspace Name</label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-lg text-xs text-warm-50 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-lg text-xs text-warm-50 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-3 py-2 text-xs text-graphite-400 hover:text-warm-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-semibold rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Dataset Placeholder Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-graphite-900 border border-graphite-700 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-warm-50 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-emerald-400" />
                <span>Upload Dataset</span>
              </h3>
              <button
                onClick={() => setIsUploadOpen(false)}
                className="text-graphite-400 hover:text-warm-50 text-xs"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-graphite-400 mb-5">
              Target Workspace: <span className="text-emerald-400 font-semibold">{activeWorkspace?.name}</span>
            </p>
            
            <div className="border-2 border-dashed border-graphite-700 hover:border-emerald-500/50 rounded-2xl p-8 text-center transition-colors bg-graphite-950/60">
              <FileSpreadsheet className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
              <p className="text-xs font-semibold text-warm-50 mb-1">
                Drop your CSV, XLSX, or JSON file here
              </p>
              <p className="text-[11px] text-graphite-500 mb-4">
                Maximum file size: 50MB. Auto-profiling executes upon upload.
              </p>
              <button
                type="button"
                onClick={() => alert('Dataset Ingestion & Profiling Engine is implemented in Phase 2!')}
                className="px-4 py-2 rounded-xl bg-graphite-800 hover:bg-graphite-700 text-emerald-400 border border-emerald-500/30 text-xs font-semibold"
              >
                Browse Local Files
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <AppShell title="My Workspace" subtitle="Manage isolated datasets, semantic profiling, and dashboard spaces">
      <Suspense fallback={<div className="p-8 text-xs text-graphite-400">Loading workspace context...</div>}>
        <WorkspaceView />
      </Suspense>
    </AppShell>
  );
}
