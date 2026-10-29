'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import LayerManager from '@/features/map/LayerManager';
import MapControls from '@/features/map/MapControls';
import MapLegend from '@/features/map/MapLegend';
import MapSearch from '@/features/map/MapSearch';
import FeaturePanel from '@/features/map/FeaturePanel';
import QuizEngine from '@/features/quiz/QuizEngine';
import SaintsQuizModal from '@/features/quiz/SaintsQuizModal';
import LivestockMapExplorer from '@/features/livestock/LivestockMapExplorer';
import { useMapStore } from '@/stores/mapStore';

// Dynamically import MapContainer to avoid SSR issues with MapLibre GL WebGL
const MapContainer = dynamic(() => import('@/features/map/MapContainer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      <div className="text-sm font-semibold tracking-wide text-slate-300">
        Initializing MapLibre GL GIS Engine...
      </div>
      <div className="text-xs text-slate-500">Loading Survey of India Vector Boundaries</div>
    </div>
  )
});

export default function AtlasHomePage() {
  const mapMode = useMapStore((s) => s.mapMode);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* 1. Primary Full-Viewport MapLibre Engine (Visual Hero Interface) */}
      <div className="absolute inset-0 w-full h-full z-0">
        <MapContainer />
      </div>

      {/* 2. Left Collapsible Layer & Topic Navigation */}
      <LayerManager />

      {/* 3. Global Floating Search (Top Left) */}
      {mapMode !== 'QUIZ' && (
        <div className="absolute top-4 left-16 z-20 hidden sm:block">
          <MapSearch />
        </div>
      )}

      {/* 4. Floating Top Mode & Focus Camera Controls */}
      {mapMode !== 'QUIZ' && <MapControls />}

      {/* 5. Dynamic Seterra-Style Quiz Overlay */}
      <QuizEngine />

      {/* 6. Comprehensive Saints & Shrines Mega Quiz Modal (385 Questions) */}
      <SaintsQuizModal />

      {/* 6b. Comprehensive Livestock Wealth & 20th Census Explorer */}
      <LivestockMapExplorer />

      {/* 7. Floating Dynamic Layer Legend */}
      <MapLegend />

      {/* 8. Right Collapsible Feature Information Panel & Mobile Bottom Sheet */}
      <FeaturePanel />
    </main>
  );
}
