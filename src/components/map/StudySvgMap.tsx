'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import { resolveExternalCallouts } from '@/lib/callout-layout';
import {
  MAP_PIXEL_BOUNDS,
  SVG_VIEWBOX,
  buildDirectionalFillPath,
  buildSmoothRiverPath,
  geoJsonToSvgPathAndBBox,
  projectLngLat,
  unprojectXY,
  type GeoJsonGeometry,
  type SvgBBox,
} from '@/lib/svg-projection';
import type {
  CircuitRoute,
  DistrictIconItem,
  DistrictIconSymbol,
  DistrictSlug,
  DistrictStyleRule,
  ExternalCallout,
  FillDirection,
  MapShape,
  MapState,
  RiverFlowPath,
} from '@/types/map-state';

export type ActivePinShape = Extract<MapShape, { type: 'pin' }>;
export type StudioToolMode = 'select' | 'add-river' | 'add-circuit' | 'geo-pin';

interface ProjectedDistrict {
  slug: DistrictSlug;
  name: string;
  nameHindi: string;
  division: string;
  d: string;
  bbox: SvgBBox;
  labelPoint: { x: number; y: number };
}

let cachedDistrictsPromise: Promise<ProjectedDistrict[]> | null = null;

async function loadProjectedDistricts(): Promise<ProjectedDistrict[]> {
  if (!cachedDistrictsPromise) {
    cachedDistrictsPromise = fetch('/data/rajasthan/districts-41.min.geojson')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Rajasthan 41-district boundaries');
        return res.json();
      })
      .then((geojson) => {
        const features = geojson.features as Array<{
          properties: {
            slug: DistrictSlug;
            name: string;
            nameHindi: string;
            division: string;
            center?: [number, number];
          };
          geometry: GeoJsonGeometry;
        }>;

        return features.map((f) => {
          const { d, bbox } = geoJsonToSvgPathAndBBox(f.geometry);
          const centerPt = f.properties.center
            ? projectLngLat(f.properties.center)
            : { x: bbox.cx, y: bbox.cy };
          return {
            slug: f.properties.slug,
            name: f.properties.name,
            nameHindi: f.properties.nameHindi,
            division: f.properties.division,
            d,
            bbox,
            labelPoint: centerPt,
          };
        });
      });
  }
  return cachedDistrictsPromise;
}

interface StudySvgMapProps {
  activeState: MapState | null;
  selectedDistrictSlug: string | null;
  selectedPinId: string | null;
  toolMode: StudioToolMode;
  autoAvoidCallouts: boolean;
  districtOverrides: Record<string, DistrictStyleRule>;
  extraPins: ActivePinShape[];
  extraCallouts: ExternalCallout[];
  extraRivers: RiverFlowPath[];
  extraCircuits: CircuitRoute[];
  extraIcons: DistrictIconItem[];
  draftRiverPoints: [number, number][];
  svgRef: React.RefObject<SVGSVGElement | null>;
  onSelectDistrict: (slug: string | null) => void;
  onSelectPin: (pin: ActivePinShape | null) => void;
  onMoveCallout: (id: string, pos: { x: number; y: number }) => void;
  onMoveDistrictIcon: (id: string, offset: { dx: number; dy: number }) => void;
  onMapClickCoordinate: (coords: [number, number], districtSlug: DistrictSlug | null) => void;
}

function getOppositeDirection(dir: FillDirection): FillDirection {
  switch (dir) {
    case 'north':
      return 'south';
    case 'south':
      return 'north';
    case 'east':
      return 'west';
    case 'west':
      return 'east';
    case 'nw':
      return 'se';
    case 'se':
      return 'nw';
    case 'ne':
      return 'sw';
    case 'sw':
      return 'ne';
    default:
      return 'east';
  }
}

function renderDistrictSymbol(symbol: DistrictIconSymbol, color: string) {
  switch (symbol) {
    case 'barchan':
      return (
        <path
          d="M-6,4 Q0,-5 6,4 Q0,0 -6,4 Z"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.7}
        />
      );
    case 'transverse':
      return (
        <g stroke={color} strokeWidth={1.8} strokeLinecap="square">
          <line x1="-6" y1="-3" x2="6" y2="-3" />
          <line x1="-6" y1="2" x2="6" y2="2" />
        </g>
      );
    case 'longitudinal':
      return (
        <g stroke={color} strokeWidth={1.7} strokeLinecap="square">
          <line x1="-5" y1="5" x2="2" y2="-5" />
          <line x1="-1" y1="5" x2="6" y2="-5" />
        </g>
      );
    case 'star':
      return (
        <polygon
          points="0,-6 1.8,-1.8 6,0 1.8,1.8 0,6 -1.8,1.8 -6,0 -1.8,-1.8"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.6}
        />
      );
    case 'peak':
      return (
        <polygon
          points="0,-6 5.5,4 -5.5,4"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.8}
        />
      );
    case 'fort':
      return (
        <rect
          x="-4.5"
          y="-4.5"
          width="9"
          height="9"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.9}
        />
      );
    case 'temple':
      return (
        <polygon
          points="0,-6 5,0 3,5 -3,5 -5,0"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.8}
        />
      );
    case 'lake':
      return (
        <g>
          <circle cx="0" cy="0" r="5" fill={color} fillOpacity={0.35} stroke={color} strokeWidth={1.3} />
          <circle cx="0" cy="0" r="2" fill={color} />
        </g>
      );
    case 'dam':
      return (
        <path
          d="M-6,4 L-4,-4 L4,-4 L6,4 Z"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.8}
        />
      );
    case 'mineral':
      return (
        <polygon
          points="0,-5.5 5,-2.5 5,2.5 0,5.5 -5,2.5 -5,-2.5"
          fill={color}
          stroke="#0F172A"
          strokeWidth={0.8}
        />
      );
    case 'crop':
      return (
        <g stroke={color} strokeWidth={1.4} fill="none">
          <line x1="0" y1="6" x2="0" y2="-5" />
          <path d="M0,1 L-4,-2 M0,-2 L4,-5 M0,3 L4,0" />
        </g>
      );
    default:
      return <circle cx="0" cy="0" r="3.5" fill={color} stroke="#0F172A" strokeWidth={0.7} />;
  }
}

