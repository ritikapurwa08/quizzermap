'use client';

import React from 'react';
import { useMapStore } from '@/stores/mapStore';
import { X, MapPin, Compass, Play, ZoomIn } from 'lucide-react';

export default function DistrictCard() {
  const selectedDistrict = useMapStore((s) => s.selectedDistrict);
  const setSelectedDistrict = useMapStore((s) => s.setSelectedDistrict);
  const startLocationQuiz = useMapStore((s) => s.startLocationQuiz);
  const setViewport = useMapStore((s) => s.setViewport);
  const activeMode = useMapStore((s) => s.activeMode);

  if (!selectedDistrict || activeMode !== 'explore') return null;

  const handleClose = () => {
    setSelectedDistrict(null);
  };

  const handleZoomCloser = () => {
    setViewport({
      center: selectedDistrict.center,
      zoom: 9.5
    });
  };

  const handlePracticeDistrict = () => {
    startLocationQuiz({ targetSlug: selectedDistrict.slug });
  };

  const [lng, lat] = selectedDistrict.center;

  return (
    <>
      {/* Desktop Floating Right Card */}
      <div className="hidden sm:flex flex-col absolute top-20 right-6 z-30 w-80 bg-[#101A29]/95 backdrop-blur-xl border border-[#34445A] rounded-2xl shadow-2xl overflow-hidden text-[#F8FAFC] animate-in fade-in slide-in-from-right-4 duration-200">
        {/* Header */}
        <div className="p-4 pb-3 border-b border-[#34445A] flex items-start justify-between bg-gradient-to-b from-[#172235]/60 to-transparent">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30">
                {selectedDistrict.division} संभाग
              </span>
              <span className="text-[10px] uppercase font-medium text-[#A9B8CB]">
                जिला (District)
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {selectedDistrict.nameHindi}
            </h2>
            <p className="text-xs text-slate-300 font-medium">
              {selectedDistrict.name}
            </p>
          </div>

          <button
            onClick={handleClose}
            className="p-1 rounded-full text-[#A9B8CB] hover:text-white hover:bg-[#172235] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body: STRICTLY Location & Geographic Coordinates */}
        <div className="p-4 space-y-3.5 text-xs">
          {/* Headquarters Info */}
          <div className="bg-[#172235]/70 p-3 rounded-xl border border-[#34445A] flex items-center justify-between">
            <span className="text-[#A9B8CB] font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
              जिला मुख्यालय
            </span>
            <span className="font-semibold text-white">
              {selectedDistrict.headquarters}
            </span>
          </div>

          {/* Coordinates Grid */}
          <div className="bg-[#172235]/50 p-3 rounded-xl border border-[#34445A] space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#A9B8CB] flex items-center gap-1">
              <Compass className="w-3 h-3 text-[#F59E0B]" />
              भौगोलिक स्थिति (Geographic Coordinates)
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-[#101A29] p-2 rounded-lg border border-[#34445A]/70">
                <div className="text-[9px] text-[#A9B8CB]">अक्षांश (Latitude)</div>
                <div className="font-mono font-semibold text-white mt-0.5">{lat.toFixed(4)}° N</div>
              </div>
              <div className="bg-[#101A29] p-2 rounded-lg border border-[#34445A]/70">
                <div className="text-[9px] text-[#A9B8CB]">देशांतर (Longitude)</div>
                <div className="font-mono font-semibold text-white mt-0.5">{lng.toFixed(4)}° E</div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-1 flex flex-col gap-2">
            <button
              onClick={handlePracticeDistrict}
              className="w-full py-2.5 px-3 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg active:scale-98"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>मानचित्र पर खोजें अभ्यास करें (Practice)</span>
            </button>

            <button
              onClick={handleZoomCloser}
              className="w-full py-2 px-3 rounded-xl bg-[#172235] hover:bg-[#1E2E44] text-slate-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors border border-[#34445A]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>नजदीक से देखें (Zoom in)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer / Bottom Sheet */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-[#101A29]/95 backdrop-blur-2xl border-t border-[#34445A] rounded-t-3xl shadow-2xl p-4 flex flex-col text-[#F8FAFC] animate-in slide-in-from-bottom duration-200">
        <div className="w-full flex justify-center pb-2" onClick={handleClose}>
          <div className="w-12 h-1 bg-slate-600 rounded-full" />
        </div>

        <div className="flex items-center justify-between pb-3 border-b border-[#34445A]">
          <div>
            <h3 className="text-lg font-bold text-white">
              {selectedDistrict.nameHindi} ({selectedDistrict.name})
            </h3>
            <p className="text-[11px] text-[#A9B8CB]">
              {selectedDistrict.division} संभाग • मुख्यालय: {selectedDistrict.headquarters}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-full text-[#A9B8CB] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-3 flex items-center justify-between text-xs">
          <div className="flex gap-4">
            <div>
              <span className="text-[10px] text-[#A9B8CB] block">अक्षांश (Lat)</span>
              <span className="font-mono font-semibold text-white">{lat.toFixed(3)}° N</span>
            </div>
            <div>
              <span className="text-[10px] text-[#A9B8CB] block">देशांतर (Lng)</span>
              <span className="font-mono font-semibold text-white">{lng.toFixed(3)}° E</span>
            </div>
          </div>

          <button
            onClick={handlePracticeDistrict}
            className="py-2 px-3 rounded-xl bg-[#F59E0B] text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>अभ्यास करें</span>
          </button>
        </div>
      </div>
    </>
  );
}
