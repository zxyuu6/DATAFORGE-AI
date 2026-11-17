'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { Globe2, Search, Filter, ExternalLink, Database, Sparkles, Building2 } from 'lucide-react';

const mockPublicDatasets = [
  {
    id: 'bps-inflasi-2024',
    title: 'Indeks Harga Konsumen dan Tingkat Inflasi Indonesia 2020-2024',
    category: 'Ekonomi',
    source: 'Badan Pusat Statistik (BPS)',
    region: 'Nasional (38 Provinsi)',
    records: '14,820 Baris',
    license: 'Open Government Data Indonesia',
    description: 'Data disagregasi inflasi kelompok pengeluaran makanan, minuman, perumahan, dan transportasi di Indonesia.'
  },
  {
    id: 'satu-data-stunting-2023',
    title: 'Prevalensi Balita Stunting per Kabupaten/Kota Indonesia',
    category: 'Kesehatan Agregat',
    source: 'Portal Satu Data Indonesia',
    region: '514 Kabupaten/Kota',
    records: '2,570 Baris',
    license: 'CC-BY 4.0',
    description: 'Data agregat prevalensi status gizi balita bersumber dari Survei Status Gizi Indonesia (SSGI).'
  },
  {
    id: 'kemdikbud-apk-apms',
    title: 'Angka Partisipasi Kasar (APK) dan Murni (APM) Pendidikan SMA/SMK',
    category: 'Pendidikan',
    source: 'Kemendikbudristek',
    region: 'Provinsi',
    records: '8,410 Baris',
    license: 'Open Access Portal',
    description: 'Distribusi rasio partisipasi sekolah jenjang menengah atas menurut jenis kelamin dan wilayah.'
  }
];

export default function PublicInsightsPage() {
  return (
    <AppShell title="Public Insights" subtitle="Explore curated public open data from BPS, Satu Data Indonesia, and academic repositories">
      <div className="space-y-6">
        {/* Search & Filter Header */}
        <div className="p-5 rounded-2xl bg-graphite-950 border border-graphite-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-graphite-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search public datasets (e.g. inflasi, pendidikan, komoditas)..."
              className="w-full pl-10 pr-4 py-2 bg-graphite-900 border border-graphite-700 rounded-xl text-xs text-warm-50 placeholder:text-graphite-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-xl bg-graphite-850 border border-graphite-700 text-xs text-warm-50 flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-graphite-400" />
              <span>All Categories</span>
            </button>
            <button className="px-3 py-2 rounded-xl bg-graphite-850 border border-graphite-700 text-xs text-warm-50 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-graphite-400" />
              <span>All Sources</span>
            </button>
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {mockPublicDatasets.map((ds) => (
            <div
              key={ds.id}
              className="p-5 rounded-2xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/30 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono font-semibold border border-emerald-500/20">
                    {ds.category}
                  </span>
                  <span className="text-[10px] text-graphite-400 font-mono">{ds.records}</span>
                </div>
                <h3 className="text-sm font-bold text-warm-50 line-clamp-2 mb-2 group-hover:text-emerald-400 transition-colors">
                  {ds.title}
                </h3>
                <p className="text-xs text-graphite-400 line-clamp-3 mb-4 leading-relaxed">
                  {ds.description}
                </p>
              </div>

              <div className="border-t border-graphite-800/80 pt-3 text-[11px] space-y-1.5 text-graphite-400">
                <div className="flex items-center justify-between">
                  <span>Source:</span>
                  <span className="text-warm-50 font-medium truncate max-w-[180px]">{ds.source}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>License:</span>
                  <span className="font-mono text-[10px] text-graphite-400">{ds.license}</span>
                </div>
                <div className="pt-2">
                  <button className="w-full py-2 rounded-xl bg-graphite-900 hover:bg-emerald-500 hover:text-graphite-950 border border-graphite-700 text-xs font-semibold text-warm-50 flex items-center justify-center gap-1.5 transition-all">
                    <span>Explore Visualizations</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
