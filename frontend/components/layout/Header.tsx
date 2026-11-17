'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  Plus,
  Layers,
  UploadCloud,
  CheckCircle2,
  Cpu,
  Search,
  FolderKanban
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api, Workspace } from '@/lib/api';

export default function Header({ title, subtitle }: { title?: string; subtitle?: string }) {
  const { user, activeWorkspaceId, setActiveWorkspaceId } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newWsDesc, setNewWsDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const loadWorkspaces = async () => {
    try {
      const list = await api.getWorkspaces();
      setWorkspaces(list);
      if (list.length > 0 && !activeWorkspaceId) {
        setActiveWorkspaceId(list[0].id);
      }
    } catch (err) {
      console.error('Failed to load workspaces', err);
    }
  };

  useEffect(() => {
    if (user) {
      loadWorkspaces();
    }
  }, [user]);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    setIsSubmitting(true);
    try {
      const created = await api.createWorkspace({
        name: newWsName,
        description: newWsDesc
      });
      await loadWorkspaces();
      setActiveWorkspaceId(created.id);
      setIsCreateModalOpen(false);
      setNewWsName('');
      setNewWsDesc('');
    } catch (err: any) {
      alert(err.message || 'Failed to create workspace');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <header className="h-16 bg-graphite-950/80 backdrop-blur border-b border-graphite-800 px-6 flex items-center justify-between sticky top-0 z-30 ml-64">
        {/* Page Titles & Context */}
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-sm font-bold text-warm-50 tracking-tight">{title || 'Data Intelligence Overview'}</h1>
            {subtitle && <p className="text-[11px] text-graphite-400 font-normal">{subtitle}</p>}
          </div>
        </div>

        {/* Center / Workspace Switcher Pill */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-graphite-850 hover:bg-graphite-800 border border-graphite-700 text-xs font-medium text-warm-50 transition-all shadow-sm"
            >
              <FolderKanban className="w-3.5 h-3.5 text-emerald-400" />
              <span className="max-w-[140px] truncate">
                {activeWorkspace ? activeWorkspace.name : 'Select Workspace'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-graphite-400" />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-graphite-900 border border-graphite-700 rounded-xl shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 border-b border-graphite-800">
                  <p className="text-[10px] uppercase font-semibold text-graphite-400 tracking-wider">
                    My Workspaces
                  </p>
                </div>
                <div className="max-h-56 overflow-y-auto py-1">
                  {workspaces.map((ws) => (
                    <button
                      key={ws.id}
                      onClick={() => {
                        setActiveWorkspaceId(ws.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                        activeWorkspace?.id === ws.id
                          ? 'bg-emerald-500/15 text-emerald-300 font-semibold'
                          : 'text-graphite-200 hover:bg-graphite-800'
                      }`}
                    >
                      <div className="truncate pr-2">
                        <p className="truncate">{ws.name}</p>
                        <p className="text-[10px] text-graphite-400 font-normal">
                          {ws.dataset_count} datasets · {ws.dashboard_count} dashboards
                        </p>
                      </div>
                      {activeWorkspace?.id === ws.id && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="p-2 border-t border-graphite-800 bg-graphite-950/50">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setIsCreateModalOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors border border-dashed border-emerald-500/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create New Workspace</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Engine Status Badge */}
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-graphite-900 border border-graphite-800 text-[11px] text-graphite-300">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-[10px]">DuckDB Engine Ready</span>
          </div>

          {/* Quick Upload Button */}
          <button
            onClick={() => router.push('/workspace?action=upload')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02]"
          >
            <UploadCloud className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Upload Data</span>
          </button>
        </div>
      </header>

      {/* Create Workspace Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-graphite-900 border border-graphite-700 rounded-2xl shadow-2xl overflow-hidden p-6">
            <h3 className="text-base font-bold text-warm-50 mb-1">Create Private Workspace</h3>
            <p className="text-xs text-graphite-400 mb-5">
              Workspaces isolate datasets, dashboards, and analytics models for complete data privacy.
            </p>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1">Workspace Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Financial Operations"
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-lg text-xs text-warm-50 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1">Description (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Describe the domain, datasets, or business objective..."
                  value={newWsDesc}
                  onChange={(e) => setNewWsDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-lg text-xs text-warm-50 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-graphite-400 hover:text-warm-50 hover:bg-graphite-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-semibold transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating...' : 'Create Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
