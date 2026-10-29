'use client';

import React from 'react';
import { useMapStore } from '@/stores/mapStore';
import { FocusRegion } from '@/types/gis';
import { 
  Plus, 
  Minus, 
  Compass, 
  Box, 
  RotateCcw, 
  Layers 
} from 'lucide-react';

export default function MapControls() {
  const focusMode = useMapStore((s) => s.focusMode);
  const setFocusMode = useMapStore((s) => s.setFocusMode);
  const mapMode = useMapStore((s) => s.mapMode);
  const setMapMode = useMapStore((s) => s.setMapMode);
  const zoom = useMapStore((s) => s.zoom);
  const pitch = useMapStore((s) => s.pitch);
  const setViewport = useMapStore((s) => s.setViewport);
  const resetMapToOverview = useMapStore((s) => s.resetMapToOverview);
  const leftPanelOpen = useMapStore((s) => s.leftPanelOpen);
  const setLeftPanelOpen = useMapStore((s) => s.setLeftPanelOpen);
  const saintsQuizOpen = useMapStore((s) => s.saintsQuizOpen);
  const setSaintsQuizOpen = useMapStore((s) => s.setSaintsQuizOpen);
  const livestockExplorerOpen = useMapStore((s) => s.livestockExplorerOpen);
  const setLivestockExplorerOpen = useMapStore((s) => s.setLivestockExplorerOpen);

  const focusRegions: FocusRegion[] = ['Overview', 'North', 'West', 'Central', 'East', 'South'];

  const handleZoomIn = () => {
    setViewport({ zoom: Math.min(zoom + 0.8, 14) });
  };

  const handleZoomOut = () => {
    setViewport({ zoom: Math.max(zoom - 0.8, 5) });
  };

  const handleResetBearing = () => {
    setViewport({ bearing: 0 });
  };

  const handleToggle3D = () => {
    setViewport({ pitch: pitch > 10 ? 0 : 45 });
  };

  return (
    <>
      {/* Top Floating Map Mode & Focus Pills */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col md:flex-row items-center gap-2 max-w-[95vw]">
        {/* Mode Selector */}
        <div className="flex items-center bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-full p-1 shadow-2xl">
          <button
            onClick={() => setMapMode('EXPLORE')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
              mapMode === 'EXPLORE'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            🗺️ EXPLORE
          </button>
          <button
            onClick={() => setMapMode('QUIZ')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
              mapMode === 'QUIZ'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            🎯 QUIZ MODE
          </button>
          <button
            onClick={() => setSaintsQuizOpen(!saintsQuizOpen)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all flex items-center gap-1.5 ${
              saintsQuizOpen
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/25 ring-2 ring-amber-300'
                : 'text-amber-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>🚩 संत महाक्विज (385 Qs)</span>
          </button>
          <button
            onClick={() => setLivestockExplorerOpen(!livestockExplorerOpen)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all flex items-center gap-1.5 ${
              livestockExplorerOpen
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-slate-950 shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-300'
                : 'text-emerald-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>🐾 पशु संपदा (20वीं पशुगणना)</span>
          </button>
        </div>

        {/* Dynamic Focus Presets (Section 19: Mobile Map Focus System) */}
        <div className="hidden sm:flex items-center bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-full p-1 shadow-2xl overflow-x-auto max-w-full">
          {focusRegions.map((region) => (
            <button
              key={region}
              onClick={() => setFocusMode(region)}
              className={`px-3 py-1 rounded-full text-xs transition-all whitespace-nowrap ${
                focusMode === region
                  ? 'bg-slate-700 text-amber-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {region === 'Overview' ? '전 전체 (Overview)' : region}
            </button>
          ))}
        </div>
      </div>

      {/* Floating Right Navigation Controls */}
      <div className="absolute top-20 right-4 z-20 flex flex-col items-center gap-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-2xl p-1.5 shadow-2xl">
        <button
          onClick={handleZoomIn}
          title="Zoom In"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="Zoom Out"
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className="w-full h-px bg-slate-800 my-0.5" />

        <button
          onClick={handleResetBearing}
          title="Reset North"
          className="p-2.5 rounded-xl text-slate-300 hover:text-amber-400 hover:bg-slate-800 active:scale-95 transition-all"
        >
          <Compass className="w-4 h-4" />
        </button>

        <button
          onClick={handleToggle3D}
          title="Toggle 3D Terrain Tilt"
          className={`p-2.5 rounded-xl transition-all ${
            pitch > 10 ? 'text-amber-400 bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Box className="w-4 h-4" />
        </button>

        <button
          onClick={resetMapToOverview}
          title="Reset to Full Rajasthan Overview"
          className="p-2.5 rounded-xl text-slate-300 hover:text-amber-400 hover:bg-slate-800 active:scale-95 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="w-full h-px bg-slate-800 my-0.5" />

        <button
          onClick={() => setLeftPanelOpen(!leftPanelOpen)}
          title="Toggle Layers & Topics Panel"
          className={`p-2.5 rounded-xl transition-all ${
            leftPanelOpen ? 'text-amber-400 bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile Focus Bar at Bottom (Section 18 & 19) */}
      <div className="sm:hidden absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-full px-2 py-1 shadow-2xl max-w-[94vw] overflow-x-auto">
        {focusRegions.map((region) => (
          <button
            key={region}
            onClick={() => setFocusMode(region)}
            className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap transition-all ${
              focusMode === region
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {region}
          </button>
        ))}
      </div>
    </>
  );
}