function isNearAnchor(a: [number, number], b: [number, number], thresholdDeg = 0.08): boolean {
  return Math.abs(a[0] - b[0]) < thresholdDeg && Math.abs(a[1] - b[1]) < thresholdDeg;
}

export default function StudySvgMap({
  activeState,
  selectedDistrictSlug,
  selectedPinId,
  toolMode,
  autoAvoidCallouts,
  districtOverrides,
  extraPins,
  extraCallouts,
  extraRivers,
  extraCircuits,
  extraIcons,
  draftRiverPoints,
  svgRef,
  onSelectDistrict,
  onSelectPin,
  onMoveCallout,
  onMoveDistrictIcon,
  onMapClickCoordinate,
}: StudySvgMapProps) {
  const [districts, setDistricts] = useState<ProjectedDistrict[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [labelOverride, setLabelOverride] = useState<{ stateId: string; visible: boolean } | null>(
    null
  );

  const activeStateId = activeState?.id ?? '';
  const showLabels =
    labelOverride?.stateId === activeStateId
      ? labelOverride.visible
      : (activeState?.showDistrictLabels ?? true);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panOriginRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const [dragTarget, setDragTarget] = useState<
    | { kind: 'callout'; id: string }
    | { kind: 'icon'; id: string; baseX: number; baseY: number }
    | null
  >(null);

  useEffect(() => {
    let active = true;
    loadProjectedDistricts()
      .then((list) => {
        if (active) setDistricts(list);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Failed to load SVG map');
      });
    return () => {
      active = false;
    };
  }, []);

  const styleBySlug = useMemo(() => {
    const map = new Map<DistrictSlug, DistrictStyleRule>();

    for (const group of activeState?.districtGroups ?? []) {
      for (const slug of group.districts) {
        if (!map.has(slug)) {
          map.set(slug, {
            slug,
            color: group.color,
            secondaryColor: group.secondaryColor,
            fillPercent: group.fillPercent ?? 100,
            direction: group.direction ?? 'full',
            pattern: group.pattern ?? 'solid',
            fillOpacity: group.fillOpacity ?? 0.72,
            strokeColor: group.strokeColor,
          });
        }
      }
    }

    for (const rule of activeState?.districtOverrides ?? []) {
      map.set(rule.slug, rule);
    }

    Object.entries(districtOverrides).forEach(([slug, rule]) => {
      map.set(slug as DistrictSlug, rule);
    });

    return map;
  }, [activeState?.districtGroups, activeState?.districtOverrides, districtOverrides]);

  const districtsBySlug = useMemo(() => {
    const m = new Map<DistrictSlug, ProjectedDistrict>();
    districts.forEach((d) => m.set(d.slug, d));
    return m;
  }, [districts]);

  const allPins = useMemo(() => {
    const statePins = (activeState?.shapes ?? []).filter(
      (s): s is ActivePinShape => s.type === 'pin'
    );
    return [...statePins, ...extraPins];
  }, [activeState?.shapes, extraPins]);

  const allRivers = useMemo(
    () => [...(activeState?.rivers ?? []), ...extraRivers],
    [activeState?.rivers, extraRivers]
  );

  const allCircuits = useMemo(
    () => [...(activeState?.circuits ?? []), ...extraCircuits],
    [activeState?.circuits, extraCircuits]
  );

  const allDistrictIcons = useMemo(
    () => [...(activeState?.districtIcons ?? []), ...extraIcons],
    [activeState?.districtIcons, extraIcons]
  );

  // GLOBAL RULE: Route 100% of pins, river origins, internal labels, circuit stops & line badges
  // into External Smart Elbow Callouts so ZERO inline boxes overlap district names inside the map.
  const allExternalCallouts = useMemo(() => {
    const list: ExternalCallout[] = [
      ...(activeState?.externalCallouts ?? []),
      ...extraCallouts,
    ];

    const hasNearby = (coords: [number, number]) =>
      list.some((existing) => isNearAnchor(existing.anchor, coords));

    // 1. Promote every internal Pin to an External Callout
    for (const pin of allPins) {
      if (hasNearby(pin.coordinates)) continue;
      list.push({
        id: `auto-pin-${pin.id}`,
        anchor: pin.coordinates,
        labelHi: pin.labelHindi || pin.label,
        labelEn: pin.labelHindi && pin.label !== pin.labelHindi ? pin.label : undefined,
        color: pin.color,
        side: 'auto',
      });
    }

    // 2. Promote every River Origin (where !hideOriginBadge) to an External Callout
    for (const river of allRivers) {
      if (river.hideOriginBadge || hasNearby(river.origin)) continue;
      list.push({
        id: `auto-river-${river.id}`,
        anchor: river.origin,
        labelHi: river.originLabel ?? `उद्गम: ${river.nameHindi}`,
        labelEn: river.name !== river.nameHindi ? river.name : undefined,
        color: river.color,
        side: 'auto',
      });
    }

    // 3. Promote every state.labels annotation to an External Callout
    for (const lbl of activeState?.labels ?? []) {
      if (hasNearby(lbl.coordinates)) continue;
      list.push({
        id: `auto-lbl-${lbl.id}`,
        anchor: lbl.coordinates,
        labelHi: lbl.text,
        labelEn: lbl.subtext,
        color: lbl.color ?? '#334155',
        side: 'auto',
      });
    }

    // 4. Promote labeled curves (Isobars, Isotherms, Isohyets) to External Callouts at outer endpoint
    for (const shape of activeState?.shapes ?? []) {
      if (shape.type === 'line' && shape.showLabelBadge && shape.label && shape.coordinates.length > 0) {
        const first = shape.coordinates[0];
        const last = shape.coordinates[shape.coordinates.length - 1];
        const anchor =
          shape.labelAt === 'end'
            ? last
            : shape.labelAt === 'start'
              ? first
              : first[0] <= 73.5
                ? first
                : last;
        if (hasNearby(anchor)) continue;
        list.push({
          id: `auto-line-${shape.id}`,
          anchor,
          labelHi: shape.label,
          color: shape.color,
          side: 'auto',
        });
      }
    }

    // 5. Promote Circuit Stops to External Callouts
    for (const circuit of allCircuits) {
      circuit.stops.forEach((stop, idx) => {
        if (hasNearby(stop.coordinates)) return;
        list.push({
          id: `auto-stop-${circuit.id}-${stop.id}`,
          anchor: stop.coordinates,
          labelHi: `${idx + 1}. ${stop.label}`,
          labelEn: circuit.name,
          color: circuit.color,
          side: 'auto',
        });
      });
    }

    return resolveExternalCallouts(list, autoAvoidCallouts, 748);
  }, [
    activeState?.externalCallouts,
    activeState?.labels,
    activeState?.shapes,
    extraCallouts,
    allPins,
    allRivers,
    allCircuits,
    autoAvoidCallouts,
  ]);

  const positionedIcons = useMemo(() => {
    const byDistrict = new Map<DistrictSlug, DistrictIconItem[]>();
    for (const ic of allDistrictIcons) {
      const list = byDistrict.get(ic.districtSlug) ?? [];
      list.push(ic);
      byDistrict.set(ic.districtSlug, list);
    }

    const out: Array<{
      item: DistrictIconItem;
      x: number;
      y: number;
      baseX: number;
      baseY: number;
    }> = [];

    byDistrict.forEach((items, slug) => {
      const dist = districtsBySlug.get(slug);
      if (!dist) return;
      const baseX = dist.labelPoint.x;
      const baseY = dist.labelPoint.y;
      const cols = items.length <= 2 ? items.length : 2;
      const spacing = 16;

      items.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const totalRows = Math.ceil(items.length / cols);
        const gridDx = (col - (cols - 1) / 2) * spacing;
        const gridDy = (row - (totalRows - 1) / 2) * spacing + 11;

        const dx = item.offset ? item.offset.dx : gridDx;
        const dy = item.offset ? item.offset.dy : gridDy;
        out.push({
          item,
          x: baseX + dx,
          y: baseY + dy,
          baseX,
          baseY,
        });
      });
    });

    return out;
  }, [allDistrictIcons, districtsBySlug]);

  const clientToSvgCoords = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      setIsPanning(true);
      panOriginRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
      return;
    }
    if (toolMode !== 'select' && e.button === 0) {
      const pt = clientToSvgCoords(e.clientX, e.clientY);
      if (!pt) return;
      const coords = unprojectXY(pt.x, pt.y);
      onMapClickCoordinate(coords, (hoveredSlug as DistrictSlug | null) ?? null);
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isPanning) {
      setPan({
        x: panOriginRef.current.panX + (e.clientX - panOriginRef.current.x),
        y: panOriginRef.current.panY + (e.clientY - panOriginRef.current.y),
      });
      return;
    }
    if (!dragTarget) return;
    const pt = clientToSvgCoords(e.clientX, e.clientY);
    if (!pt) return;

    if (dragTarget.kind === 'callout') {
      onMoveCallout(dragTarget.id, {
        x: Math.round(Math.min(Math.max(pt.x, 90), SVG_VIEWBOX.width - 90)),
        y: Math.round(Math.min(Math.max(pt.y, 45), SVG_VIEWBOX.height - 45)),
      });
    } else if (dragTarget.kind === 'icon') {
      onMoveDistrictIcon(dragTarget.id, {
        dx: Math.round(pt.x - dragTarget.baseX),
        dy: Math.round(pt.y - dragTarget.baseY),
      });
    }
  };

  const handleSvgPointerUp = () => {
    setIsPanning(false);
    setDragTarget(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setZoom((z) => Number(Math.min(2.8, Math.max(0.75, z + delta)).toFixed(2)));
  };

  const hoveredDistrictInfo = hoveredSlug ? DISTRICTS_BY_SLUG[hoveredSlug] : null;
  const hoveredDistrictNote =
    hoveredSlug && activeState?.districtNotes
      ? activeState.districtNotes[hoveredSlug as DistrictSlug]
      : undefined;

  const hasHighlights = styleBySlug.size > 0;
  const dimOthers = activeState?.dimOtherDistricts ?? hasHighlights;
  const legendItems = activeState?.legend ?? [];
  const hasRichLegend = legendItems.some((l) => Boolean(l.meta));

  // Position Legend cleanly below Rajasthan map + any sea-distance arrows + callouts so it NEVER clips
  const legendBoxWidth = hasRichLegend ? 720 : 680;
  const legendCols = hasRichLegend ? 1 : legendItems.length > 3 ? 2 : 1;
  const legendRows = Math.ceil(legendItems.length / legendCols);
  const legendRowHeight = hasRichLegend ? 28 : 19;
  const legendBoxHeight = legendRows * legendRowHeight + 30;
  const maxCalloutBottom = allExternalCallouts.reduce(
    (max, item) => Math.max(max, item.boxY + item.boxHeight),
    MAP_PIXEL_BOUNDS.bottom
  );
  const hasDistanceArrows = (activeState?.distanceArrows?.length ?? 0) > 0;
  const legendY = Math.max(
    MAP_PIXEL_BOUNDS.bottom + (hasDistanceArrows ? 92 : 28),
    maxCalloutBottom + 16
  );
  const legendX = (SVG_VIEWBOX.width - legendBoxWidth) / 2;
  const effectiveSvgHeight = Math.max(SVG_VIEWBOX.height, legendY + legendBoxHeight + 18);

  const draftRiverSvg = useMemo(() => {
    if (draftRiverPoints.length < 2) return null;
    return buildSmoothRiverPath(draftRiverPoints);
  }, [draftRiverPoints]);

  return (
    <div
      className="relative w-full h-full bg-white overflow-hidden select-none"
      onWheel={handleWheel}
    >
      {/* Interactive Top-Right Viewport Controls (never exported) */}
      <div className="absolute top-3 right-3 z-20 flex flex-col bg-white border border-slate-300">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.2).toFixed(2))))}
          title="Zoom In"
          className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-200"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.2).toFixed(2))))}
          title="Zoom Out"
          className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-200"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          title="Reset View"
          className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-200"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setLabelOverride({ stateId: activeStateId, visible: !showLabels })}
          title={showLabels ? 'Hide District Names' : 'Show District Names'}
          className={`px-2 py-1.5 text-[10px] font-mono font-bold ${
            showLabels ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          LBL
        </button>
      </div>

      {/* Mode Banner when Drawing/Pinning */}
      {toolMode !== 'select' && (
        <div className="absolute top-3 left-3 z-20 bg-amber-50 border border-amber-500 px-3 py-1.5 text-xs font-semibold text-amber-950">
          {toolMode === 'add-river' &&
            'River Flow Tool: Click map to set Origin (उद्गम) then river waypoints.'}
          {toolMode === 'add-circuit' &&
            'Circuit Builder: Click stops on the map to number 1 → 2 → 3...'}
          {toolMode === 'geo-pin' && 'Geo-Pin Mode: Click anywhere on the map to place a pin.'}
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-white z-30">
          <div className="border border-red-400 bg-red-50 px-4 py-3 text-xs text-red-800">
            {loadError}
          </div>
        </div>
      )}

      {/* Main Precision SVG Canvas */}
      <div
        className="w-full h-full flex items-center justify-center"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_VIEWBOX.width} ${effectiveSvgHeight}`}
          className="w-full h-full max-h-full max-w-full bg-white"
          style={{
            cursor:
              dragTarget || isPanning
                ? 'grabbing'
                : toolMode !== 'select'
                  ? 'crosshair'
                  : 'default',
          }}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerLeave={handleSvgPointerUp}
        >
          <defs>
            {districts.map((d) => (
              <clipPath key={`clip-${d.slug}`} id={`clip-district-${d.slug}`}>
                <path d={d.d} clipRule="evenodd" />
              </clipPath>
            ))}

            {Array.from(styleBySlug.entries()).map(([slug, rule]) => {
              if (rule.pattern !== 'diagonal-hatch' && rule.pattern !== 'cross-hatch') return null;
              const patId = `pat-${slug}`;
              const bg = rule.color;
              const stripe = rule.secondaryColor || '#FFFFFF';
              return (
                <pattern
                  key={patId}
                  id={patId}
                  width="9"
                  height="9"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect width="9" height="9" fill={bg} fillOpacity={rule.fillOpacity ?? 0.72} />
                  <line x1="0" y1="0" x2="0" y2="9" stroke={stripe} strokeWidth="3.2" />
                  {rule.pattern === 'cross-hatch' && (
                    <line x1="0" y1="0" x2="9" y2="0" stroke={stripe} strokeWidth="2.5" />
                  )}
                </pattern>
              );
            })}
          </defs>

          {/* Interactive Grid Boundary (Never Exported) */}
          <rect
            data-no-export="true"
            x={MAP_PIXEL_BOUNDS.left - 8}
            y={MAP_PIXEL_BOUNDS.top - 8}
            width={MAP_PIXEL_BOUNDS.width + 16}
            height={MAP_PIXEL_BOUNDS.height + 16}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth={1}
            strokeDasharray="4 4"
          />

          {/* 1. Diagram Title Header */}
          {activeState && (
            <g data-export-layer="true" transform={`translate(${MAP_PIXEL_BOUNDS.left}, 28)`}>
              <rect x={0} y={-15} width={4} height={30} fill="#D97706" />
              <text x={12} y={-1} fontSize="14.5" fontWeight="800" fill="#0F172A">
                {activeState.titleHindi}
              </text>
              <text x={12} y={13} fontSize="10" fontWeight="600" fill="#475569">
                {activeState.title}
                {activeState.subtitle ? ` — ${activeState.subtitle}` : ''}
              </text>
            </g>
          )}

          {/* 2. Base 41 Districts + Partial/Directional <clipPath> Fills */}
          <g data-export-layer="true" id="rajasthan-41-districts">
            {districts.map((d) => {
              const rule = styleBySlug.get(d.slug);
              const isSelected = selectedDistrictSlug === d.slug;
              const isHovered = hoveredSlug === d.slug;

              const baseFill = dimOthers ? '#F8FAFC' : '#FFFFFF';
              const borderStroke = rule?.strokeColor ?? (dimOthers ? '#CBD5E1' : '#64748B');

              let fillPaint = rule?.color ?? baseFill;
              if (rule && (rule.pattern === 'diagonal-hatch' || rule.pattern === 'cross-hatch')) {
                fillPaint = `url(#pat-${d.slug})`;
              }

              const fillPercent = rule?.fillPercent ?? 100;
              const direction = rule?.direction ?? 'full';
              const isSplitDual = rule?.pattern === 'split-dual' && Boolean(rule.secondaryColor);

              return (
                <g
                  key={d.slug}
                  onMouseEnter={() => setHoveredSlug(d.slug)}
                  onMouseLeave={() => setHoveredSlug((prev) => (prev === d.slug ? null : prev))}
                  onClick={(ev) => {
                    if (toolMode !== 'select') return;
                    ev.stopPropagation();
                    onSelectDistrict(selectedDistrictSlug === d.slug ? null : d.slug);
                  }}
                  style={{ cursor: toolMode === 'select' ? 'pointer' : 'crosshair' }}
                >
                  <path d={d.d} fillRule="evenodd" fill={baseFill} stroke="none" />

                  {rule && (
                    <g clipPath={`url(#clip-district-${d.slug})`}>
                      {isSplitDual && rule.secondaryColor && (
                        <path
                          d={buildDirectionalFillPath(
                            d.bbox,
                            100 - fillPercent > 5 ? 100 - fillPercent : 50,
                            getOppositeDirection(direction === 'full' ? 'nw' : direction)
                          )}
                          fill={rule.secondaryColor}
                          fillOpacity={rule.fillOpacity ?? 0.72}
                        />
                      )}
                      <path
                        d={buildDirectionalFillPath(
                          d.bbox,
                          isSplitDual && direction === 'full' ? 50 : fillPercent,
                          isSplitDual && direction === 'full' ? 'nw' : direction
                        )}
                        fill={fillPaint}
                        fillOpacity={
                          rule.pattern === 'diagonal-hatch' || rule.pattern === 'cross-hatch'
                            ? 1
                            : (rule.fillOpacity ?? 0.72)
                        }
                      />
                    </g>
                  )}

                  <path
                    d={d.d}
                    fillRule="evenodd"
                    fill={isHovered && toolMode === 'select' ? 'rgba(15,23,42,0.06)' : 'none'}
                    stroke={borderStroke}
                    strokeWidth={rule ? 1.1 : 0.85}
                    strokeLinejoin="round"
                  />

                  {isSelected && (
                    <path
                      data-no-export="true"
                      d={d.d}
                      fillRule="evenodd"
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth={2.4}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* 3. Custom State Polygons */}
          <g data-export-layer="true" id="state-polygons">
            {(activeState?.shapes ?? [])
              .filter((s): s is Extract<MapShape, { type: 'polygon' }> => s.type === 'polygon')
              .map((poly) => {
                const d = poly.coordinates
                  .map(
                    (ring) =>
                      ring
                        .map((pt, idx) => {
                          const p = projectLngLat(pt);
                          return `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`;
                        })
                        .join(' ') + ' Z'
                  )
                  .join(' ');
                return (
                  <path
                    key={poly.id}
                    d={d}
                    fill={poly.fillColor}
                    fillOpacity={poly.fillOpacity ?? 0.14}
                    stroke={poly.strokeColor ?? poly.fillColor}
                    strokeWidth={poly.strokeWidth ?? 2}
                    strokeDasharray={poly.dashed ? '6 4' : undefined}
                    pointerEvents="none"
                  />
                );
              })}
          </g>

          {/* 4. Custom State Lines (Zero inline text boxes) */}
          <g data-export-layer="true" id="state-lines">
            {(activeState?.shapes ?? [])
              .filter((s): s is Extract<MapShape, { type: 'line' }> => s.type === 'line')
              .map((line) => {
                const smoothRes = line.smooth ? buildSmoothRiverPath(line.coordinates) : null;
                const d = smoothRes
                  ? smoothRes.d
                  : line.coordinates
                      .map((pt, idx) => {
                        const p = projectLngLat(pt);
                        return `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`;
                      })
                      .join(' ');

                return (
                  <g key={line.id} pointerEvents="none">
                    {line.glow && (
                      <path
                        d={d}
                        fill="none"
                        stroke={line.color}
                        strokeOpacity={0.2}
                        strokeWidth={(line.width ?? 3) + 5}
                        strokeLinecap="round"
                      />
                    )}
                    <path
                      d={d}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={line.width ?? 2.6}
                      strokeDasharray={line.dashed ? line.dashed.join(' ') : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                );
              })}
          </g>

          {/* 5. River Flow & Monsoon Currents (Origin dot + Bezier + Arrows ONLY — zero inline boxes) */}
          <g data-export-layer="true" id="river-flows">
            {allRivers.map((river) => {
              const coords = [river.origin, ...river.waypoints];
              const { d, arrows } = buildSmoothRiverPath(coords);
              const originPt = projectLngLat(river.origin);

              return (
                <g key={river.id} pointerEvents="none">
                  <path
                    d={d}
                    fill="none"
                    stroke={river.color}
                    strokeWidth={river.width ?? 3}
                    strokeLinecap="round"
                  />
                  {arrows.map((a, idx) => (
                    <polygon
                      key={idx}
                      points="-5,-4 6,0 -5,4"
                      fill={river.color}
                      stroke="#FFFFFF"
                      strokeWidth={0.8}
                      transform={`translate(${a.x.toFixed(1)}, ${a.y.toFixed(1)}) rotate(${a.angleDeg.toFixed(1)})`}
                    />
                  ))}
                  <circle
                    cx={originPt.x}
                    cy={originPt.y}
                    r={5}
                    fill="#FFFFFF"
                    stroke={river.color}
                    strokeWidth={2}
                  />
                  <circle cx={originPt.x} cy={originPt.y} r={2.2} fill={river.color} />
                </g>
              );
            })}

            {draftRiverPoints.length > 0 && (
              <g data-no-export="true">
                {draftRiverSvg && (
                  <path
                    d={draftRiverSvg.d}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth={2.8}
                    strokeDasharray="4 3"
                  />
                )}
                {draftRiverPoints.map((pt, i) => {
                  const p = projectLngLat(pt);
                  return (
                    <circle
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r={i === 0 ? 5.5 : 3.5}
                      fill={i === 0 ? '#0284C7' : '#38BDF8'}
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </g>
            )}
          </g>

          {/* 6. Circuit Builder Routes (Lines + Numbered Badges ONLY — zero inline text boxes) */}
          <g data-export-layer="true" id="circuit-routes">
            {allCircuits.map((circuit) => {
              const pts = circuit.stops.map((s) => projectLngLat(s.coordinates));
              const pathD = pts
                .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                .join(' ');
              return (
                <g key={circuit.id} pointerEvents="none">
                  {pts.length >= 2 && (
                    <path
                      d={pathD}
                      fill="none"
                      stroke={circuit.color}
                      strokeWidth={2.4}
                      strokeDasharray={circuit.dashed !== false ? '6 4' : undefined}
                    />
                  )}
                  {circuit.stops.map((stop, idx) => {
                    const p = pts[idx];
                    return (
                      <g key={stop.id} transform={`translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`}>
                        <rect
                          x={-7}
                          y={-7}
                          width={14}
                          height={14}
                          fill={circuit.color}
                          stroke="#FFFFFF"
                          strokeWidth={1.3}
                        />
                        <text
                          x={0}
                          y={3.2}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>

          {/* 7. Subtle Leader Lines (Layered BEHIND District Names so names stay 100% legible) */}
          <g data-export-layer="true" id="external-leader-lines" pointerEvents="none">
            {allExternalCallouts.map((item) => {
              const strokeCol = item.callout.color || '#334155';
              const pathD = `M${item.anchorX.toFixed(1)},${item.anchorY.toFixed(1)} L${item.elbowX.toFixed(1)},${item.elbowY.toFixed(1)} L${item.lineEndX.toFixed(1)},${item.lineEndY.toFixed(1)}`;
              const arrowRot = item.side === 'left' ? 180 : 0;

              return (
                <g key={`line-${item.callout.id}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={strokeCol}
                    strokeOpacity={0.48}
                    strokeWidth={1.15}
                  />
                  <circle
                    cx={item.anchorX}
                    cy={item.anchorY}
                    r={3.2}
                    fill={strokeCol}
                    stroke="#FFFFFF"
                    strokeWidth={1.1}
                  />
                  <polygon
                    points="-5,-2.5 0,0 -5,2.5"
                    fill={strokeCol}
                    fillOpacity={0.78}
                    transform={`translate(${item.lineEndX.toFixed(1)}, ${item.lineEndY.toFixed(1)}) rotate(${arrowRot})`}
                  />
                </g>
              );
            })}
          </g>

          {/* 8. District Labels (On Top of Subtle Leader Lines) */}
          {showLabels && (
            <g data-export-layer="true" id="district-labels" pointerEvents="none">
              {districts.map((d) => {
                const rule = styleBySlug.get(d.slug);
                const isSmall = d.bbox.width < 28 || d.bbox.height < 22;
                return (
                  <text
                    key={`lbl-${d.slug}`}
                    x={d.labelPoint.x}
                    y={d.labelPoint.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={isSmall ? '7.2' : '8.6'}
                    fontWeight={rule ? '700' : '600'}
                    fill={rule ? '#020617' : '#334155'}
                    paintOrder="stroke"
                    stroke="rgba(255,255,255,0.95)"
                    strokeWidth="2.6"
                  >
                    {d.nameHindi}
                  </text>
                );
              })}
            </g>
          )}

          {/* 9. Multi-Icon District Symbols */}
          <g data-export-layer="true" id="district-multi-icons">
            {positionedIcons.map(({ item, x, y, baseX, baseY }) => (
              <g
                key={item.id}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                style={{ cursor: 'grab' }}
                onPointerDown={(ev) => {
                  ev.stopPropagation();
                  setDragTarget({ kind: 'icon', id: item.id, baseX, baseY });
                }}
              >
                <title>{item.label}</title>
                <circle r={8} fill="rgba(255,255,255,0.85)" />
                {renderDistrictSymbol(item.symbol, item.color)}
              </g>
            ))}
          </g>

          {/* 10. Clean Dot/Circle Map Pins ONLY (Zero text boxes inside the map) */}
          <g data-export-layer="true" id="map-pins">
            {allPins.map((pin) => {
              const pt = projectLngLat(pin.coordinates);
              const isSelected = pin.id === selectedPinId;
              return (
                <g
                  key={pin.id}
                  transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
                  style={{ cursor: 'pointer' }}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onSelectPin(pin);
                  }}
                >
                  <title>{pin.labelHindi || pin.label}</title>
                  <circle
                    r={isSelected ? 5.5 : 4.2}
                    fill={pin.color}
                    stroke="#FFFFFF"
                    strokeWidth={1.6}
                  />
                </g>
              );
            })}
          </g>

          {/* 11. Outward Sea-Distance Arrows (Tab 1) */}
          <g data-export-layer="true" id="distance-arrows" pointerEvents="none">
            {(activeState?.distanceArrows ?? []).map((arr) => {
              const p1 = projectLngLat(arr.from);
              const p2 = { x: p1.x + arr.dx, y: p1.y + arr.dy };
              const angle = (Math.atan2(arr.dy, arr.dx) * 180) / Math.PI;
              const color = arr.color ?? '#0369A1';
              const boxW = Math.max(arr.title.length, arr.distance.length) * 6.4 + 20;
              const boxH = 30;
              const boxX = arr.dx < 0 ? p2.x - boxW - 4 : p2.x + 4;
              const boxY = p2.y - boxH / 2;

              return (
                <g key={arr.id}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={color}
                    strokeWidth={1.8}
                    strokeDasharray="4 2"
                  />
                  <circle cx={p1.x} cy={p1.y} r={3} fill={color} stroke="#FFFFFF" strokeWidth={1} />
                  <polygon
                    points="-6,-3.5 2,0 -6,3.5"
                    fill={color}
                    transform={`translate(${p2.x.toFixed(1)}, ${p2.y.toFixed(1)}) rotate(${angle.toFixed(1)})`}
                  />
                  <rect
                    x={boxX}
                    y={boxY}
                    width={boxW}
                    height={boxH}
                    fill="#FFFFFF"
                    stroke={color}
                    strokeWidth={1.1}
                  />
                  <rect x={boxX} y={boxY} width={3} height={boxH} fill={color} />
                  <text x={boxX + 8} y={boxY + 12} fontSize="9.5" fontWeight="700" fill="#0F172A">
                    {arr.title}
                  </text>
                  <text x={boxX + 8} y={boxY + 24} fontSize="9.5" fontWeight="800" fill={color}>
                    {arr.distance}
                  </text>
                </g>
              );
            })}
          </g>

          {/* 12. Outer Margin Callout Boxes (Strictly Outside Map Boundary, Draggable) */}
          <g data-export-layer="true" id="external-callout-boxes">
            {allExternalCallouts.map((item) => {
              const strokeCol = item.callout.color || '#334155';
              return (
                <g
                  key={`box-${item.callout.id}`}
                  style={{ cursor: 'grab' }}
                  onPointerDown={(ev) => {
                    ev.stopPropagation();
                    setDragTarget({ kind: 'callout', id: item.callout.id });
                  }}
                >
                  <rect
                    x={item.boxX}
                    y={item.boxY}
                    width={item.boxWidth}
                    height={item.boxHeight}
                    fill="#FFFFFF"
                    stroke={strokeCol}
                    strokeWidth={1}
                  />
                  <rect x={item.boxX} y={item.boxY} width={3} height={item.boxHeight} fill={strokeCol} />
                  {item.lines.map((line, idx) => (
                    <text
                      key={idx}
                      x={item.boxX + 9}
                      y={item.boxY + 13.5 + idx * 12.5}
                      fontSize={line.isSub ? '8.3' : '9.3'}
                      fontWeight={line.isSub ? '600' : '700'}
                      fill={line.isSub ? '#475569' : '#0F172A'}
                    >
                      {line.text}
                    </text>
                  ))}
                </g>
              );
            })}
          </g>

          {/* 13. Bottom Centered Sharp Rectangular Legend Box (Never Clipped) */}
          {legendItems.length > 0 && (
            <g
              data-export-layer="true"
              id="map-legend-box"
              transform={`translate(${legendX}, ${legendY})`}
            >
              <rect
                x={0}
                y={0}
                width={legendBoxWidth}
                height={legendBoxHeight}
                fill="#FFFFFF"
                stroke="#334155"
                strokeWidth={1}
              />
              <text x={12} y={16} fontSize="9" fontWeight="800" fill="#475569">
                संकेत / LEGEND
              </text>
              <line
                x1={12}
                y1={21}
                x2={legendBoxWidth - 12}
                y2={21}
                stroke="#E2E8F0"
                strokeWidth={1}
              />
              {legendItems.map((item, idx) => {
                const col = legendCols === 2 ? idx % 2 : 0;
                const row = legendCols === 2 ? Math.floor(idx / 2) : idx;
                const colW = legendCols === 2 ? (legendBoxWidth - 24) / 2 : legendBoxWidth - 24;
                const x = 12 + col * colW;
                const y = 35 + row * legendRowHeight;
                return (
                  <g key={`${item.label}-${idx}`} transform={`translate(${x}, ${y})`}>
                    {item.symbol === 'fill' && (
                      <rect
                        x={0}
                        y={-8}
                        width={11}
                        height={11}
                        fill={item.color}
                        stroke="#334155"
                        strokeWidth={0.7}
                      />
                    )}
                    {item.symbol === 'hatch' && (
                      <g>
                        <rect
                          x={0}
                          y={-8}
                          width={11}
                          height={11}
                          fill={item.color}
                          fillOpacity={0.35}
                          stroke="#334155"
                          strokeWidth={0.7}
                        />
                        <line x1={1} y1={2} x2={10} y2={-7} stroke={item.color} strokeWidth={1.6} />
                      </g>
                    )}
                    {item.symbol === 'line' && (
                      <line x1={0} y1={-2.5} x2={13} y2={-2.5} stroke={item.color} strokeWidth={2.5} />
                    )}
                    {item.symbol === 'dashed-line' && (
                      <line
                        x1={0}
                        y1={-2.5}
                        x2={13}
                        y2={-2.5}
                        stroke={item.color}
                        strokeWidth={2.5}
                        strokeDasharray="3 2"
                      />
                    )}
                    {item.symbol === 'pin' && (
                      <circle cx={5.5} cy={-2.5} r={4} fill={item.color} stroke="#0F172A" strokeWidth={0.8} />
                    )}
                    <text x={18} y={0.5} fontSize="9.3" fontWeight="700" fill="#0F172A">
                      {item.label}
                    </text>
                    {item.meta && (
                      <text x={18} y={12} fontSize="8.3" fontWeight="500" fill="#475569">
                        {item.meta}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Bottom-Right Interactive District Hover Readout (Never Exported) */}
      {hoveredDistrictInfo && (
        <div className="absolute bottom-3 right-3 z-20 pointer-events-none max-w-xs bg-white border border-slate-900 px-3 py-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold text-slate-900">
              {hoveredDistrictInfo.nameHindi} ({hoveredDistrictInfo.name})
            </span>
            <span className="text-[10px] font-mono font-bold uppercase text-amber-700">
              {hoveredDistrictInfo.division}
            </span>
          </div>
          {hoveredDistrictNote && (
            <p className="text-[11px] text-slate-700 mt-1 border-t border-slate-200 pt-1">
              {hoveredDistrictNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
