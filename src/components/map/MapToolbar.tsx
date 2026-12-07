'use client';

import React from 'react';
import { Crosshair, Eye, EyeOff, Layers, Maximize2, Minus, Plus } from 'lucide-react';

interface MapToolbarProps {
  hasFocus: boolean;
  districtLabelsVisible: boolean;
  basemapVisible: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFocusState: () => void;
  onResetOverview: () => void;
  onToggleLabels: () => void;
  onToggleBasemap: () => void;
}

export default function MapToolbar({
  hasFocus,
  districtLabelsVisible,
  basemapVisible,
  onZoomIn,
  onZoomOut,
  onFocusState,
  onResetOverview,
  onToggleLabels,
  onToggleBasemap,
}: MapToolbarProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-col bg-[#0B121E]/95 border border-[#27364B] rounded-none shadow-lg divide-y divide-[#1E2B3D]">
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom In"
          className="p-2 text-slate-300 hover:text-amber-400 hover:bg-[#131F31] transition-colors rounded-none"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom Out"
          className="p-2 text-slate-300 hover:text-amber-400 hover:bg-[#131F31] transition-colors rounded-none"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col bg-[#0B121E]/95 border border-[#27364B] rounded-none shadow-lg divide-y divide-[#1E2B3D]">
        {hasFocus && (
          <button
            type="button"
            onClick={onFocusState}
            title="Focus Topic Area"
            className="p-2 text-amber-400 hover:bg-[#131F31] transition-colors rounded-none"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={onResetOverview}
          title="Fit Full Rajasthan (41 Districts)"
          className="p-2 text-slate-300 hover:text-amber-400 hover:bg-[#131F31] transition-colors rounded-none"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleLabels}
          title={districtLabelsVisible ? 'Hide District Names' : 'Show District Names'}
          className={`p-2 transition-colors rounded-none ${
            districtLabelsVisible
              ? 'text-amber-400 hover:bg-[#131F31]'
              : 'text-slate-500 hover:text-slate-200 hover:bg-[#131F31]'
          }`}
        >
          {districtLabelsVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onToggleBasemap}
          title={basemapVisible ? 'Hide Surrounding Tile Basemap (Vector Only)' : 'Show Dark Tile Basemap'}
          className={`p-2 transition-colors rounded-none ${
            basemapVisible
              ? 'text-sky-400 hover:bg-[#131F31]'
              : 'text-slate-500 hover:text-slate-200 hover:bg-[#131F31]'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
