'use client';

import React, { useRef, useState } from 'react';
import {
  Compass,
  Download,
  FileCode2,
  FileJson,
  Layout,
  MapPin,
  PaintBucket,
  Plus,
  Route,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Waves,
  X,
} from 'lucide-react';
import { RAJASTHAN_41_DISTRICTS } from '@/data/districts41';
import { findNearestDistrictSlug, lookupRajasthanPlace } from '@/data/rajasthan-places';
import type { StudioToolMode } from '@/components/map/StudySvgMap';
import type { UnifiedEditablePath, UnifiedEditablePin } from '@/lib/editor-merge';
import type { ExportOptions } from '@/lib/svg-export';
import { projectLngLat } from '@/lib/svg-projection';
import {
  DEVANAGARI_FONT_OPTIONS,
  type CustomPathOverride,
  type CustomPinOverride,
  type DistrictOverride,
  type FillDirection,
  type MapStateOverride,
  type TypographyConfig,
} from '@/types/editor-overrides';
import type { DistrictSlug } from '@/types/map-state';

export type StudioInspectorTab =
  | 'districts'
  | 'typography'
  | 'pins'
  | 'paths'
  | 'layout'
  | 'export';

interface CartographyStudioProps {
  override: MapStateOverride;
  selectedDistrictSlugs: DistrictSlug[];
  selectedPinId: string | null;
  selectedPathId: string | null;
  editablePins: UnifiedEditablePin[];
  editablePaths: UnifiedEditablePath[];
  toolMode: StudioToolMode;
  newPathType: CustomPathOverride['type'];
  draftPathPoints: Array<{ x: number; y: number }>;
  exportOptions: Required<ExportOptions>;
  isExporting: boolean;
  onSelectDistricts: (slugs: DistrictSlug[]) => void;
  onSelectPin: (pinId: string | null) => void;
  onSelectPath: (pathId: string | null) => void;
  onChangeToolMode: (mode: StudioToolMode) => void;
  onChangeNewPathType: (t: CustomPathOverride['type']) => void;
  onFinishDraftPath: () => void;
  onCancelDraftPath: () => void;
  onUndoDraftPoint: () => void;
  onUpdateDistricts: (slugs: DistrictSlug[], patch: Partial<DistrictOverride>) => void;
  onClearDistricts: (slugs: DistrictSlug[]) => void;
  onUpdatePalette: (palette: string[]) => void;
  onUpdateTypography: (patch: Partial<TypographyConfig>) => void;
  onAddCustomPin: (pin: CustomPinOverride) => void;
  onUpdatePin: (item: UnifiedEditablePin, patch: Partial<CustomPinOverride>) => void;
  onDeletePin: (item: UnifiedEditablePin) => void;
  onAutoSpaceLabels: () => void;
  onUpdatePath: (item: UnifiedEditablePath, patch: Partial<CustomPathOverride>) => void;
  onDeletePathLastPoint: (item: UnifiedEditablePath) => void;
  onDeletePath: (item: UnifiedEditablePath) => void;
  onUpdateCanvasPadding: (patch: Partial<MapStateOverride['canvasPadding']>) => void;
  onUpdateLegendPosition: (pos: MapStateOverride['legendPosition']) => void;
  onChangeExportOptions: (patch: Partial<Required<ExportOptions>>) => void;
  onExportPng: () => void;
  onExportSvg: () => void;
  onImportOverrideJson: (data: Partial<MapStateOverride>) => void;
}

const DIRECTION_GRID: Array<{ value: FillDirection; label: string }> = [
  { value: 'nw', label: 'NW' },
  { value: 'north', label: 'N' },
  { value: 'ne', label: 'NE' },
  { value: 'west', label: 'W' },
  { value: 'full', label: 'Full' },
  { value: 'east', label: 'E' },
  { value: 'sw', label: 'SW' },
  { value: 'south', label: 'S' },
  { value: 'se', label: 'SE' },
];

