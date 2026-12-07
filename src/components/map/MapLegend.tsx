'use client';

import React from 'react';
import type { LegendItem } from '@/types/map-state';

interface MapLegendProps {
  items: LegendItem[];
}

export default function MapLegend({ items }: MapLegendProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-[#0B121E]/95 border border-[#27364B] px-3 py-2.5 min-w-[210px] max-w-[280px] rounded-none shadow-lg">
      <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 border-b border-[#1E2B3D] pb-1.5 mb-2">
        संकेत / Legend
      </div>
      <ul className="space-y-1.5">
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="flex items-center gap-2.5 text-xs text-slate-200">
            <LegendSwatch symbol={item.symbol} color={item.color} />
            <span className="leading-snug">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LegendSwatch({ symbol, color }: { symbol: LegendItem['symbol']; color: string }) {
  if (symbol === 'fill') {
    return (
      <span
        className="w-3.5 h-3.5 shrink-0 border border-white/30 rounded-none"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (symbol === 'line') {
    return (
      <span
        className="w-4 h-[3px] shrink-0"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (symbol === 'dashed-line') {
    return (
      <span
        className="w-4 h-0 shrink-0 border-t-[3px] border-dashed"
        style={{ borderColor: color }}
      />
    );
  }
  return (
    <span
      className="w-2.5 h-2.5 shrink-0 rotate-45 border border-white/70"
      style={{ backgroundColor: color }}
    />
  );
}
