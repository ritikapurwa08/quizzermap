'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, FolderOpen, Search } from 'lucide-react';
import { getStateHref } from '@/data/subjects';
import type { MapState, TopicConfig } from '@/types/map-state';

interface StateSidebarProps {
  topic: TopicConfig;
  activeState: MapState | null;
}

export default function StateSidebar({ topic, activeState }: StateSidebarProps) {
  const [filter, setFilter] = useState('');

  const filteredStates = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return topic.states;
    return topic.states.filter(
      (st) =>
        st.title.toLowerCase().includes(q) ||
        st.titleHindi.includes(filter.trim()) ||
        st.tags?.some((t) => t.toLowerCase().includes(q) || t.includes(filter.trim()))
    );
  }, [topic.states, filter]);

  const activeIndex = activeState
    ? topic.states.findIndex((s) => s.slug === activeState.slug)
    : -1;
  const prevState = activeIndex > 0 ? topic.states[activeIndex - 1] : null;
  const nextState =
    activeIndex >= 0 && activeIndex < topic.states.length - 1
      ? topic.states[activeIndex + 1]
      : null;

  return (
    <aside className="w-[270px] shrink-0 bg-[#0B121E] border-r border-[#27364B] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-[#1A2536]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
            Map States ({topic.states.length})
          </span>
          <span className="text-[10px] font-mono text-amber-400">
            {topic.slug}
          </span>
        </div>
        <h2 className="text-sm font-bold text-slate-100 mt-1">{topic.titleHindi}</h2>
        {topic.description && (
          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
            {topic.description}
          </p>
        )}

        {topic.states.length > 3 && (
          <div className="mt-2.5 flex items-center bg-[#070C14] border border-[#27364B] focus-within:border-amber-400 px-2 h-7 rounded-none">
            <Search className="w-3 h-3 text-slate-500 mr-1.5 shrink-0" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter states..."
              className="w-full bg-transparent text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* State List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#151F2E]">
        {topic.states.length === 0 ? (
          <div className="p-4 text-xs text-slate-400 space-y-2">
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <FolderOpen className="w-4 h-4 text-amber-400" />
              No states added yet
            </div>
            <p className="leading-relaxed">
              Add modular state files under{' '}
              <code className="text-amber-300 bg-[#070C14] px-1 py-0.5 text-[11px]">
                src/data/subjects/{topic.subject}/
              </code>{' '}
              and register them in the topic index.
            </p>
          </div>
        ) : filteredStates.length === 0 ? (
          <div className="p-4 text-xs text-slate-500">No matching states.</div>
        ) : (
          filteredStates.map((st) => {
            const isActive = st.slug === activeState?.slug;
            return (
              <Link
                key={st.id}
                href={getStateHref(st)}
                className={`block px-3 py-2.5 transition-colors border-l-2 ${
                  isActive
                    ? 'bg-[#131F31] border-amber-400 text-slate-100'
                    : 'border-transparent hover:bg-[#101928] text-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 shrink-0 mt-0.5 ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-[#172235] text-slate-400'
                    }`}
                  >
                    {String(st.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold leading-snug">
                      {st.titleHindi}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {st.title}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* Bottom Prev / Next Revision Controls */}
      {topic.states.length > 0 && (
        <div className="p-2 border-t border-[#1A2536] bg-[#080E18] grid grid-cols-2 gap-1.5">
          {prevState ? (
            <Link
              href={getStateHref(prevState)}
              className="flex items-center justify-center gap-1 h-8 px-2 text-xs bg-[#101928] hover:bg-[#172336] border border-[#27364B] text-slate-200 transition-colors rounded-none"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </Link>
          ) : (
            <span className="flex items-center justify-center gap-1 h-8 px-2 text-xs bg-[#0B121E] border border-[#1A2536] text-slate-600 rounded-none cursor-not-allowed">
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </span>
          )}

          {nextState ? (
            <Link
              href={getStateHref(nextState)}
              className="flex items-center justify-center gap-1 h-8 px-2 text-xs bg-[#101928] hover:bg-[#172336] border border-[#27364B] text-slate-200 transition-colors rounded-none"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <span className="flex items-center justify-center gap-1 h-8 px-2 text-xs bg-[#0B121E] border border-[#1A2536] text-slate-600 rounded-none cursor-not-allowed">
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      )}
    </aside>
  );
}
