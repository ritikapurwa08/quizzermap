'use client';

import React, { useState } from 'react';
import {
  Compass,
  Grid2x2,
  MapPin,
  PaintBucket,
  RotateCcw,
  Route,
  Tag,
  Trash2,
  Waves,
} from 'lucide-react';
import { RAJASTHAN_41_DISTRICTS } from '@/data/districts41';
import { findNearestDistrictSlug, lookupRajasthanPlace } from '@/data/rajasthan-places';
import type { ActivePinShape, StudioToolMode } from '@/components/map/StudySvgMap';
import type {
  CircuitRoute,
  DistrictIconItem,
  DistrictIconSymbol,
  DistrictSlug,
  DistrictStyleRule,
  ExternalCallout,
  FillDirection,
  FillPatternType,
  RiverFlowPath,
} from '@/types/map-state';

interface CartographyStudioProps {
  selectedDistrictSlug: string | null;
  toolMode: StudioToolMode;
  autoAvoidCallouts: boolean;
  districtOverrides: Record<string, DistrictStyleRule>;
  extraPins: ActivePinShape[];
  extraCallouts: ExternalCallout[];
  extraRivers: RiverFlowPath[];
  extraCircuits: CircuitRoute[];
  extraIcons: DistrictIconItem[];
  draftRiverPoints: [number, number][];
  draftCircuitStops: CircuitRoute['stops'];
  onChangeToolMode: (mode: StudioToolMode) => void;
  onToggleAutoAvoid: () => void;
  onApplyDistrictRule: (rule: DistrictStyleRule) => void;
  onClearDistrictRule: (slug: DistrictSlug) => void;
  onAddPin: (pin: ActivePinShape, withCallout?: boolean) => void;
  onAddExternalCallout: (callout: ExternalCallout) => void;
  onRemoveExternalCallout: (id: string) => void;
  onFinishDraftRiver: (nameHindi: string, color: string) => void;
  onCancelDraftRiver: () => void;
  onRemoveRiver: (id: string) => void;
  onFinishDraftCircuit: (name: string, color: string, dashed: boolean) => void;
  onCancelDraftCircuit: () => void;
  onRemoveCircuit: (id: string) => void;
  onAddDistrictIcon: (item: DistrictIconItem) => void;
  onRemoveDistrictIcon: (id: string) => void;
  onResetAll: () => void;
}

const DIRECTIONS: Array<{ value: FillDirection; label: string }> = [
  { value: 'full', label: 'Full' },
  { value: 'north', label: 'North' },
  { value: 'south', label: 'South' },
  { value: 'west', label: 'West' },
  { value: 'east', label: 'East' },
  { value: 'nw', label: 'NW' },
  { value: 'ne', label: 'NE' },
  { value: 'sw', label: 'SW' },
  { value: 'se', label: 'SE' },
  { value: 'center', label: 'Center' },
];

const PATTERNS: Array<{ value: FillPatternType; label: string }> = [
  { value: 'solid', label: 'Solid' },
  { value: 'diagonal-hatch', label: 'Diagonal Hatch' },
  { value: 'cross-hatch', label: 'Cross Hatch' },
  { value: 'split-dual', label: 'Split Dual' },
];

const ICON_SYMBOLS: Array<{ value: DistrictIconSymbol; label: string }> = [
  { value: 'barchan', label: 'Barchan Dune' },
  { value: 'transverse', label: 'Transverse Dune' },
  { value: 'longitudinal', label: 'Longitudinal' },
  { value: 'star', label: 'Star Dune' },
  { value: 'peak', label: 'Mountain Peak' },
  { value: 'fort', label: 'Fort / Heritage' },
  { value: 'temple', label: 'Temple' },
  { value: 'lake', label: 'Lake / Water' },
  { value: 'dam', label: 'Dam / Project' },
  { value: 'mineral', label: 'Mineral' },
  { value: 'crop', label: 'Crop / Agri' },
];

const SWATCHES = ['#F59E0B', '#0EA5E9', '#10B981', '#EF4444', '#8B5CF6', '#EC4899'];

