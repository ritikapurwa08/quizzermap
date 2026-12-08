'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Download, FileCode2, MapPin, Search, X } from 'lucide-react';
import { RAJASTHAN_41_DISTRICTS, type DistrictInfo } from '@/data/districts41';
import { SUBJECTS, getSubjectHref, getTopicHref } from '@/data/subjects';
import type { SubjectConfig, TopicConfig } from '@/types/map-state';

interface SubjectNavProps {
  activeSubject: SubjectConfig;
  activeTopic: TopicConfig;
  canExport: boolean;
  isExporting: boolean;
  onSelectDistrict: (slug: string | null) => void;
  onExportPng: () => void;
  onExportSvg: () => void;
}

export default function SubjectNav({
  activeSubject,
  activeTopic,
  canExport,
  isExporting,
  onSelectDistrict,
  onExportPng,
  onExportSvg,
}: SubjectNavProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const matches = useMemo<DistrictInfo[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return RAJASTHAN_41_DISTRICTS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.nameHindi.includes(query.trim()) ||
        d.division.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  const handlePick = (slug: string) => {
    onSelectDistrict(slug);
    setQuery('');
    setFocused(false);
  };

  return (
    <header className="shrink-0 bg-white border-b border-slate-300 select-none z-30">
      {/* Row 1: Brand + 4 Subject Tabs + Quick District Locator + MS Word Export */}
      <div className="h-12 px-4 flex items-center justify-between gap-3 border-b border-slate-200">
        <div className="flex items-center gap-5 min-w-0">
          <Link
            href={getSubjectHref('geography')}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-7 h-7 bg-slate-900 text-white font-black text-xs flex items-center justify-center">
              RJ
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold tracking-wider uppercase text-slate-900 group-hover:text-amber-700 transition-colors">
                Rajasthan Study Atlas
              </div>
              <div className="text-[10px] font-mono text-slate-500">
                41-District Precision SVG
              </div>
            </div>
          </Link>

          <nav className="flex items-center h-12">
            {SUBJECTS.map((subj) => {
              const isActive = subj.id === activeSubject.id;
              return (
                <Link
                  key={subj.id}
                  href={getSubjectHref(subj.id)}
                  className={`h-full px-3 flex items-center gap-1.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-slate-900 text-slate-950 bg-slate-50'
                      : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>{subj.title}</span>
                  <span className="text-[11px] opacity-75 font-normal">
                    ({subj.titleHindi})
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick 41-District Jump Search */}
          <div className="relative w-52">
            <div className="flex items-center bg-white border border-slate-300 focus-within:border-slate-900 px-2.5 h-8">
              <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Locate district..."
                className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-slate-400 hover:text-slate-900 ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {focused && matches.length > 0 && (
              <div className="absolute right-0 top-9 w-64 bg-white border border-slate-900 z-50 divide-y divide-slate-200">
                {matches.map((d) => (
                  <button
                    key={d.slug}
                    type="button"
                    onMouseDown={() => handlePick(d.slug)}
                    className="w-full px-3 py-2 text-left flex items-center justify-between hover:bg-slate-100 transition-colors"
                  >
                    <span className="text-xs text-slate-900 flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3 h-3 text-amber-600" />
                      {d.nameHindi} ({d.name})
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {d.division}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* MS Word Ready One-Click Export */}
          <div className="flex items-center border border-slate-900">
            <button
              type="button"
              disabled={!canExport || isExporting}
              onClick={onExportPng}
              title="Export pure white 300 DPI (3x) PNG cropped tightly for MS Word"
              className="h-8 px-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? 'Exporting...' : 'Export Word PNG'}
            </button>
            <button
              type="button"
              disabled={!canExport || isExporting}
              onClick={onExportSvg}
              title="Export crisp vector SVG for MS Word"
              className="h-8 px-2.5 bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-bold border-l border-slate-900 flex items-center gap-1 disabled:opacity-40"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              SVG
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Topic Tabs inside Active Subject */}
      <div className="h-9 px-4 flex items-center gap-1 bg-white overflow-x-auto">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 mr-2 shrink-0">
          Topics:
        </span>
        {activeSubject.topics.map((topic) => {
          const isActive = topic.slug === activeTopic.slug;
          return (
            <Link
              key={topic.id}
              href={getTopicHref(activeSubject.slug, topic.slug)}
              className={`px-3 h-7 flex items-center gap-2 text-xs border transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 border-slate-900 text-white font-semibold'
                  : 'bg-white border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              <span>{topic.titleHindi}</span>
              <span className={`text-[11px] ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                ({topic.title})
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : topic.states.length > 0
                      ? 'bg-slate-100 text-slate-800 border border-slate-300 font-semibold'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {topic.states.length}
              </span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
