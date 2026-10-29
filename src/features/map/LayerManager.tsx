'use client';

import React from 'react';
import Link from 'next/link';
import { useMapStore } from '@/stores/mapStore';
import { RAJASTHAN_LAYERS } from '@/features/layers/layerDefinitions';
import { 
  Layers, 
  MapPin, 
  Compass, 
  Mountain, 
  Shield, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Activity 
} from 'lucide-react';

export default function LayerManager() {
  const activeLayers = useMapStore((s) => s.activeLayers);
  const toggleLayer = useMapStore((s) => s.toggleLayer);
  const leftPanelOpen = useMapStore((s) => s.leftPanelOpen);
  const setLeftPanelOpen = useMapStore((s) => s.setLeftPanelOpen);
  const districtResolution = useMapStore((s) => s.districtResolution);
  const setDistrictResolution = useMapStore((s) => s.setDistrictResolution);
  const districtCountModel = useMapStore((s) => s.districtCountModel);
  const setDistrictCountModel = useMapStore((s) => s.setDistrictCountModel);

  // Group layers by category
  const categories = ['Administrative', 'Economy', 'Hydrology', 'Physical', 'History'] as const;

  return (
    <>
      {/* Left Collapsible Panel */}
      <div
        className={`fixed lg:absolute top-0 bottom-0 left-0 z-30 w-80 bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 shadow-2xl flex flex-col transition-all duration-300 ${
          leftPanelOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg text-slate-950 font-black text-sm">
              RL
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                RajLearn Atlas
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-semibold border border-amber-500/30">
                  GIS v1.0
                </span>
              </h1>
              <p className="text-[10px] text-slate-400">Interactive Cartography & GK</p>
            </div>
          </div>

          <button
            onClick={() => setLeftPanelOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Dedicated Rajasthan Scope Banner (Exclusively Rajasthan) */}
        <div className="px-4 py-3 border-b border-slate-800 bg-amber-500/5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              केवल राजस्थान (Rajasthan Exclusive)
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 font-semibold border border-amber-500/20">
              State Scope
            </span>
          </div>
          <p className="text-[11px] text-slate-300 font-medium leading-snug">
            सम्पूर्ण राजस्थान भौगोलिक, प्रशासनिक, जल प्रणाली एवं ऐतिहासिक धरोहर अध्ययन
          </p>
        </div>

        {/* Semantic Layers List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-500" />
                Thematic Layers (विषयगत परतें)
              </span>
            </div>

            <div className="space-y-4">
              {categories.map((cat) => {
                const catLayers = RAJASTHAN_LAYERS.filter((l) => l.category === cat);
                if (catLayers.length === 0) return null;

                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider pl-1">
                      {cat}
                    </div>

                    <div className="space-y-1">
                      {catLayers.map((layer) => {
                        const isChecked = activeLayers.includes(layer.id);
                        return (
                          <button
                            key={layer.id}
                            onClick={() => toggleLayer(layer.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all border ${
                              isChecked
                                ? 'bg-slate-800/90 text-white border-amber-500/40 shadow-sm'
                                : 'bg-slate-900/40 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {layer.category === 'Administrative' && <MapPin className="w-3.5 h-3.5 text-amber-500" />}
                              {layer.category === 'Economy' && <Activity className="w-3.5 h-3.5 text-emerald-400" />}
                              {layer.category === 'Hydrology' && <Compass className="w-3.5 h-3.5 text-sky-400" />}
                              {layer.category === 'Physical' && <Mountain className="w-3.5 h-3.5 text-amber-600" />}
                              {layer.category === 'History' && <Shield className="w-3.5 h-3.5 text-rose-500" />}
                              <div>
                                <div className="text-xs font-medium">{layer.name}</div>
                                <div className="text-[10px] text-slate-400">{layer.nameHindi}</div>
                              </div>
                            </div>

                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                isChecked
                                  ? 'bg-amber-500 border-amber-400 text-slate-950'
                                  : 'border-slate-600 bg-slate-800'
                              }`}
                            >
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Administrative District Model (41 vs 33) */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>District Model (जिला मॉडल)</span>
              <span className="text-amber-400 font-bold">{districtCountModel} Districts</span>
            </span>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-[11px]">
              <button
                onClick={() => setDistrictCountModel('41')}
                className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center ${
                  districtCountModel === '41'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                41 Districts (Owned)
              </button>
              <button
                onClick={() => setDistrictCountModel('33')}
                className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center ${
                  districtCountModel === '33'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                33 Districts (Classic)
              </button>
            </div>
          </div>

          {/* Geometry Resolution (Section 11) */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Boundary Resolution (सटीकता)
            </span>
            <div className="grid grid-cols-3 gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-[11px]">
              {(['high', 'medium', 'low'] as const).map((res) => (
                <button
                  key={res}
                  onClick={() => setDistrictResolution(res)}
                  className={`py-1 rounded font-medium capitalize transition-all ${
                    districtResolution === res
                      ? 'bg-slate-700 text-amber-400 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer: Data Quality Link (Section 10) */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-[11px]">
          <Link
            href="/data-health"
            className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
          >
            <Activity className="w-3.5 h-3.5" />
            GIS Data Health (99.8%)
          </Link>
          <span className="text-slate-500 text-[10px]">WGS84 EPSG:4326</span>
        </div>
      </div>

      {/* Floating Toggle Button when Left Panel is Closed */}
      {!leftPanelOpen && (
        <button
          onClick={() => setLeftPanelOpen(true)}
          className="absolute top-4 left-4 z-20 p-2.5 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/60 text-slate-300 hover:text-white shadow-2xl transition-all hover:bg-slate-800"
          title="Open Layers & Topics"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </>
  );
}