export default function CartographyStudio({
  selectedDistrictSlug,
  toolMode,
  autoAvoidCallouts,
  districtOverrides,
  extraCallouts,
  extraRivers,
  extraCircuits,
  extraIcons,
  draftRiverPoints,
  draftCircuitStops,
  onChangeToolMode,
  onToggleAutoAvoid,
  onApplyDistrictRule,
  onClearDistrictRule,
  onAddPin,
  onAddExternalCallout,
  onRemoveExternalCallout,
  onFinishDraftRiver,
  onCancelDraftRiver,
  onRemoveRiver,
  onFinishDraftCircuit,
  onCancelDraftCircuit,
  onRemoveCircuit,
  onAddDistrictIcon,
  onRemoveDistrictIcon,
  onResetAll,
}: CartographyStudioProps) {
  const [targetSlug, setTargetSlug] = useState<DistrictSlug>('ajmer');
  const effectiveSlug = (selectedDistrictSlug as DistrictSlug | null) ?? targetSlug;

  // 1. Partial & Directional Fill Controls
  const existingRule = districtOverrides[effectiveSlug];
  const [fillPercent, setFillPercent] = useState<number>(existingRule?.fillPercent ?? 50);
  const [direction, setDirection] = useState<FillDirection>(existingRule?.direction ?? 'nw');
  const [pattern, setPattern] = useState<FillPatternType>(existingRule?.pattern ?? 'diagonal-hatch');
  const [primaryColor, setPrimaryColor] = useState<string>(existingRule?.color ?? '#F59E0B');
  const [secondaryColor, setSecondaryColor] = useState<string>(
    existingRule?.secondaryColor ?? '#0EA5E9'
  );

  // 2. External Callout Controls
  const [calloutHi, setCalloutHi] = useState('');
  const [calloutEn, setCalloutEn] = useState('');
  const [calloutSide, setCalloutSide] = useState<ExternalCallout['side']>('auto');

  // 3. Geo-Pinning Controls
  const [placeQuery, setPlaceQuery] = useState('');
  const [pinWithCallout, setPinWithCallout] = useState(true);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);

  // 4. River Flow Controls
  const [riverNameHi, setRiverNameHi] = useState('लूनी नदी');
  const [riverColor, setRiverColor] = useState('#0284C7');

  // 5. Circuit Builder Controls
  const [circuitName, setCircuitName] = useState('Mewar Circuit');
  const [circuitColor, setCircuitColor] = useState('#DC2626');
  const [circuitDashed, setCircuitDashed] = useState(true);

  // 6. Multi-Icon District Placer
  const [iconSymbol, setIconSymbol] = useState<DistrictIconSymbol>('barchan');
  const [iconLabel, setIconLabel] = useState('Barchan');
  const [iconColor, setIconColor] = useState('#D97706');

  const handleApplyFill = () => {
    onApplyDistrictRule({
      slug: effectiveSlug,
      color: primaryColor,
      secondaryColor: pattern === 'solid' ? undefined : secondaryColor,
      fillPercent,
      direction,
      pattern,
      fillOpacity: 0.72,
    });
  };

  const handleAddCalloutToDistrict = () => {
    const dist = RAJASTHAN_41_DISTRICTS.find((d) => d.slug === effectiveSlug);
    if (!dist || !calloutHi.trim()) return;
    onAddExternalCallout({
      id: `ext-${Date.now()}`,
      anchor: dist.center,
      labelHi: calloutHi.trim(),
      labelEn: calloutEn.trim() || undefined,
      color: primaryColor,
      side: calloutSide,
      districtSlug: effectiveSlug,
    });
    setCalloutHi('');
    setCalloutEn('');
  };

  const handleGeoPinLookup = async () => {
    const q = placeQuery.trim();
    if (!q) return;
    setGeoMessage(null);

    const local = lookupRajasthanPlace(q);
    if (local) {
      onAddPin(
        {
          id: `pin-${Date.now()}`,
          type: 'pin',
          label: local.label,
          labelHindi: local.labelHindi,
          coordinates: local.coordinates,
          icon: local.category,
          color: '#DC2626',
          note: `Pinned in ${local.districtSlug} (${local.source})`,
        },
        pinWithCallout
      );
      setGeoMessage(`Pinned in ${local.districtSlug} (${local.coordinates[1].toFixed(2)}°N, ${local.coordinates[0].toFixed(2)}°E).`);
      setPlaceQuery('');
      return;
    }

    // Optional Nominatim lookup fallback when online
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
          const slug = findNearestDistrictSlug([lng, lat]);
          onAddPin(
            {
              id: `pin-${Date.now()}`,
              type: 'pin',
              label: q,
              labelHindi: q,
              coordinates: [lng, lat],
              icon: 'site',
              color: '#DC2626',
              note: `Geocoded in ${slug} (${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E)`,
            },
            pinWithCallout
          );
          setGeoMessage(`Geocoded in ${slug}.`);
          setPlaceQuery('');
          return;
        }
      }
      setGeoMessage('Not found in gazetteer. Try pasting "Lat, Long" or click on the map.');
    } catch {
      setGeoMessage('Offline or unavailable. Paste "Lat, Long" or use Click-to-Pin on the map.');
    } finally {
      setIsGeocoding(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3.5 space-y-4 bg-white text-slate-900">
      {/* Global Reset */}
      <div className="flex items-center justify-between border border-slate-300 bg-[#F8FAFC] px-3 py-2">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700">
          Precision Cartography Studio
        </span>
        <button
          type="button"
          onClick={onResetAll}
          className="flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
        >
          <RotateCcw className="w-3 h-3" />
          Reset Edits
        </button>
      </div>

      {/* 1. Partial & Directional District Fill */}
      <section className="border border-slate-300 p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <PaintBucket className="w-3.5 h-3.5 text-amber-600" />
          1. Partial & Directional District Fill (&lt;clipPath&gt;)
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-mono uppercase text-slate-500">
            Target District (or click map)
          </label>
          <select
            value={effectiveSlug}
            onChange={(e) => setTargetSlug(e.target.value as DistrictSlug)}
            className="w-full h-8 px-2 text-xs bg-white border border-slate-300 focus:border-slate-900 focus:outline-none"
          >
            {RAJASTHAN_41_DISTRICTS.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.nameHindi} ({d.name})
              </option>
            ))}
          </select>
        </div>

        {/* Fill Percentage Slider + Quick Steps */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono text-slate-600">Fill Coverage</span>
            <span className="font-mono font-bold text-slate-900">{fillPercent}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={10}
            value={fillPercent}
            onChange={(e) => setFillPercent(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
          <div className="grid grid-cols-5 gap-1">
            {[10, 25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setFillPercent(pct)}
                className={`h-6 text-[10px] font-mono border ${
                  fillPercent === pct
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Direction Selector */}
        <div className="space-y-1">
          <label className="text-[10px] font-mono uppercase text-slate-500">
            Fill Direction / Edge
          </label>
          <div className="grid grid-cols-5 gap-1">
            {DIRECTIONS.map((dir) => (
              <button
                key={dir.value}
                type="button"
                onClick={() => setDirection(dir.value)}
                className={`h-6 text-[10px] font-semibold border ${
                  direction === dir.value
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {dir.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pattern & Dual Colors */}
        <div className="grid grid-cols-2 gap-1.5">
          {PATTERNS.map((pat) => (
            <button
              key={pat.value}
              type="button"
              onClick={() => setPattern(pat.value)}
              className={`h-7 text-[10px] font-semibold border ${
                pattern === pat.value
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {pat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              title="Primary Color"
              className="w-7 h-7 border border-slate-300 p-0 bg-white cursor-pointer"
            />
            {pattern !== 'solid' && (
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                title="Secondary Hatch/Split Color"
                className="w-7 h-7 border border-slate-300 p-0 bg-white cursor-pointer"
              />
            )}
            <div className="flex gap-1 ml-1">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPrimaryColor(c)}
                  className="w-4 h-4 border border-slate-400"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-1.5 pt-1">
          <button
            type="button"
            onClick={handleApplyFill}
            className="flex-1 h-8 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
          >
            Apply to {effectiveSlug}
          </button>
          {existingRule && (
            <button
              type="button"
              onClick={() => onClearDistrictRule(effectiveSlug)}
              className="h-8 px-2.5 border border-slate-300 text-xs text-slate-700 hover:bg-slate-100"
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {/* 2. External Callout Labels (Leader Lines) */}
      <section className="border border-slate-300 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Tag className="w-3.5 h-3.5 text-sky-700" />
            2. External Callout Labels
          </div>
          <label className="flex items-center gap-1 text-[10px] font-mono text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={autoAvoidCallouts}
              onChange={onToggleAutoAvoid}
              className="accent-slate-900"
            />
            Auto-Avoid
          </label>
        </div>

        <input
          type="text"
          value={calloutHi}
          onChange={(e) => setCalloutHi(e.target.value)}
          placeholder="Hindi label (e.g. अरावली–मरुस्थल संधि)"
          className="w-full h-7 px-2 text-xs border border-slate-300 focus:border-slate-900 focus:outline-none"
        />
        <div className="flex gap-1.5">
          <input
            type="text"
            value={calloutEn}
            onChange={(e) => setCalloutEn(e.target.value)}
            placeholder="English sub-label (optional)"
            className="flex-1 h-7 px-2 text-xs border border-slate-300 focus:border-slate-900 focus:outline-none"
          />
          <select
            value={calloutSide}
            onChange={(e) => setCalloutSide(e.target.value as ExternalCallout['side'])}
            className="w-20 h-7 px-1 text-xs border border-slate-300 bg-white"
          >
            <option value="auto">Auto</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>
        <button
          type="button"
          onClick={handleAddCalloutToDistrict}
          className="w-full h-7 bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold"
        >
          Add External Callout to {effectiveSlug}
        </button>

        {extraCallouts.length > 0 && (
          <ul className="space-y-1 pt-1 border-t border-slate-200">
            {extraCallouts.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200 px-2 py-1"
              >
                <span className="truncate">{c.labelHi}</span>
                <button
                  type="button"
                  onClick={() => onRemoveExternalCallout(c.id)}
                  className="text-red-600 hover:text-red-800 ml-2"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Real-World Geo-Pinning */}
      <section className="border border-slate-300 p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Compass className="w-3.5 h-3.5 text-red-600" />
          3. Geo-Pin Location (Place or Lat/Long)
        </div>
        <input
          type="text"
          value={placeQuery}
          onChange={(e) => setPlaceQuery(e.target.value)}
          placeholder='e.g. "Haldeshwar Mahadev, Piplood, Balotra" or "25.62, 72.43"'
          className="w-full h-7 px-2 text-xs border border-slate-300 focus:border-slate-900 focus:outline-none"
        />
        <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={pinWithCallout}
            onChange={(e) => setPinWithCallout(e.target.checked)}
            className="accent-slate-900"
          />
          Attach external margin callout label
        </label>
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={isGeocoding}
            onClick={handleGeoPinLookup}
            className="flex-1 h-7 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
          >
            {isGeocoding ? 'Locating...' : 'Plot Pin'}
          </button>
          <button
            type="button"
            onClick={() => onChangeToolMode(toolMode === 'geo-pin' ? 'select' : 'geo-pin')}
            className={`px-2.5 h-7 text-xs font-semibold border flex items-center gap-1 ${
              toolMode === 'geo-pin'
                ? 'bg-amber-600 text-white border-amber-700'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            <MapPin className="w-3 h-3" />
            {toolMode === 'geo-pin' ? 'Stop' : 'Click Map'}
          </button>
        </div>
        {geoMessage && <p className="text-[11px] text-slate-600">{geoMessage}</p>}
      </section>

      {/* 4. River Flow Tool */}
      <section className="border border-slate-300 p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Waves className="w-3.5 h-3.5 text-sky-600" />
          4. River Flow Tool (Bezier + उद्गम + Arrows)
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={riverNameHi}
            onChange={(e) => setRiverNameHi(e.target.value)}
            placeholder="River name (e.g. चंबल)"
            className="flex-1 h-7 px-2 text-xs border border-slate-300"
          />
          <input
            type="color"
            value={riverColor}
            onChange={(e) => setRiverColor(e.target.value)}
            className="w-7 h-7 border border-slate-300 p-0 bg-white"
          />
        </div>
        {toolMode !== 'add-river' ? (
          <button
            type="button"
            onClick={() => onChangeToolMode('add-river')}
            className="w-full h-7 bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold"
          >
            Draw River on Map (Click Origin → Flow)
          </button>
        ) : (
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={draftRiverPoints.length < 2}
              onClick={() => onFinishDraftRiver(riverNameHi || 'नदी', riverColor)}
              className="flex-1 h-7 bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40"
            >
              Finish River ({draftRiverPoints.length} pts)
            </button>
            <button
              type="button"
              onClick={onCancelDraftRiver}
              className="px-2.5 h-7 border border-slate-300 text-xs text-slate-700"
            >
              Cancel
            </button>
          </div>
        )}
        {extraRivers.length > 0 && (
          <ul className="space-y-1 pt-1 border-t border-slate-200">
            {extraRivers.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200 px-2 py-1"
              >
                <span>उद्गम: {r.nameHindi}</span>
                <button
                  type="button"
                  onClick={() => onRemoveRiver(r.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 5. Circuit Builder Tool */}
      <section className="border border-slate-300 p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Route className="w-3.5 h-3.5 text-rose-600" />
          5. Circuit Builder (Numbered Stops 1 → 2 → 3)
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={circuitName}
            onChange={(e) => setCircuitName(e.target.value)}
            placeholder="Circuit name"
            className="flex-1 h-7 px-2 text-xs border border-slate-300"
          />
          <input
            type="color"
            value={circuitColor}
            onChange={(e) => setCircuitColor(e.target.value)}
            className="w-7 h-7 border border-slate-300 p-0 bg-white"
          />
        </div>
        <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={circuitDashed}
            onChange={(e) => setCircuitDashed(e.target.checked)}
            className="accent-slate-900"
          />
          Dashed route line
        </label>
        {toolMode !== 'add-circuit' ? (
          <button
            type="button"
            onClick={() => onChangeToolMode('add-circuit')}
            className="w-full h-7 bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold"
          >
            Build Circuit on Map (Click Stops)
          </button>
        ) : (
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={draftCircuitStops.length < 2}
              onClick={() =>
                onFinishDraftCircuit(circuitName || 'Circuit', circuitColor, circuitDashed)
              }
              className="flex-1 h-7 bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40"
            >
              Finish Circuit ({draftCircuitStops.length} stops)
            </button>
            <button
              type="button"
              onClick={onCancelDraftCircuit}
              className="px-2.5 h-7 border border-slate-300 text-xs text-slate-700"
            >
              Cancel
            </button>
          </div>
        )}
        {extraCircuits.length > 0 && (
          <ul className="space-y-1 pt-1 border-t border-slate-200">
            {extraCircuits.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200 px-2 py-1"
              >
                <span>
                  {c.name} ({c.stops.length} stops)
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveCircuit(c.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 6. Multi-Icon Support per District */}
      <section className="border border-slate-300 p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Grid2x2 className="w-3.5 h-3.5 text-emerald-700" />
          6. Multi-Icon District Symbols (Auto-Grid)
        </div>
        <div className="flex gap-1.5">
          <select
            value={iconSymbol}
            onChange={(e) => {
              const val = e.target.value as DistrictIconSymbol;
              setIconSymbol(val);
              setIconLabel(ICON_SYMBOLS.find((i) => i.value === val)?.label ?? val);
            }}
            className="flex-1 h-7 px-1.5 text-xs border border-slate-300 bg-white"
          >
            {ICON_SYMBOLS.map((sym) => (
              <option key={sym.value} value={sym.value}>
                {sym.label}
              </option>
            ))}
          </select>
          <input
            type="color"
            value={iconColor}
            onChange={(e) => setIconColor(e.target.value)}
            className="w-7 h-7 border border-slate-300 p-0 bg-white"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            onAddDistrictIcon({
              id: `icon-${Date.now()}`,
              districtSlug: effectiveSlug,
              symbol: iconSymbol,
              label: `${iconLabel} (${effectiveSlug})`,
              color: iconColor,
            })
          }
          className="w-full h-7 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
        >
          Place Icon in {effectiveSlug}
        </button>
        {extraIcons.length > 0 && (
          <ul className="space-y-1 pt-1 border-t border-slate-200">
            {extraIcons.map((ic) => (
              <li
                key={ic.id}
                className="flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200 px-2 py-1"
              >
                <span>{ic.label}</span>
                <button
                  type="button"
                  onClick={() => onRemoveDistrictIcon(ic.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
