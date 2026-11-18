'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { api, Workspace, Dataset, DatasetDetail, DatasetPreview } from '@/lib/api';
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
  Layers,
  ArrowRight,
  Eye,
  SlidersHorizontal,
  Table,
  Check,
  RotateCcw,
  BotMessageSquare
} from 'lucide-react';

function WorkspaceView() {
  const { user, activeWorkspaceId, setActiveWorkspaceId } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'datasets' | 'dashboards' | 'settings'>('datasets');
  
  // Modals & Inspector state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  
  // Active dataset inspection
  const [selectedDataset, setSelectedDataset] = useState<DatasetDetail | null>(null);
  const [datasetPreview, setDatasetPreview] = useState<DatasetPreview | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'preview' | 'schema' | 'cleaning'>('preview');
  const [inspectLoading, setInspectLoading] = useState(false);

  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadName, setUploadName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Workspace form state
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Cleaning preview state
  const [cleaningPreview, setCleaningPreview] = useState<any>(null);
  const [cleanLoading, setCleanLoading] = useState(false);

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

  const fetchDatasets = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await api.getDatasets(activeWorkspaceId);
      setDatasets(data);
    } catch (err) {
      console.error('Failed to load datasets', err);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  useEffect(() => {
    if (activeWorkspaceId) {
      fetchDatasets();
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    if (searchParams.get('action') === 'upload') {
      setIsUploadOpen(true);
    }
  }, [searchParams]);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];

  const handleOpenDataset = async (ds: Dataset) => {
    setInspectLoading(true);
    setSelectedDataset(null);
    setDatasetPreview(null);
    try {
      const detail = await api.getDataset(ds.id);
      const preview = await api.getDatasetPreview(ds.id, 50);
      setSelectedDataset(detail);
      setDatasetPreview(preview);
    } catch (err: any) {
      alert(err.message || 'Failed to load dataset details');
    } finally {
      setInspectLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadFile(file);
      setUploadName(file.name.replace(/\.[^/.]+$/, ''));
      setUploadError(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !activeWorkspaceId) {
      setUploadError('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('workspace_id', activeWorkspaceId);
      if (uploadName.trim()) {
        formData.append('name', uploadName.trim());
      }

      const res = await api.uploadDataset(formData);
      setIsUploadOpen(false);
      setUploadFile(null);
      setUploadName('');
      await fetchDatasets();
      await fetchWorkspaces();
      // Automatically open the uploaded dataset inspection
      handleOpenDataset(res);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload dataset');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateColumnSemantic = async (columnId: string, newSemanticType: string) => {
    if (!selectedDataset) return;
    try {
      await api.updateColumn(selectedDataset.id, columnId, { semantic_type: newSemanticType });
      // Refresh details
      const detail = await api.getDataset(selectedDataset.id);
      setSelectedDataset(detail);
    } catch (err: any) {
      alert(err.message || 'Failed to update semantic classification');
    }
  };

  const handlePreviewCleaning = async () => {
    if (!selectedDataset) return;
    setCleanLoading(true);
    try {
      const preview = await api.previewCleaning(selectedDataset.id, {
        remove_duplicates: true,
        missing_values: { drop_rows: false, numeric_impute: 'mean', categorical_impute: 'mode' },
        normalize_currency: true
      });
      setCleaningPreview(preview);
    } catch (err: any) {
      alert(err.message || 'Failed to preview cleaning');
    } finally {
      setCleanLoading(false);
    }
  };

  const handleApplyCleaning = async () => {
    if (!selectedDataset) return;
    if (!confirm('Apply cleaning? The original dataset will remain completely preserved in raw storage.')) return;
    setCleanLoading(true);
    try {
      const res = await api.applyCleaning(selectedDataset.id, {
        remove_duplicates: true,
        missing_values: { drop_rows: false, numeric_impute: 'mean', categorical_impute: 'mode' },
        normalize_currency: true
      });
      alert(res.message);
      // Reload preview and details
      const detail = await api.getDataset(selectedDataset.id);
      const preview = await api.getDatasetPreview(selectedDataset.id, 50);
      setSelectedDataset(detail);
      setDatasetPreview(preview);
      setCleaningPreview(null);
    } catch (err: any) {
      alert(err.message || 'Failed to apply cleaning');
    } finally {
      setCleanLoading(false);
    }
  };

  const handleDeleteDataset = async (datasetId: string, datasetName: string) => {
    if (!confirm(`Delete dataset '${datasetName}' permanently?`)) return;
    try {
      await api.deleteDataset(datasetId);
      if (selectedDataset?.id === datasetId) {
        setSelectedDataset(null);
      }
      await fetchDatasets();
      await fetchWorkspaces();
    } catch (err: any) {
      alert(err.message || 'Failed to delete dataset');
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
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

  const handleUpdateWorkspace = async (e: React.FormEvent) => {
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

  const handleDeleteWorkspace = async () => {
    if (!activeWorkspace) return;
    if (!confirm(`Are you sure you want to delete workspace '${activeWorkspace.name}'?`)) return;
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
                Tenant-Isolated Environment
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
            <span>Edit Workspace</span>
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
          <span>Ingested Datasets ({datasets.length})</span>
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
        <div className="space-y-6">
          {datasets.length === 0 ? (
            <div className="rounded-2xl bg-graphite-950 border border-graphite-800 p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-4 animate-bounce">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-warm-50 mb-1">No Datasets Uploaded Yet</h3>
                <p className="text-xs text-graphite-400 leading-relaxed mb-6">
                  Upload your sales, financial, academic, or healthcare dataset in CSV, Excel (XLSX), or JSON format.
                  DATAFORGE AI will automatically profile columns and infer semantic types.
                </p>
                <button
                  onClick={() => setIsUploadOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02]"
                >
                  <UploadCloud className="w-4 h-4 stroke-[2.5]" />
                  <span>Upload Your First Dataset</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {datasets.map((ds) => (
                <div
                  key={ds.id}
                  onClick={() => handleOpenDataset(ds)}
                  className={`p-4 rounded-xl bg-graphite-950 border cursor-pointer transition-all group ${
                    selectedDataset?.id === ds.id
                      ? 'border-emerald-500/60 bg-graphite-900 shadow-lg shadow-emerald-500/10'
                      : 'border-graphite-800 hover:border-emerald-500/30 hover:bg-graphite-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                      {ds.format}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        Quality: {ds.quality_score}%
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDataset(ds.id, ds.name);
                        }}
                        title="Delete Dataset"
                        className="p-1 text-graphite-500 hover:text-red-400 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-warm-50 line-clamp-1 group-hover:text-emerald-400 transition-colors">
                    {ds.name}
                  </h3>
                  <p className="text-[11px] text-graphite-400 font-mono mt-0.5 truncate">
                    {ds.original_filename} ({(ds.file_size / 1024).toFixed(1)} KB)
                  </p>

                  <div className="flex items-center justify-between text-xs text-graphite-300 font-mono mt-4 pt-3 border-t border-graphite-800">
                    <div>
                      <span className="text-emerald-400 font-bold">{ds.row_count.toLocaleString()}</span> rows
                    </div>
                    <div>
                      <span className="text-cyan-400 font-bold">{ds.column_count}</span> cols
                    </div>
                    <div className="text-[10px] text-graphite-500">
                      {new Date(ds.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Active Dataset Inspection Drawer / Details */}
          {selectedDataset && (
            <div className="mt-8 rounded-2xl bg-graphite-950 border border-graphite-700/80 p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-150">
              {/* Header Inspector */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-graphite-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-warm-50">{selectedDataset.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono font-semibold">
                      {datasetPreview?.is_cleaned ? 'Cleansed Parquet' : 'Raw Tabular Ingestion'}
                    </span>
                  </div>
                  <p className="text-xs text-graphite-400 font-mono mt-0.5">
                    {selectedDataset.row_count} rows · {selectedDataset.column_count} columns · Quality Score: {selectedDataset.quality_score}%
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => router.push(`/ai-analyst?dataset=${selectedDataset.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <BotMessageSquare className="w-3.5 h-3.5" />
                    <span>Ask AI Analyst</span>
                  </button>
                  <button
                    onClick={() => router.push(`/dashboards?dataset=${selectedDataset.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                  >
                    <BarChart3 className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Generate Dashboard</span>
                  </button>
                </div>
              </div>

              {/* Sub-Tabs: Preview, Semantic Schema, Cleaning */}
              <div className="flex items-center gap-3 pt-4 pb-3">
                <button
                  onClick={() => setInspectorTab('preview')}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-all ${
                    inspectorTab === 'preview'
                      ? 'border-emerald-400 text-emerald-400'
                      : 'border-transparent text-graphite-400 hover:text-warm-50'
                  }`}
                >
                  Data Preview ({datasetPreview?.rows.length || 0} sample rows)
                </button>
                <button
                  onClick={() => setInspectorTab('schema')}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-all ${
                    inspectorTab === 'schema'
                      ? 'border-emerald-400 text-emerald-400'
                      : 'border-transparent text-graphite-400 hover:text-warm-50'
                  }`}
                >
                  Semantic Classification ({selectedDataset.columns.length} columns)
                </button>
                <button
                  onClick={() => setInspectorTab('cleaning')}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-all ${
                    inspectorTab === 'cleaning'
                      ? 'border-emerald-400 text-emerald-400'
                      : 'border-transparent text-graphite-400 hover:text-warm-50'
                  }`}
                >
                  Data Preparation & Cleaning (FR-022 - FR-024)
                </button>
              </div>

              {/* Tab 1: Preview Table */}
              {inspectorTab === 'preview' && datasetPreview && (
                <div className="overflow-x-auto max-h-96 border border-graphite-800 rounded-xl bg-graphite-900">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-graphite-950 sticky top-0 z-10 border-b border-graphite-800 text-graphite-300 font-mono text-[11px]">
                      <tr>
                        {datasetPreview.columns.map((col) => (
                          <th key={col} className="p-2.5 font-semibold whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-graphite-800/60 font-mono text-[11px] text-graphite-200">
                      {datasetPreview.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-graphite-850/80 transition-colors">
                          {datasetPreview.columns.map((col) => (
                            <td key={col} className="p-2.5 whitespace-nowrap">
                              {String(row[col] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 2: Semantic Schema Classification */}
              {inspectorTab === 'schema' && (
                <div className="space-y-3">
                  <p className="text-xs text-graphite-400">
                    DATAFORGE AI automatically classified these columns. You can override any classification if necessary:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                    {selectedDataset.columns.map((col) => (
                      <div
                        key={col.id}
                        className="p-3 rounded-xl bg-graphite-900 border border-graphite-800 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-warm-50">{col.column_name}</span>
                            <span className="text-[10px] text-graphite-500 font-mono">({col.physical_type})</span>
                          </div>
                          <p className="text-[11px] text-graphite-400 truncate mt-0.5">{col.description}</p>
                        </div>
                        <select
                          value={col.semantic_type}
                          onChange={(e) => handleUpdateColumnSemantic(col.id, e.target.value)}
                          className="px-2.5 py-1 bg-graphite-950 border border-graphite-700 rounded-lg text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Date">Date</option>
                          <option value="Category">Category</option>
                          <option value="Geography">Geography</option>
                          <option value="Quantity">Quantity</option>
                          <option value="Currency">Currency</option>
                          <option value="Percentage">Percentage</option>
                          <option value="Identifier">Identifier</option>
                          <option value="Text">Text</option>
                          <option value="Boolean">Boolean</option>
                          <option value="Measurement">Measurement</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Data Cleaning */}
              {inspectorTab === 'cleaning' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-graphite-900 border border-graphite-800">
                    <h4 className="text-xs font-bold text-warm-50 mb-1">Interactive Data Preparation</h4>
                    <p className="text-xs text-graphite-400 mb-4">
                      Review proposed deduplication, null imputation, and currency normalization before saving.
                      Original raw file will be preserved untouched.
                    </p>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={handlePreviewCleaning}
                        disabled={cleanLoading}
                        className="px-4 py-2 rounded-xl bg-graphite-800 hover:bg-graphite-700 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{cleanLoading ? 'Analyzing...' : 'Generate Cleaning Preview'}</span>
                      </button>
                      {cleaningPreview && (
                        <button
                          onClick={handleApplyCleaning}
                          disabled={cleanLoading}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Approve & Apply Cleaning (FR-024)</span>
                        </button>
                      )}
                    </div>

                    {cleaningPreview && (
                      <div className="mt-4 p-4 rounded-xl bg-graphite-950 border border-graphite-700/60 space-y-3">
                        <h5 className="text-xs font-bold text-warm-50">Cleaning Simulation Diff</h5>
                        <ul className="text-xs text-graphite-300 space-y-1 list-disc list-inside">
                          {cleaningPreview.actions_taken.map((act: string, i: number) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                        <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-2 border-t border-graphite-800">
                          <div>
                            <span className="text-graphite-400 block">Rows Before / After</span>
                            <span className="text-warm-50 font-bold">
                              {cleaningPreview.metrics_before.row_count} → {cleaningPreview.metrics_after.row_count}
                            </span>
                          </div>
                          <div>
                            <span className="text-graphite-400 block">Missing Cells Before / After</span>
                            <span className="text-emerald-400 font-bold">
                              {cleaningPreview.metrics_before.missing_cells} → {cleaningPreview.metrics_after.missing_cells}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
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
              Generate dashboards automatically using natural language prompts based on your uploaded datasets.
            </p>
            <button
              onClick={() => router.push('/dashboards')}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold"
            >
              Open Dashboard Builder
            </button>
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
              onClick={handleDeleteWorkspace}
              disabled={actionLoading}
              className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Workspace</span>
            </button>
          </div>
        </div>
      )}

      {/* Real Upload Dataset Modal (FR-008 & FR-009) */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-100">
          <div className="w-full max-w-lg bg-graphite-900 border border-graphite-700 rounded-3xl shadow-2xl p-6 relative">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-warm-50 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-emerald-400" />
                <span>Upload Dataset to Workspace</span>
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

            {uploadError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              {/* Drag & Drop Input Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-graphite-700 hover:border-emerald-500/60 rounded-2xl p-8 text-center transition-all bg-graphite-950/70 cursor-pointer group"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".csv,.xlsx,.json"
                  className="hidden"
                />
                <FileSpreadsheet className="w-12 h-12 text-emerald-400/80 group-hover:scale-110 group-hover:text-emerald-400 transition-all mx-auto mb-3" />
                
                {uploadFile ? (
                  <div>
                    <p className="text-xs font-bold text-emerald-400">{uploadFile.name}</p>
                    <p className="text-[11px] text-graphite-400 font-mono mt-0.5">
                      {(uploadFile.size / 1024).toFixed(1)} KB · Ready to ingest
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-bold text-warm-50 mb-1">
                      Click to choose or drop your CSV, XLSX, or JSON file
                    </p>
                    <p className="text-[11px] text-graphite-500">
                      Supported extensions: .csv, .xlsx, .json (Max 50MB)
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite-300 mb-1">
                  Dataset Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Q4 Regional Sales Ledger"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-xl text-xs text-warm-50 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-graphite-400 hover:text-warm-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !uploadFile}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
                >
                  {isUploading ? 'Ingesting & Profiling...' : 'Upload & Start Analysis'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Workspace Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-graphite-900 border border-graphite-700 rounded-2xl shadow-2xl p-6">
            <h3 className="text-base font-bold text-warm-50 mb-1">Edit Workspace</h3>
            <form onSubmit={handleUpdateWorkspace} className="space-y-4 mt-4">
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

      {/* Create Workspace Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-graphite-900 border border-graphite-700 rounded-2xl shadow-2xl p-6">
            <h3 className="text-base font-bold text-warm-50 mb-1">Create Private Workspace</h3>
            <form onSubmit={handleCreateWorkspace} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1">Workspace Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Supply Chain Analytics"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-lg text-xs text-warm-50 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1">Description (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Describe your workspace objectives..."
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  className="w-full px-3 py-2 bg-graphite-950 border border-graphite-700 rounded-lg text-xs text-warm-50 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-3 py-2 text-xs text-graphite-400 hover:text-warm-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-graphite-950 text-xs font-semibold rounded-lg"
                >
                  Create Workspace
                </button>
              </div>
            </form>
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
