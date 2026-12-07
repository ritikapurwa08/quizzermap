'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X, MapPin } from 'lucide-react';
import { RAJASTHAN_41_DISTRICTS, type DistrictInfo } from '@/data/districts41';
import { SUBJECTS, getSubjectHref, getTopicHref } from '@/data/subjects';
import type { SubjectConfig, TopicConfig } from '@/types/map-state';

interface SubjectNavProps {
  activeSubject: SubjectConfig;
  activeTopic: TopicConfig;
  onSelectDistrict: (slug: string | null) => void;
}

export default function SubjectNav({
  activeSubject,
  activeTopic,
  onSelectDistrict,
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
    <header className="shrink-0 bg-[#0B121E] border-b border-[#27364B] select-none z-30">
      {/* Row 1: Brand + 4 Subject Tabs + District Quick Locator */}
      <div className="h-12 px-4 flex items-center justify-between gap-4 border-b border-[#1A2536]">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href={getSubjectHref('geography')}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-7 h-7 bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center rounded-none">
              RJ
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold tracking-wider uppercase text-slate-100 group-hover:text-amber-400 transition-colors">
                Rajasthan Study Atlas
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                41-District Visual Map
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
                  className={`h-full px-3.5 flex items-center gap-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-amber-400 text-amber-400 bg-[#111B2B]'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-[#101827]'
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

        {/* Quick 41-District Jump Search */}
        <div className="relative w-64 shrink-0">
          <div className="flex items-center bg-[#070C14] border border-[#27364B] focus-within:border-amber-400 px-2.5 h-8 rounded-none">
            <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Locate district (जिला खोजें)..."
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-white ml-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {focused && matches.length > 0 && (
            <div className="absolute right-0 top-9 w-full bg-[#0B121E] border border-[#27364B] shadow-2xl z-50 rounded-none divide-y divide-[#1A2536]">
              {matches.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  onMouseDown={() => handlePick(d.slug)}
                  className="w-full px-3 py-2 text-left flex items-center justify-between hover:bg-[#142033] transition-colors"
                >
                  <span className="text-xs text-slate-100 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    {d.nameHindi} ({d.name})
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {d.division}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Topic Tabs inside Active Subject */}
      <div className="h-9 px-4 flex items-center gap-1 bg-[#080E18] overflow-x-auto">
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mr-2 shrink-0">
          Topics:
        </span>
        {activeSubject.topics.map((topic) => {
          const isActive = topic.slug === activeTopic.slug;
          return (
            <Link
              key={topic.id}
              href={getTopicHref(activeSubject.slug, topic.slug)}
              className={`px-3 h-7 flex items-center gap-2 text-xs border transition-colors rounded-none whitespace-nowrap ${
                isActive
                  ? 'bg-[#172336] border-amber-500/70 text-amber-300 font-semibold'
                  : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-[#111B2B]'
              }`}
            >
              <span>{topic.titleHindi}</span>
              <span className="text-[11px] text-slate-400">({topic.title})</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 ${
                  topic.states.length > 0
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-slate-800 text-slate-500'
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
