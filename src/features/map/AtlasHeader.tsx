'use client';

import React from 'react';
import { useMapStore } from '@/stores/mapStore';
import DistrictSearch from './DistrictSearch';
import { Map, Target, Eye, EyeOff, RotateCcw } from 'lucide-react';

export default function AtlasHeader() {
  const activeMode = useMapStore((s) => s.activeMode);
  const setActiveMode = useMapStore((s) => s.setActiveMode);
  const labelsVisible = useMapStore((s) => s.labelsVisible);
  const toggleLabels = useMapStore((s) => s.toggleLabels);
  const resetMapToOverview = useMapStore((s) => s.resetMapToOverview);
  const startLocationQuiz = useMapStore((s) => s.startLocationQuiz);

  const handleModeSwitch = (mode: 'explore' | 'quiz') => {
    if (mode === 'quiz') {
      startLocationQuiz();
    } else {
      setActiveMode('explore');
    }
  };

  return (
    <header className="absolute top-0 inset-x-0 z-30 px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4 pointer-events-none">
      {/* 1. Left Brand Title */}
      <div className="pointer-events-auto flex items-center gap-2.5 bg-[#101A29]/90 backdrop-blur-md border border-[#34445A] px-3.5 py-2 rounded-2xl shadow-xl shrink-0">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F59E0B] to-amber-600 flex items-center justify-center text-slate-950 font-black text-sm shadow-md">
          RJ
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xs sm:text-sm font-bold text-white tracking-tight">
              राजस्थान जिला मानचित्रावली
            </h1>
            <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30">
              41 जिले
            </span>
          </div>
          <p className="text-[10px] text-[#A9B8CB] hidden sm:block">
            Rajasthan 41-District Geographic Atlas
          </p>
        </div>
      </div>

      {/* 2. Center Search Bar (in Explore Mode) */}
      {activeMode === 'explore' && (
        <div className="pointer-events-auto hidden md:block flex-1 max-w-sm">
          <DistrictSearch />
        </div>
      )}

      {/* 3. Right Mode Switcher & Map Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        {/* Mode Switcher */}
        <div className="flex items-center bg-[#101A29]/90 backdrop-blur-md border border-[#34445A] p-1 rounded-2xl shadow-xl">
          <button
            onClick={() => handleModeSwitch('explore')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeMode === 'explore'
                ? 'bg-[#F59E0B] text-slate-950 shadow-md'
                : 'text-[#A9B8CB] hover:text-white hover:bg-[#172235]'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">अन्वेषण (Explore)</span>
          </button>

          <button
            onClick={() => handleModeSwitch('quiz')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeMode === 'quiz'
                ? 'bg-[#F59E0B] text-slate-950 shadow-md'
                : 'text-[#A9B8CB] hover:text-white hover:bg-[#172235]'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">अभ्यास (Quiz)</span>
          </button>
        </div>

        {/* Labels Toggle */}
        <button
          onClick={toggleLabels}
          title={labelsVisible ? 'जिले के नाम छिपाएं' : 'जिले के नाम दिखाएं'}
          className={`p-2 sm:px-3 sm:py-2 rounded-2xl text-xs font-medium flex items-center gap-1.5 border transition-all shadow-xl backdrop-blur-md ${
            labelsVisible
              ? 'bg-[#101A29]/90 border-[#34445A] text-slate-200 hover:text-white'
              : 'bg-[#172235] border-amber-500/50 text-[#F59E0B]'
          }`}
        >
          {labelsVisible ? <Eye className="w-4 h-4 text-[#F59E0B]" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
          <span className="hidden sm:inline">{labelsVisible ? 'नाम दृश्य' : 'नाम छिपे'}</span>
        </button>

        {/* Reset Camera to Overview */}
        <button
          onClick={resetMapToOverview}
          title="संपूर्ण राजस्थान दृश्य रीसेट करें"
          className="p-2 sm:px-3 sm:py-2 bg-[#101A29]/90 hover:bg-[#172235] text-slate-300 hover:text-[#F59E0B] border border-[#34445A] rounded-2xl text-xs font-medium flex items-center gap-1.5 transition-all shadow-xl backdrop-blur-md"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="hidden sm:inline">रीसेट</span>
        </button>
      </div>
    </header>
  );
}
