'use client';

import React from 'react';
import { BookOpen, Lightbulb, MapPin, Sparkles, Tag, X } from 'lucide-react';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import type { ActivePinShape } from '@/components/map/StudyMapEngine';
import type { DistrictSlug, MapState } from '@/types/map-state';

interface KnowledgePanelProps {
  activeState: MapState | null;
  selectedDistrictSlug: string | null;
  selectedPin: ActivePinShape | null;
  onClearSelection: () => void;
}

export default function KnowledgePanel({
  activeState,
  selectedDistrictSlug,
  selectedPin,
  onClearSelection,
}: KnowledgePanelProps) {
  const selectedDistrict = selectedDistrictSlug
    ? DISTRICTS_BY_SLUG[selectedDistrictSlug] ?? null
    : null;
  const districtNote =
    selectedDistrictSlug && activeState?.districtNotes
      ? activeState.districtNotes[selectedDistrictSlug as DistrictSlug]
      : undefined;

  if (!activeState) {
    return (
      <aside className="w-[380px] shrink-0 bg-[#0B121E] border-l border-[#27364B] p-5 flex flex-col justify-center text-slate-400">
        <div className="border border-[#27364B] bg-[#070C14] p-4 rounded-none space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-400">
            Empty Topic
          </div>
          <p className="text-sm text-slate-200 font-semibold">
            Select a topic with Map States or add your first state config.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Use the <span className="text-amber-300">Physical Divisions</span> tab under Geography
            to inspect the sample states.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-[390px] shrink-0 bg-[#0B121E] border-l border-[#27364B] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-[#1A2536] bg-[#080E18]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
            {activeState.subject} / {activeState.topic}
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            #{String(activeState.order).padStart(2, '0')}
          </span>
        </div>
        <h1 className="text-lg font-bold text-slate-100 leading-snug mt-1">
          {activeState.titleHindi}
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">{activeState.title}</p>
        {activeState.subtitle && (
          <p className="text-xs text-amber-300/90 mt-1.5 border-l-2 border-amber-500 pl-2">
            {activeState.subtitle}
          </p>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Clicked Pin / District Inspector */}
        {(selectedDistrict || selectedPin) && (
          <section className="border border-amber-500/60 bg-[#121D2F] p-3 rounded-none space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <MapPin className="w-3.5 h-3.5" />
                {selectedPin
                  ? selectedPin.labelHindi || selectedPin.label
                  : `${selectedDistrict?.nameHindi} (${selectedDistrict?.name})`}
              </div>
              <button
                type="button"
                onClick={onClearSelection}
                className="text-slate-400 hover:text-white"
                title="Clear selection"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {selectedDistrict && !selectedPin && (
              <div className="text-[11px] font-mono text-slate-400">
                Division: {selectedDistrict.division} • HQ: {selectedDistrict.headquarters}
              </div>
            )}
            {selectedPin && (
              <div className="text-[11px] font-mono text-slate-400">
                {selectedPin.label} • [{selectedPin.coordinates[0].toFixed(2)},{' '}
                {selectedPin.coordinates[1].toFixed(2)}]
              </div>
            )}
            {(selectedPin?.note || districtNote) && (
              <p className="text-xs text-slate-200 leading-relaxed pt-1 border-t border-[#24344D]">
                {selectedPin?.note || districtNote}
              </p>
            )}
          </section>
        )}

        {/* Summary */}
        <section className="border border-[#1E2B3D] bg-[#070C14] p-3 rounded-none">
          <p className="text-xs text-slate-200 leading-relaxed">{activeState.summary}</p>
        </section>

        {/* Tricks & Mnemonics */}
        {activeState.tricks && activeState.tricks.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              Tricks & Mnemonics (याद रखने की ट्रिक)
            </div>
            <div className="space-y-2">
              {activeState.tricks.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="border border-amber-500/40 bg-amber-950/15 p-3 rounded-none space-y-1.5"
                >
                  <div className="text-[11px] font-semibold text-amber-300">
                    {item.title}
                  </div>
                  <div className="text-sm font-bold text-slate-100 tracking-wide bg-[#070C14] border border-amber-500/30 px-2.5 py-1.5">
                    {item.trick}
                  </div>
                  {item.breakdown && item.breakdown.length > 0 && (
                    <ul className="grid grid-cols-1 gap-1 pt-1">
                      {item.breakdown.map((line, i) => (
                        <li key={i} className="text-xs text-slate-300 leading-snug">
                          • {line}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Structured Study Notes */}
        {activeState.notes.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-sky-400">
              <BookOpen className="w-3.5 h-3.5" />
              Study Notes (अध्ययन बिंदु)
            </div>
            {activeState.notes.map((sec, idx) => (
              <div
                key={`${sec.heading}-${idx}`}
                className="border border-[#1E2B3D] bg-[#080E18] p-3 rounded-none space-y-1.5"
              >
                <h3 className="text-xs font-bold text-slate-100">{sec.heading}</h3>
                <ul className="space-y-1.5">
                  {sec.bullets.map((b, i) => (
                    <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                      <span className="text-sky-400 shrink-0">▪</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {/* Key Facts */}
        {activeState.keyFacts && activeState.keyFacts.length > 0 && (
          <section className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-emerald-400">
              <Lightbulb className="w-3.5 h-3.5" />
              Key Exam Facts
            </div>
            <ul className="border border-[#1E2B3D] bg-[#070C14] p-3 space-y-1.5 rounded-none">
              {activeState.keyFacts.map((fact, idx) => (
                <li key={idx} className="text-xs text-slate-200 leading-snug flex gap-2">
                  <span className="text-emerald-400 shrink-0">✓</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* District Groups Quick Reference */}
        {activeState.districtGroups && activeState.districtGroups.length > 0 && (
          <section className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
              Highlighted Districts
            </div>
            <div className="space-y-2">
              {activeState.districtGroups.map((group) => (
                <div
                  key={group.id}
                  className="border border-[#1E2B3D] bg-[#070C14] p-2.5 rounded-none"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 mb-1.5">
                    <span
                      className="w-2.5 h-2.5 shrink-0 border border-white/30"
                      style={{ backgroundColor: group.color }}
                    />
                    {group.label} ({group.districts.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {group.districts.map((slug) => {
                      const d = DISTRICTS_BY_SLUG[slug];
                      return (
                        <span
                          key={slug}
                          className="text-[11px] bg-[#111B2B] border border-[#24344D] px-1.5 py-0.5 text-slate-300"
                        >
                          {d?.nameHindi ?? slug}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tags & Config File Path */}
        <section className="pt-2 border-t border-[#1A2536] space-y-2">
          {activeState.tags && activeState.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag className="w-3 h-3 text-slate-500" />
              {activeState.tags.map((t) => (
                <span
                  key={t}
                  className="text-[10px] bg-[#101928] border border-[#24344D] px-1.5 py-0.5 text-slate-400"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
          <div className="text-[10px] font-mono text-slate-500 break-all">
            Config: src/data/subjects/{activeState.subject}/{activeState.topic}/{activeState.slug}.ts
          </div>
        </section>
      </div>
    </aside>
  );
}
