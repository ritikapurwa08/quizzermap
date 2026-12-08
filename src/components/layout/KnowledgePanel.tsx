'use client';

import React from 'react';
import { BookOpen, Lightbulb, MapPin, Sparkles, Tag, X } from 'lucide-react';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import type { ActivePinShape } from '@/components/map/StudySvgMap';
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
      <div className="p-5 flex-1 flex flex-col justify-center text-slate-600 bg-white">
        <div className="border border-slate-300 bg-white p-4 space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-widest text-amber-700">
            Empty Topic
          </div>
          <p className="text-sm text-slate-900 font-semibold">
            Select a topic with Map States or use Cartography Tools to build a diagram.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700">
            {activeState.subject} / {activeState.topic}
          </span>
          <span className="text-[10px] font-mono font-semibold text-slate-500">
            #{String(activeState.order).padStart(2, '0')}
          </span>
        </div>
        <h1 className="text-base font-bold text-slate-900 leading-snug mt-0.5">
          {activeState.titleHindi}
        </h1>
        <p className="text-xs text-slate-500">{activeState.title}</p>
        {activeState.subtitle && (
          <p className="text-[11px] text-amber-900 font-medium mt-1.5 border-l-2 border-amber-600 pl-2">
            {activeState.subtitle}
          </p>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {(selectedDistrict || selectedPin) && (
          <section className="border border-slate-900 bg-amber-50/40 p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <MapPin className="w-3.5 h-3.5 text-amber-700" />
                {selectedPin
                  ? selectedPin.labelHindi || selectedPin.label
                  : `${selectedDistrict?.nameHindi} (${selectedDistrict?.name})`}
              </div>
              <button
                type="button"
                onClick={onClearSelection}
                className="text-slate-500 hover:text-slate-900"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {selectedDistrict && !selectedPin && (
              <div className="text-[11px] font-mono text-slate-600">
                Division: {selectedDistrict.division} • HQ: {selectedDistrict.headquarters}
              </div>
            )}
            {selectedPin && (
              <div className="text-[11px] font-mono text-slate-600">
                {selectedPin.label} • [{selectedPin.coordinates[1].toFixed(2)}°N,{' '}
                {selectedPin.coordinates[0].toFixed(2)}°E]
              </div>
            )}
            {(selectedPin?.note || districtNote) && (
              <p className="text-xs text-slate-800 leading-relaxed pt-1 border-t border-slate-200">
                {selectedPin?.note || districtNote}
              </p>
            )}
          </section>
        )}

        {/* Summary */}
        <section className="border border-slate-300 bg-white p-3">
          <p className="text-xs text-slate-800 leading-relaxed font-medium">
            {activeState.summary}
          </p>
        </section>

        {/* Tricks & Mnemonics */}
        {activeState.tricks && activeState.tricks.length > 0 && (
          <section className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-700">
              <Sparkles className="w-3.5 h-3.5" />
              Tricks & Mnemonics (याद रखने की ट्रिक)
            </div>
            {activeState.tricks.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="border border-amber-400 bg-[#FFFBEB] p-3 space-y-1.5"
              >
                <div className="text-[11px] font-bold text-amber-900">{item.title}</div>
                <div className="text-xs font-bold text-slate-950 bg-white border border-amber-300 px-2.5 py-1.5">
                  {item.trick}
                </div>
                {item.breakdown && item.breakdown.length > 0 && (
                  <ul className="space-y-1 pt-1">
                    {item.breakdown.map((line, i) => (
                      <li key={i} className="text-xs text-slate-800 leading-snug">
                        • {line}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Structured Study Notes */}
        {activeState.notes.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-sky-700">
              <BookOpen className="w-3.5 h-3.5" />
              Study Notes (अध्ययन बिंदु)
            </div>
            {activeState.notes.map((sec, idx) => (
              <div key={`${sec.heading}-${idx}`} className="border border-slate-300 bg-white p-3 space-y-1.5">
                <h3 className="text-xs font-bold text-slate-900">{sec.heading}</h3>
                <ul className="space-y-1.5">
                  {sec.bullets.map((b, i) => (
                    <li key={i} className="text-xs text-slate-700 leading-relaxed flex gap-2">
                      <span className="text-sky-700 shrink-0">▪</span>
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
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-700">
              <Lightbulb className="w-3.5 h-3.5" />
              Key Exam Facts
            </div>
            <ul className="border border-emerald-300 bg-white p-3 space-y-1.5">
              {activeState.keyFacts.map((fact, idx) => (
                <li key={idx} className="text-xs text-slate-800 leading-snug flex gap-2">
                  <span className="text-emerald-700 font-bold shrink-0">✓</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* District Groups */}
        {activeState.districtGroups && activeState.districtGroups.length > 0 && (
          <section className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500">
              Highlighted Districts
            </div>
            <div className="space-y-2">
              {activeState.districtGroups.map((group) => (
                <div key={group.id} className="border border-slate-300 bg-white p-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 mb-1.5">
                    <span
                      className="w-2.5 h-2.5 shrink-0 border border-slate-700"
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
                          className="text-[11px] bg-white border border-slate-300 px-1.5 py-0.5 text-slate-800 font-medium"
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

        {/* Tags & File Hint */}
        <section className="pt-2 border-t border-slate-200 space-y-2">
          {activeState.tags && activeState.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag className="w-3 h-3 text-slate-400" />
              {activeState.tags.map((t) => (
                <span
                  key={t}
                  className="text-[10px] bg-white border border-slate-300 px-1.5 py-0.5 text-slate-600"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
          <div className="text-[10px] font-mono text-slate-400 break-all">
            Config: src/data/subjects/{activeState.subject}/{activeState.topic}/{activeState.slug}.ts
          </div>
        </section>
      </div>
    </div>
  );
}
