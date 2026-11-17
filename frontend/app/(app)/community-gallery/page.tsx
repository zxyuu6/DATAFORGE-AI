'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { Share2, Search, Filter, Eye, Copy, Sparkles, UserCheck } from 'lucide-react';

const mockGalleries = [
  {
    id: 'comm-dash-1',
    title: 'Retail Store Omni-Channel Performance & Churn Matrix',
    category: 'Sales & Revenue',
    creator: 'Farhan Pratama',
    views: 1240,
    widgets: 8,
    description: 'Executive dashboard tracking revenue by territory, top 10 SKU velocity, and repeat customer conversion.'
  },
  {
    id: 'comm-dash-2',
    title: 'Hospital Bed Occupancy & Clinic Outpatient Demographics',
    category: 'Public Health & Demographics',
    creator: 'Siti Rahmawati',
    views: 890,
    widgets: 6,
    description: 'Regional aggregate telemetry analyzing average length of stay (ALOS) and bed turnover rates.'
  },
  {
    id: 'comm-dash-3',
    title: 'Academic Retention & Graduation Cohort Intelligence',
    category: 'Education & Academia',
    creator: 'Prof. Bambang S.',
    views: 650,
    widgets: 7,
    description: 'Multi-year student cohort tracking, GPA distributions, and credit completion milestones.'
  }
];

export default function CommunityGalleryPage() {
  return (
    <AppShell title="Community Gallery" subtitle="Explore, inspect, and duplicate shared community dashboard layouts">
      <div className="space-y-6">
        {/* Search & Categories */}
        <div className="p-5 rounded-2xl bg-graphite-950 border border-graphite-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-graphite-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search community templates and layouts..."
              className="w-full pl-10 pr-4 py-2 bg-graphite-900 border border-graphite-700 rounded-xl text-xs text-warm-50 placeholder:text-graphite-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-xl bg-graphite-850 border border-graphite-700 text-xs text-warm-50 flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-graphite-400" />
              <span>All Categories</span>
            </button>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {mockGalleries.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-graphite-950 border border-graphite-800 hover:border-emerald-500/30 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono font-semibold border border-cyan-500/20">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-graphite-400 font-mono">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{item.views}</span>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-warm-50 line-clamp-2 mb-2 group-hover:text-emerald-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-graphite-400 line-clamp-3 mb-4 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="border-t border-graphite-800/80 pt-3 text-[11px] space-y-2 text-graphite-400">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{item.creator}</span>
                  </span>
                  <span className="font-mono text-[10px] text-graphite-500">{item.widgets} widgets</span>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => alert('Duplicate Layout (without private dataset) will clone this blueprint to your workspace.')}
                    className="w-full py-2 rounded-xl bg-graphite-900 hover:bg-emerald-500 hover:text-graphite-950 border border-graphite-700 text-xs font-semibold text-warm-50 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate Layout</span>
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
