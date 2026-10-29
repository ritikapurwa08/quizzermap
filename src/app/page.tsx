'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import AtlasHeader from '@/features/map/AtlasHeader';
import DistrictSearch from '@/features/map/DistrictSearch';
import DistrictCard from '@/features/map/DistrictCard';
import RecallQuiz from '@/features/quiz/RecallQuiz';
import { useMapStore } from '@/stores/mapStore';

// Dynamically import MapContainer to avoid SSR issues with MapLibre GL WebGL
const MapContainer = dynamic(() => import('@/features/map/MapContainer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-screen bg-[#080D16] flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-10 h-10 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin" />
      <div className="text-sm font-semibold tracking-wide text-slate-200">
        मानचित्र लोड हो रहा है (Loading MapLibre Engine)...
      </div>
      <div className="text-xs text-slate-500">राजस्थान 41 जिला सीमांकन (Location Only)</div>
    </div>
  )
});

export default function AtlasHomePage() {
  const activeMode = useMapStore((s) => s.activeMode);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#080D16]">
      {/* 1. Primary Full-Viewport MapLibre Engine */}
      <div className="absolute inset-0 w-full h-full z-0">
        <MapContainer />
      </div>

      {/* 2. Top Navigation Bar */}
      <AtlasHeader />

      {/* 3. Mobile Floating Search Bar (Explore Mode only) */}
      {activeMode === 'explore' && (
        <div className="md:hidden absolute top-16 inset-x-3 z-20 flex justify-center">
          <DistrictSearch />
        </div>
      )}

      {/* 4. District Location Card / Drawer */}
      <DistrictCard />

      {/* 5. Location Recall Quiz Overlay & Summary */}
      <RecallQuiz />
    </main>
  );
}