const PATH_TYPES: Array<{ value: CustomPathOverride['type']; label: string }> = [
  { value: 'river', label: 'नदी (River)' },
  { value: 'circuit', label: 'सर्किट (Circuit)' },
  { value: 'fault', label: 'भ्रंश (Fault)' },
  { value: 'isobar', label: 'समदाब (Isobar)' },
  { value: 'arrow', label: 'दिशा (Arrow)' },
];

const TABS: Array<{ id: StudioInspectorTab; hi: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'districts', hi: 'जिले', icon: PaintBucket },
  { id: 'typography', hi: 'कैलीग्राफी', icon: Type },
  { id: 'pins', hi: 'लोकेशन', icon: MapPin },
  { id: 'paths', hi: 'नदियाँ/पथ', icon: Waves },
  { id: 'layout', hi: 'लेआउट', icon: Layout },
  { id: 'export', hi: 'एक्सपोर्ट', icon: Download },
];

export default function CartographyStudio({
  override,
  selectedDistrictSlugs,
  selectedPinId,
  selectedPathId,
  editablePins,
  editablePaths,
  toolMode,
  newPathType,
  draftPathPoints,
  exportOptions,
  isExporting,
  onSelectDistricts,
  onSelectPin,
  onSelectPath,
  onChangeToolMode,
  onChangeNewPathType,
  onFinishDraftPath,
  onCancelDraftPath,
  onUndoDraftPoint,
  onUpdateDistricts,
  onClearDistricts,
  onUpdatePalette,
  onUpdateTypography,
  onAddCustomPin,
  onUpdatePin,
  onDeletePin,
  onAutoSpaceLabels,
  onUpdatePath,
  onDeletePathLastPoint,
  onDeletePath,
  onUpdateCanvasPadding,
  onUpdateLegendPosition,
  onChangeExportOptions,
  onExportPng,
  onExportSvg,
  onImportOverrideJson,
}: CartographyStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioInspectorTab>('districts');
  const [fallbackSlug, setFallbackSlug] = useState<DistrictSlug>('jaipur');

  // District brush defaults when nothing selected
  const activeSlugs: DistrictSlug[] =
    selectedDistrictSlugs.length > 0 ? selectedDistrictSlugs : [fallbackSlug];
  const primaryOv = override.districts[activeSlugs[0]];

  const [brushColor, setBrushColor] = useState<string>(primaryOv?.fill ?? override.palette[0] ?? '#F59E0B');
  const [brushHatchColor, setBrushHatchColor] = useState<string>(primaryOv?.hatchColor ?? '#0EA5E9');
  const [brushPercent, setBrushPercent] = useState<number>(primaryOv?.fillPercent ?? 100);
  const [brushDir, setBrushDir] = useState<FillDirection>(primaryOv?.fillDirection ?? 'full');
  const [brushHatch, setBrushHatch] = useState<boolean>(primaryOv?.hatch ?? false);

  // Pin search
  const [placeQuery, setPlaceQuery] = useState('');
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const selectedPin = editablePins.find((p) => p.id === selectedPinId) ?? null;
  const selectedPath = editablePaths.find((p) => p.id === selectedPathId) ?? null;

  const { typography, canvasPadding, legendPosition, palette } = override;

  const currentFill = primaryOv?.fill ?? brushColor;
  const currentPercent = primaryOv?.fillPercent ?? brushPercent;
  const currentDir = primaryOv?.fillDirection ?? brushDir;
  const currentHatch = primaryOv?.hatch ?? brushHatch;
  const currentHatchColor = primaryOv?.hatchColor ?? brushHatchColor;
  const currentHidden = primaryOv?.hidden ?? false;

  const applyDistrictPatch = (patch: Partial<DistrictOverride>) => {
    onUpdateDistricts(activeSlugs, patch);
  };

  const handleAddSwatch = (hex: string) => {
    const clean = hex.toUpperCase();
    if (!palette.map((c) => c.toUpperCase()).includes(clean)) {
      onUpdatePalette([...palette, clean]);
    }
  };

  const handleGeoPinLookup = async () => {
    const q = placeQuery.trim();
    if (!q) return;
    setGeoStatus(null);

    const local = lookupRajasthanPlace(q);
    if (local) {
      const svgPt = projectLngLat(local.coordinates);
      onAddCustomPin({
        id: `pin-${Date.now()}`,
        title: local.labelHindi || local.label,
        subtitle: local.labelHindi && local.label !== local.labelHindi ? local.label : undefined,
        x: Number(svgPt.x.toFixed(1)),
        y: Number(svgPt.y.toFixed(1)),
        color: '#DC2626',
        dotRadius: 4.5,
        side: svgPt.x < 740 ? 'left' : 'right',
        lineStyle: 'elbow',
      });
      setGeoStatus(`Pinned in ${local.districtSlug}.`);
      setPlaceQuery('');
      return;
    }

    setIsGeocoding(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          `${q}, Rajasthan, India`
        )}`
      );
      if (res.ok) {
        const data = (await res.json()) as Array<{ lat: string; lon: string }>;
        if (data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          const svgPt = projectLngLat([lng, lat]);
          const slug = findNearestDistrictSlug([lng, lat]);
          onAddCustomPin({
            id: `pin-${Date.now()}`,
            title: q,
            subtitle: slug,
            x: Number(svgPt.x.toFixed(1)),
            y: Number(svgPt.y.toFixed(1)),
            color: '#DC2626',
            dotRadius: 4.5,
            side: svgPt.x < 740 ? 'left' : 'right',
            lineStyle: 'elbow',
          });
          setGeoStatus(`Geocoded (${slug}).`);
          setPlaceQuery('');
          return;
        }
      }
      setGeoStatus('Not found. Enter "Lat, Long" or use Click Map.');
    } catch {
      setGeoStatus('Offline. Enter "Lat, Long" or click on the map.');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(override, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${override.stateId}-override.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<MapStateOverride>;
      onImportOverrideJson(parsed);
    } catch {
      // Ignore malformed JSON
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white text-slate-900">
      {/* 6 Compact Tab Switcher */}
      <div className="grid grid-cols-3 border-b border-slate-300 shrink-0 bg-slate-50">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`py-2 px-1 flex flex-col items-center justify-center gap-0.5 border-r border-b border-slate-200 text-[10px] font-bold transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.hi}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {/* TAB 1: DISTRICTS */}
        {activeTab === 'districts' && (
          <div className="space-y-3">
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-500">
                  Selected ({selectedDistrictSlugs.length || 0}) — Shift+Click multi-select
                </span>
                {selectedDistrictSlugs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectDistricts([])}
                    className="text-[10px] text-slate-500 hover:text-slate-900 underline"
                  >
                    Deselect
                  </button>
                )}
              </div>

              {selectedDistrictSlugs.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {selectedDistrictSlugs.map((slug) => (
                    <span
                      key={slug}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-900 text-white text-[10px] font-semibold"
                    >
                      {slug}
                      <button
                        type="button"
                        onClick={() =>
                          onSelectDistricts(selectedDistrictSlugs.filter((s) => s !== slug))
                        }
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <select
                  value={fallbackSlug}
                  onChange={(e) => setFallbackSlug(e.target.value as DistrictSlug)}
                  className="w-full h-7 px-2 text-xs bg-white border border-slate-300"
                >
                  {RAJASTHAN_41_DISTRICTS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.nameHindi} ({d.name})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Locked Swatch Palette */}
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-500">
                  Color Swatches
                </span>
                <button
                  type="button"
                  onClick={() => handleAddSwatch(currentFill)}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 border border-slate-300 text-[10px] font-semibold hover:bg-slate-100"
                >
                  <Plus className="w-2.5 h-2.5" /> Save Swatch
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                <input
                  type="color"
                  value={currentFill}
                  onChange={(e) => {
                    setBrushColor(e.target.value);
                    applyDistrictPatch({ fill: e.target.value, hidden: false });
                  }}
                  className="w-7 h-7 border border-slate-400 p-0 bg-white cursor-pointer"
                />
                {palette.map((c) => (
                  <div key={c} className="relative group">
                    <button
                      type="button"
                      onClick={() => {
                        setBrushColor(c);
                        applyDistrictPatch({ fill: c, hidden: false });
                      }}
                      className={`w-6 h-6 border ${
                        currentFill.toUpperCase() === c.toUpperCase()
                          ? 'border-slate-950 ring-1 ring-slate-950'
                          : 'border-slate-400'
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Fill Percentage (10-100, step 5) */}
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-500">
                  Fill Percentage
                </span>
                <span className="font-mono font-bold text-slate-900">{currentPercent}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={currentPercent}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setBrushPercent(val);
                  applyDistrictPatch({
                    fill: currentFill,
                    fillPercent: val,
                    fillDirection: currentDir,
                    hidden: false,
                  });
                }}
                className="w-full accent-slate-900"
              />
              <div className="grid grid-cols-4 gap-1">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setBrushPercent(pct);
                      applyDistrictPatch({
                        fill: currentFill,
                        fillPercent: pct,
                        fillDirection: currentDir,
                        hidden: false,
                      });
                    }}
                    className={`h-6 text-[10px] font-mono border ${
                      currentPercent === pct
                        ? 'bg-slate-900 text-white border-slate-900 font-bold'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* 9-Direction Grid */}
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-500">
                  9-Direction ClipPath Edge
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBrushDir('center');
                    applyDistrictPatch({
                      fill: currentFill,
                      fillPercent: currentPercent,
                      fillDirection: 'center',
                      hidden: false,
                    });
                  }}
                  className={`px-2 py-0.5 text-[10px] border ${
                    currentDir === 'center'
                      ? 'bg-amber-600 text-white border-amber-700 font-bold'
                      : 'border-slate-300 text-slate-600'
                  }`}
                >
                  Center
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {DIRECTION_GRID.map((dir) => (
                  <button
                    key={dir.value}
                    type="button"
                    onClick={() => {
                      setBrushDir(dir.value);
                      applyDistrictPatch({
                        fill: currentFill,
                        fillPercent: currentPercent,
                        fillDirection: dir.value,
                        hidden: false,
                      });
                    }}
                    className={`h-7 text-[11px] font-mono font-semibold border ${
                      currentDir === dir.value
                        ? 'bg-amber-600 text-white border-amber-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Hatch & Visibility */}
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentHatch}
                    onChange={(e) => {
                      setBrushHatch(e.target.checked);
                      applyDistrictPatch({
                        fill: currentFill,
                        hatch: e.target.checked,
                        hatchColor: currentHatchColor,
                        hidden: false,
                      });
                    }}
                    className="accent-slate-900"
                  />
                  Diagonal Hatch (Dual Region)
                </label>
                {currentHatch && (
                  <input
                    type="color"
                    value={currentHatchColor}
                    onChange={(e) => {
                      setBrushHatchColor(e.target.value);
                      applyDistrictPatch({ hatch: true, hatchColor: e.target.value });
                    }}
                    className="w-6 h-6 border border-slate-300 p-0 cursor-pointer"
                  />
                )}
              </div>

              <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentHidden}
                  onChange={(e) => applyDistrictPatch({ hidden: e.target.checked })}
                  className="accent-slate-900"
                />
                Clear Base Highlight (Hide Fill)
              </label>

              <div className="flex gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    applyDistrictPatch({
                      fill: currentFill,
                      fillPercent: currentPercent,
                      fillDirection: currentDir,
                      hatch: currentHatch,
                      hatchColor: currentHatchColor,
                      hidden: false,
                    })
                  }
                  className="flex-1 h-7 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                >
                  Apply to {activeSlugs.length > 1 ? `${activeSlugs.length} Districts` : activeSlugs[0]}
                </button>
                <button
                  type="button"
                  onClick={() => onClearDistricts(activeSlugs)}
                  className="px-2.5 h-7 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TYPOGRAPHY */}
        {activeTab === 'typography' && (
          <div className="space-y-3">
            <div className="border border-slate-300 p-2.5 space-y-1.5">
              <label className="text-[10px] font-mono uppercase font-bold text-slate-500">
                Font Family (Hindi / Devanagari)
              </label>
              <select
                value={typography.fontFamily}
                onChange={(e) => onUpdateTypography({ fontFamily: e.target.value })}
                className="w-full h-8 px-2 text-xs bg-white border border-slate-300"
              >
                {DEVANAGARI_FONT_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="border border-slate-300 p-2.5 space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>District Name Size</span>
                  <span className="font-mono font-bold">{typography.districtFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={18}
                  step={0.5}
                  value={typography.districtFontSize}
                  onChange={(e) => onUpdateTypography({ districtFontSize: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] block">District Font Weight</span>
                <div className="grid grid-cols-4 gap-1">
                  {[400, 500, 600, 700].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onUpdateTypography({ districtFontWeight: w })}
                      className={`h-6 text-[10px] font-mono border ${
                        typography.districtFontWeight === w
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>White Text-Halo Width</span>
                  <span className="font-mono font-bold">{typography.districtHaloWidth}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.2}
                  value={typography.districtHaloWidth}
                  onChange={(e) => onUpdateTypography({ districtHaloWidth: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTypography({ showDistrictNames: !typography.showDistrictNames })
                  }
                  className={`h-7 text-[11px] font-semibold border ${
                    typography.showDistrictNames
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {typography.showDistrictNames ? 'Names: ON' : 'Names: OFF'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTypography({
                      showDistrictBorders: !(typography.showDistrictBorders ?? true),
                    })
                  }
                  className={`h-7 text-[11px] font-semibold border ${
                    (typography.showDistrictBorders ?? true)
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {(typography.showDistrictBorders ?? true) ? 'Borders: ON' : 'Borders: OFF'}
                </button>
              </div>
            </div>

            <div className="border border-slate-300 p-2.5 space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>Callout Title Size</span>
                  <span className="font-mono font-bold">{typography.calloutTitleSize}px</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={20}
                  step={0.5}
                  value={typography.calloutTitleSize}
                  onChange={(e) => onUpdateTypography({ calloutTitleSize: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>Callout Subtitle Size</span>
                  <span className="font-mono font-bold">{typography.calloutSubtitleSize}px</span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={16}
                  step={0.5}
                  value={typography.calloutSubtitleSize}
                  onChange={(e) =>
                    onUpdateTypography({ calloutSubtitleSize: Number(e.target.value) })
                  }
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>Callout Max Width</span>
                  <span className="font-mono font-bold">{typography.calloutMaxWidth}px</span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={320}
                  step={10}
                  value={typography.calloutMaxWidth}
                  onChange={(e) => onUpdateTypography({ calloutMaxWidth: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>Legend Font Size</span>
                  <span className="font-mono font-bold">{typography.legendFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={15}
                  step={0.5}
                  value={typography.legendFontSize}
                  onChange={(e) => onUpdateTypography({ legendFontSize: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>Map Header Title Size</span>
                  <span className="font-mono font-bold">{typography.titleFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={26}
                  step={0.5}
                  value={typography.titleFontSize}
                  onChange={(e) => onUpdateTypography({ titleFontSize: Number(e.target.value) })}
                  className="w-full accent-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PINS & CALLOUTS */}
        {activeTab === 'pins' && (
          <div className="space-y-3">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onChangeToolMode(toolMode === 'pin' ? 'select' : 'pin')}
                className={`flex-1 h-8 px-2 text-xs font-bold border flex items-center justify-center gap-1.5 ${
                  toolMode === 'pin'
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                {toolMode === 'pin' ? 'Stop Adding Pins' : 'Click Map to Add Pin'}
              </button>
              <button
                type="button"
                onClick={onAutoSpaceLabels}
                title="Clear manual label drag positions and auto-space vertically"
                className="h-8 px-2.5 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                Auto-Space
              </button>
            </div>

            {/* Gazetteer Quick Search */}
            <div className="border border-slate-300 p-2.5 space-y-1.5">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase font-bold text-slate-500">
                <Compass className="w-3 h-3 text-red-600" />
                Gazetteer / Lat-Long Pin Lookup
              </div>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={placeQuery}
                  onChange={(e) => setPlaceQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGeoPinLookup();
                  }}
                  placeholder='e.g. "गुरुशिखर" or "25.62, 72.43"'
                  className="flex-1 h-7 px-2 text-xs border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isGeocoding}
                  onClick={handleGeoPinLookup}
                  className="h-7 px-2.5 bg-slate-900 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isGeocoding ? '...' : 'Plot'}
                </button>
              </div>
              {geoStatus && <p className="text-[11px] text-slate-600">{geoStatus}</p>}
            </div>

            {/* Selected Pin Editor */}
            {selectedPin && (
              <div className="border border-slate-900 bg-slate-50 p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-900">
                    Edit Pin / Callout
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePin(selectedPin)}
                    className="text-red-600 hover:text-red-800 flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>

                <input
                  type="text"
                  value={selectedPin.data.title}
                  onChange={(e) => onUpdatePin(selectedPin, { title: e.target.value })}
                  placeholder="Title (Hindi/English)"
                  className="w-full h-7 px-2 text-xs bg-white border border-slate-300"
                />
                <input
                  type="text"
                  value={selectedPin.data.subtitle ?? ''}
                  onChange={(e) =>
                    onUpdatePin(selectedPin, { subtitle: e.target.value || undefined })
                  }
                  placeholder="Subtitle (optional)"
                  className="w-full h-7 px-2 text-xs bg-white border border-slate-300"
                />

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedPin.data.color}
                    onChange={(e) => onUpdatePin(selectedPin, { color: e.target.value })}
                    className="w-7 h-7 border border-slate-300 p-0 bg-white cursor-pointer"
                  />
                  <div className="flex-1 space-y-0.5">
                    <div className="flex justify-between text-[10px]">
                      <span>Dot Radius</span>
                      <span className="font-mono">{selectedPin.data.dotRadius ?? 4.2}px</span>
                    </div>
                    <input
                      type="range"
                      min={2.5}
                      max={9}
                      step={0.5}
                      value={selectedPin.data.dotRadius ?? 4.2}
                      onChange={(e) =>
                        onUpdatePin(selectedPin, { dotRadius: Number(e.target.value) })
                      }
                      className="w-full accent-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="flex border border-slate-300">
                    {(['left', 'right'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          onUpdatePin(selectedPin, {
                            side: s,
                            labelX: undefined,
                            labelY: undefined,
                          })
                        }
                        className={`flex-1 h-6 text-[10px] font-bold uppercase ${
                          selectedPin.data.side === s
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="flex border border-slate-300">
                    {(['elbow', 'straight'] as const).map((ls) => (
                      <button
                        key={ls}
                        type="button"
                        onClick={() => onUpdatePin(selectedPin, { lineStyle: ls })}
                        className={`flex-1 h-6 text-[10px] font-bold uppercase ${
                          (selectedPin.data.lineStyle ?? 'elbow') === ls
                            ? 'bg-amber-600 text-white'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        {ls}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Active Pins List */}
            <div className="border border-slate-300 p-2 space-y-1">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                Active Pins & Callouts ({editablePins.length})
              </div>
              {editablePins.length === 0 ? (
                <p className="text-[11px] text-slate-400 py-2">No pins on this map yet.</p>
              ) : (
                <ul className="space-y-1 max-h-56 overflow-y-auto">
                  {editablePins.map((p) => (
                    <li
                      key={p.id}
                      onClick={() => onSelectPin(p.id)}
                      className={`flex items-center justify-between px-2 py-1 border cursor-pointer text-[11px] ${
                        p.id === selectedPinId
                          ? 'border-slate-900 bg-amber-50 font-bold'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span
                          className="w-2.5 h-2.5 shrink-0 inline-block"
                          style={{ backgroundColor: p.data.color }}
                        />
                        <span className="truncate">{p.data.title}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onDeletePin(p);
                        }}
                        className="text-red-500 hover:text-red-700 ml-1 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: RIVERS & PATHS */}
        {activeTab === 'paths' && (
          <div className="space-y-3">
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase font-bold text-slate-500">
                <Route className="w-3 h-3 text-sky-600" />
                Draw New Path
              </div>
              <select
                value={newPathType}
                onChange={(e) =>
                  onChangeNewPathType(e.target.value as CustomPathOverride['type'])
                }
                className="w-full h-7 px-2 text-xs bg-white border border-slate-300"
              >
                {PATH_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>

              {toolMode !== 'draw-path' ? (
                <button
                  type="button"
                  onClick={() => onChangeToolMode('draw-path')}
                  className="w-full h-8 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold"
                >
                  Draw New Path (Click Map Waypoints)
                </button>
              ) : (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-1">
                    {draftPathPoints.length} waypoints placed. Double-click map or press Enter.
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={draftPathPoints.length < 2}
                      onClick={onFinishDraftPath}
                      className="flex-1 h-7 bg-emerald-700 text-white text-xs font-bold disabled:opacity-40"
                    >
                      Finish
                    </button>
                    <button
                      type="button"
                      disabled={draftPathPoints.length === 0}
                      onClick={onUndoDraftPoint}
                      className="px-2 h-7 border border-slate-300 text-xs disabled:opacity-40"
                    >
                      Undo Pt
                    </button>
                    <button
                      type="button"
                      onClick={onCancelDraftPath}
                      className="px-2 h-7 border border-slate-300 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Selected Path Inspector */}
            {selectedPath && (
              <div className="border border-slate-900 bg-slate-50 p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-900">
                    Edit Path (Drag waypoints on map)
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePath(selectedPath)}
                    className="text-red-600 hover:text-red-800 flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <Trash2 className="w-3 h-3" /> Delete Path
                  </button>
                </div>

                <input
                  type="text"
                  value={selectedPath.data.name}
                  onChange={(e) => onUpdatePath(selectedPath, { name: e.target.value })}
                  className="w-full h-7 px-2 text-xs bg-white border border-slate-300"
                />

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedPath.data.color}
                    onChange={(e) => onUpdatePath(selectedPath, { color: e.target.value })}
                    className="w-7 h-7 border border-slate-300 p-0 bg-white cursor-pointer"
                  />
                  <select
                    value={selectedPath.data.type}
                    onChange={(e) =>
                      onUpdatePath(selectedPath, {
                        type: e.target.value as CustomPathOverride['type'],
                      })
                    }
                    className="flex-1 h-7 px-1.5 text-xs bg-white border border-slate-300"
                  >
                    {PATH_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span>Stroke Width</span>
                    <span className="font-mono font-bold">{selectedPath.data.strokeWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={0.5}
                    value={selectedPath.data.strokeWidth}
                    onChange={(e) =>
                      onUpdatePath(selectedPath, { strokeWidth: Number(e.target.value) })
                    }
                    className="w-full accent-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPath.data.smoothCurve ?? true}
                      onChange={(e) =>
                        onUpdatePath(selectedPath, { smoothCurve: e.target.checked })
                      }
                      className="accent-slate-900"
                    />
                    Smooth Bezier
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPath.data.dashed ?? false}
                      onChange={(e) => onUpdatePath(selectedPath, { dashed: e.target.checked })}
                      className="accent-slate-900"
                    />
                    Dashed Line
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPath.data.showOriginDot ?? false}
                      onChange={(e) =>
                        onUpdatePath(selectedPath, { showOriginDot: e.target.checked })
                      }
                      className="accent-slate-900"
                    />
                    Origin Dot (उद्गम)
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPath.data.showFlowArrows ?? false}
                      onChange={(e) =>
                        onUpdatePath(selectedPath, { showFlowArrows: e.target.checked })
                      }
                      className="accent-slate-900"
                    />
                    Flow Arrows
                  </label>
                </div>

                <button
                  type="button"
                  disabled={selectedPath.data.points.length <= 2}
                  onClick={() => onDeletePathLastPoint(selectedPath)}
                  className="w-full h-7 border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold disabled:opacity-40"
                >
                  Delete Last Waypoint ({selectedPath.data.points.length} pts)
                </button>
              </div>
            )}

            {/* Active Paths List */}
            <div className="border border-slate-300 p-2 space-y-1">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                Active Paths ({editablePaths.length})
              </div>
              {editablePaths.length === 0 ? (
                <p className="text-[11px] text-slate-400 py-2">No rivers or paths yet.</p>
              ) : (
                <ul className="space-y-1 max-h-56 overflow-y-auto">
                  {editablePaths.map((p) => (
                    <li
                      key={p.id}
                      onClick={() => onSelectPath(p.id)}
                      className={`flex items-center justify-between px-2 py-1 border cursor-pointer text-[11px] ${
                        p.id === selectedPathId
                          ? 'border-slate-900 bg-sky-50 font-bold'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span
                          className="w-2.5 h-2.5 shrink-0 inline-block"
                          style={{ backgroundColor: p.data.color }}
                        />
                        <span className="truncate">{p.data.name}</span>
                        <span className="text-[9px] font-mono text-slate-400">
                          ({p.data.type})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onDeletePath(p);
                        }}
                        className="text-red-500 hover:text-red-700 ml-1 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: LAYOUT */}
        {activeTab === 'layout' && (
          <div className="space-y-3">
            <div className="border border-slate-300 p-2.5 space-y-2.5">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                Outer White Margin Padding (px)
              </div>
              {(['left', 'right', 'top', 'bottom'] as const).map((edge) => (
                <div key={edge} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="capitalize">{edge} Margin</span>
                    <span className="font-mono font-bold">{canvasPadding[edge]}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    step={5}
                    value={canvasPadding[edge]}
                    onChange={(e) =>
                      onUpdateCanvasPadding({ [edge]: Number(e.target.value) })
                    }
                    className="w-full accent-slate-900"
                  />
                </div>
              ))}
            </div>

            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                Legend Position
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { value: 'bottom-left', label: 'Bottom Left' },
                    { value: 'bottom-right', label: 'Bottom Right' },
                    { value: 'top-left', label: 'Top Left' },
                    { value: 'top-right', label: 'Top Right' },
                    { value: 'hidden', label: 'Hidden' },
                  ] as const
                ).map((pos) => (
                  <button
                    key={pos.value}
                    type="button"
                    onClick={() => onUpdateLegendPosition(pos.value)}
                    className={`h-7 text-[11px] font-semibold border ${
                      legendPosition === pos.value
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: EXPORT */}
        {activeTab === 'export' && (
          <div className="space-y-3">
            <div className="border border-slate-300 p-2.5 space-y-2.5">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                MS Word Export Settings
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold block">PNG Scale / Resolution</span>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { scale: 2, label: '2x Std' },
                    { scale: 3, label: '3x (300 DPI)' },
                    { scale: 4, label: '4x Ultra' },
                  ].map((opt) => (
                    <button
                      key={opt.scale}
                      type="button"
                      onClick={() => onChangeExportOptions({ scale: opt.scale })}
                      className={`h-7 text-[10px] font-mono font-bold border ${
                        exportOptions.scale === opt.scale
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.whiteBackground}
                  onChange={(e) =>
                    onChangeExportOptions({ whiteBackground: e.target.checked })
                  }
                  className="accent-slate-900"
                />
                Pure White (#FFFFFF) Background
              </label>

              <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.autoTightCrop}
                  onChange={(e) =>
                    onChangeExportOptions({ autoTightCrop: e.target.checked })
                  }
                  className="accent-slate-900"
                />
                Auto-Tight-Crop (Zero Extra Whitespace)
              </label>

              <div className="space-y-1.5 pt-1">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={onExportPng}
                  className="w-full h-8 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isExporting ? 'Exporting PNG...' : 'Download PNG (MS Word)'}
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={onExportSvg}
                  className="w-full h-8 bg-white hover:bg-slate-100 text-slate-900 border border-slate-900 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  Download SVG (Vector)
                </button>
              </div>
            </div>

            {/* Backup Override JSON Export / Import */}
            <div className="border border-slate-300 p-2.5 space-y-2">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                Override JSON Backup
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="h-7 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center justify-center gap-1"
                >
                  <FileJson className="w-3 h-3" /> Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="h-7 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center justify-center gap-1"
                >
                  <Upload className="w-3 h-3" /> Import JSON
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJsonFile}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
