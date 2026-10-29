'use client';

import React, { useState } from 'react';
import { useMapStore } from '@/stores/mapStore';
import { RAJASTHAN_LAYERS } from '@/features/layers/layerDefinitions';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';

export default function MapLegend() {
  const [isOpen, setIsOpen] = useState(false);
  const activeLayers = useMapStore((s) => s.activeLayers);

  // Filter layers currently active that have legend items
  const activeConfigs = RAJASTHAN_LAYERS.filter((l) => activeLayers.includes(l.id));

  if (activeConfigs.length === 0) return null;

  return (
    <div className="absolute bottom-16 sm:bottom-6 left-4 z-20 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-2xl shadow-2xl transition-all max-w-[260px]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white"
      >
        <span className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-amber-500" />
          Map Legend (मानचित्र संकेत)
        </span>
        {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>

      {isOpen && (
        <div className="p-3 pt-0 space-y-3 border-t border-slate-800 text-[11px] max-h-56 overflow-y-auto">
          {activeConfigs.map((layer) => (
            <div key={layer.id} className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {layer.nameHindi || layer.name}
              </div>
              <div className="space-y-1 pl-1">
                {layer.legend.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-300">
                    {item.type === 'fill' && (
                      <span
                        className="w-3.5 h-3.5 rounded border border-slate-600"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                    {item.type === 'line' && (
                      <span
                        className="w-4 h-1 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                    {item.type === 'dashed' && (
                      <span
                        className="w-4 h-1 border-t-2 border-dashed"
                        style={{ borderColor: item.color }}
                      />
                    )}
                    {item.type === 'point' && (
                      <span
                        className="w-2.5 h-2.5 rounded-full ring-2 ring-white/60 shadow-sm"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                    <span className="leading-tight">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
