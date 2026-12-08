'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import { findNearestDistrictSlug } from '@/data/rajasthan-places';
import { resolveExternalCallouts } from '@/lib/callout-layout';
import {
  buildMergedDistrictStyleMap,
  extractEditablePaths,
  extractEditablePins,
  type ActivePinShape,
  type UnifiedEditablePath,
  type UnifiedEditablePin,
} from '@/lib/editor-merge';

export type { ActivePinShape };
import {
  MAP_PIXEL_BOUNDS,
  SVG_VIEWBOX,
  buildDirectionalFillPath,
  buildSmoothSvgPath,
  geoJsonToSvgPathAndBBox,
  projectLngLat,
  unprojectXY,
  type GeoJsonGeometry,
  type SvgBBox,
} from '@/lib/svg-projection';
import type {
  CustomPinOverride,
  MapStateOverride,
} from '@/types/editor-overrides';
import type {
  DistrictSlug,
  ExternalCallout,
  FillDirection,
  MapShape,
  MapState,
} from '@/types/map-state';

export type StudioToolMode = 'select' | 'pin' | 'draw-path';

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
  override: MapStateOverride;
  selectedDistrictSlugs: DistrictSlug[];
  selectedPinId: string | null;
  selectedPathId: string | null;
  toolMode: StudioToolMode;
  autoAvoidCallouts: boolean;
  draftPathPoints: Array<{ x: number; y: number }>;
  svgRef: React.RefObject<SVGSVGElement | null>;
  onSelectDistricts: (slugs: DistrictSlug[]) => void;
  onSelectPin: (pinId: string | null) => void;
  onSelectPath: (pathId: string | null) => void;
  onDropPinAtSvg: (
    x: number,
    y: number,
    coords: [number, number],
    districtSlug: DistrictSlug
  ) => void;
  onAddDraftPathPoint: (x: number, y: number) => void;
  onFinishDraftPath: () => void;
  onBeginDragGesture: () => void;
  onDragPinMove: (pin: UnifiedEditablePin, x: number, y: number) => void;
  onDragCalloutMove: (pin: UnifiedEditablePin, labelPos: { x: number; y: number }) => void;
  onDragPathWaypoint: (path: UnifiedEditablePath, pointIndex: number, x: number, y: number) => void;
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

export default function StudySvgMap({
  activeState,
  override,
  selectedDistrictSlugs,
  selectedPinId,
  selectedPathId,
  toolMode,
  autoAvoidCallouts,
  draftPathPoints,
  svgRef,
  onSelectDistricts,
  onSelectPin,
  onSelectPath,
  onDropPinAtSvg,
  onAddDraftPathPoint,
  onFinishDraftPath,
  onBeginDragGesture,
  onDragPinMove,
  onDragCalloutMove,
  onDragPathWaypoint,
}: StudySvgMapProps) {
  const [districts, setDistricts] = useState<ProjectedDistrict[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panOriginRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const [dragTarget, setDragTarget] = useState<
    | { kind: 'callout'; item: UnifiedEditablePin }
    | { kind: 'pin'; item: UnifiedEditablePin }
    | { kind: 'waypoint'; path: UnifiedEditablePath; index: number }
    | null
  >(null);
  const dragStartedMutationRef = useRef(false);

  const { typography, canvasPadding, legendPosition } = override;
  const showLabels = typography.showDistrictNames;
  const showBorders = typography.showDistrictBorders ?? true;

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

  const styleBySlug = useMemo(
    () => buildMergedDistrictStyleMap(activeState, override),
    [activeState, override]
  );

  const editablePaths = useMemo(
    () => extractEditablePaths(activeState, override),
    [activeState, override]
  );

  const editablePins = useMemo(
    () => extractEditablePins(activeState, override, editablePaths),
    [activeState, override, editablePaths]
  );

  const pinById = useMemo(() => {
    const map = new Map<string, UnifiedEditablePin>();
    for (const p of editablePins) map.set(p.id, p);
    return map;
  }, [editablePins]);

  // Dynamic outer padding calculation around the 1480px SVG core coordinate system
  const deltaLeft = canvasPadding.left - 40;
  const deltaRight = canvasPadding.right - 40;
  const deltaTop = canvasPadding.top - 24;
  const deltaBottom = canvasPadding.bottom - 24;

  const vbMinX = -deltaLeft;
  const vbMinY = -deltaTop;
  const totalCanvasWidth = Math.max(1080, SVG_VIEWBOX.width + deltaLeft + deltaRight);

  const resolvedCallouts = useMemo(() => {
    const extList: ExternalCallout[] = editablePins.map((item) => {
      const p: CustomPinOverride = item.data;
      return {
        id: item.id,
        anchor: item.geoCoords ?? unprojectXY(p.x, p.y),
        svgAnchor: { x: p.x, y: p.y },
        labelHi: p.title,
        labelEn: p.subtitle,
        color: p.color,
        side: p.side,
        labelPos:
          typeof p.labelX === 'number' && typeof p.labelY === 'number'
            ? { x: p.labelX, y: p.labelY }
            : undefined,
        lineStyle: p.lineStyle ?? 'elbow',
      };
    });

    const leftLimit = 336;
    const rightStart = 1144;
    const leftOuterEdge = vbMinX + 14;
    const rightOuterEdge = vbMinX + totalCanvasWidth - 14;

    return resolveExternalCallouts(extList, {
      autoAvoid: autoAvoidCallouts,
      maxAllowedBottom: 750 + Math.max(0, deltaBottom),
      calloutTitleSize: typography.calloutTitleSize,
      calloutSubtitleSize: typography.calloutSubtitleSize,
      calloutMaxWidth: typography.calloutMaxWidth,
      leftMarginLimit: leftLimit,
      rightMarginStart: rightStart,
      leftColumnCenter: (leftOuterEdge + leftLimit) / 2,
      rightColumnCenter: (rightStart + rightOuterEdge) / 2,
      totalCanvasWidth: vbMinX + totalCanvasWidth,
      topMargin: Math.max(40, 66 - deltaTop),
    });
  }, [
    editablePins,
    autoAvoidCallouts,
    deltaBottom,
    deltaTop,
    typography.calloutTitleSize,
    typography.calloutSubtitleSize,
    typography.calloutMaxWidth,
    vbMinX,
    totalCanvasWidth,
  ]);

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
    // Middle-click or Alt+Click pans cleanly without breaking Shift+Click district multi-select
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      panOriginRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
      return;
    }

    if (e.button !== 0) return;

    const pt = clientToSvgCoords(e.clientX, e.clientY);
    if (!pt) return;

    if (toolMode === 'pin') {
      const coords = unprojectXY(pt.x, pt.y);
      const nearestSlug = (hoveredSlug as DistrictSlug | null) ?? findNearestDistrictSlug(coords);
      onDropPinAtSvg(Number(pt.x.toFixed(1)), Number(pt.y.toFixed(1)), coords, nearestSlug);
      return;
    }

    if (toolMode === 'draw-path') {
      onAddDraftPathPoint(Number(pt.x.toFixed(1)), Number(pt.y.toFixed(1)));
      return;
    }
  };

  const handleSvgDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (toolMode === 'draw-path' && draftPathPoints.length >= 2) {
      e.preventDefault();
      onFinishDraftPath();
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

    if (!dragStartedMutationRef.current) {
      dragStartedMutationRef.current = true;
      onBeginDragGesture();
    }

    const clampedX = Math.round(
      Math.min(Math.max(pt.x, vbMinX + 24), vbMinX + totalCanvasWidth - 24)
    );
    const clampedY = Math.round(Math.max(pt.y, vbMinY + 24));

    if (dragTarget.kind === 'callout') {
      onDragCalloutMove(dragTarget.item, { x: clampedX, y: clampedY });
    } else if (dragTarget.kind === 'pin') {
      onDragPinMove(dragTarget.item, clampedX, clampedY);
    } else if (dragTarget.kind === 'waypoint') {
      onDragPathWaypoint(dragTarget.path, dragTarget.index, clampedX, clampedY);
    }
  };

  const handleSvgPointerUp = () => {
    setIsPanning(false);
    setDragTarget(null);
    dragStartedMutationRef.current = false;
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

  // Legend sizing and position
  const isTopLegend = legendPosition === 'top-left' || legendPosition === 'top-right';
  const legendCols = isTopLegend ? 1 : hasRichLegend ? 1 : legendItems.length > 3 ? 2 : 1;
  const legendBoxWidth = isTopLegend ? 306 : hasRichLegend ? 720 : 660;
  const legendRowHeight = Math.max(17, Math.round(typography.legendFontSize * (hasRichLegend ? 2.7 : 1.9)));
  const legendRows = Math.ceil(legendItems.length / legendCols);
  const legendBoxHeight = legendRows * legendRowHeight + 30;

  const maxCalloutBottom = resolvedCallouts.reduce(
    (max, item) => Math.max(max, item.boxY + item.boxHeight),
    MAP_PIXEL_BOUNDS.bottom
  );
  const hasDistanceArrows = (activeState?.distanceArrows?.length ?? 0) > 0;
  const bottomLegendY = Math.max(
    MAP_PIXEL_BOUNDS.bottom + (hasDistanceArrows ? 92 : 28),
    maxCalloutBottom + 16
  );

  let legendX = (SVG_VIEWBOX.width - legendBoxWidth) / 2;
  let legendY = bottomLegendY;
  if (legendPosition === 'bottom-left') {
    legendX = Math.max(vbMinX + 20, MAP_PIXEL_BOUNDS.left - 30);
  } else if (legendPosition === 'bottom-right') {
    legendX = Math.min(
      vbMinX + totalCanvasWidth - legendBoxWidth - 20,
      MAP_PIXEL_BOUNDS.right - legendBoxWidth + 30
    );
  } else if (legendPosition === 'top-left') {
    legendX = vbMinX + 16;
    legendY = vbMinY + 18;
  } else if (legendPosition === 'top-right') {
    legendX = vbMinX + totalCanvasWidth - legendBoxWidth - 16;
    legendY = vbMinY + 18;
  }

  const contentBottom =
    legendPosition === 'hidden' || isTopLegend || legendItems.length === 0
      ? maxCalloutBottom + 24
      : legendY + legendBoxHeight + 18;
  const effectiveSvgHeight = Math.max(
    SVG_VIEWBOX.height + deltaTop + deltaBottom,
    contentBottom - vbMinY + deltaBottom
  );

  const draftPathSvg = useMemo(() => {
    if (draftPathPoints.length < 2) return null;
    return buildSmoothSvgPath(draftPathPoints, true);
  }, [draftPathPoints]);

  const calloutTitleSize = typography.calloutTitleSize;
  const calloutSubSize = typography.calloutSubtitleSize;
  const calloutLineH = Math.max(11, Math.round(Math.max(calloutTitleSize, calloutSubSize) * 1.32));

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
          title="Reset Viewport"
          className="p-2 text-slate-700 hover:bg-slate-100"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Banner */}
      {toolMode !== 'select' && (
        <div className="absolute top-3 left-3 z-20 bg-amber-50 border border-amber-500 px-3 py-1.5 text-xs font-semibold text-amber-950">
          {toolMode === 'pin' && 'Add Pin Mode: Click anywhere on the map to drop a pin + external callout.'}
          {toolMode === 'draw-path' &&
            `Draw Path Mode: Click to place waypoints (${draftPathPoints.length} placed). Double-click or press Enter to finish.`}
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
          viewBox={`${vbMinX} ${vbMinY} ${totalCanvasWidth} ${effectiveSvgHeight}`}
          className="w-full h-full max-h-full max-w-full bg-white"
          style={{
            fontFamily: typography.fontFamily,
            cursor:
              dragTarget || isPanning
                ? 'grabbing'
                : toolMode !== 'select'
                  ? 'crosshair'
                  : 'default',
          }}
          onPointerDown={handleSvgPointerDown}
          onDoubleClick={handleSvgDoubleClick}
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
                  <rect width="9" height="9" fill={bg} fillOpacity={rule.fillOpacity ?? 0.74} />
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
              <rect x={0} y={-15} width={4} height={Math.max(28, typography.titleFontSize + 15)} fill="#D97706" />
              <text
                x={12}
                y={0}
                fontFamily={typography.fontFamily}
                fontSize={typography.titleFontSize}
                fontWeight="800"
                fill="#0F172A"
              >
                {activeState.titleHindi}
              </text>
              <text
                x={12}
                y={Math.round(typography.titleFontSize * 0.95) + 2}
                fontFamily={typography.fontFamily}
                fontSize={Math.max(8.5, typography.titleFontSize - 5)}
                fontWeight="600"
                fill="#475569"
              >
                {activeState.title}
                {activeState.subtitle ? ` — ${activeState.subtitle}` : ''}
              </text>
            </g>
          )}

          {/* 2. Base 41 Districts + Partial/Directional <clipPath> Fills */}
          <g data-export-layer="true" id="rajasthan-41-districts">
            {districts.map((d) => {
              const rule = styleBySlug.get(d.slug);
              const isSelected = selectedDistrictSlugs.includes(d.slug);
              const isHovered = hoveredSlug === d.slug;

              const baseFill = dimOthers ? '#F8FAFC' : '#FFFFFF';
              const borderStroke = showBorders
                ? (rule?.strokeColor ?? (dimOthers ? '#CBD5E1' : '#64748B'))
                : 'none';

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
                    if (ev.shiftKey) {
                      const next = isSelected
                        ? selectedDistrictSlugs.filter((s) => s !== d.slug)
                        : [...selectedDistrictSlugs, d.slug];
                      onSelectDistricts(next);
                    } else {
                      onSelectDistricts(
                        isSelected && selectedDistrictSlugs.length === 1 ? [] : [d.slug]
                      );
                    }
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
                          fillOpacity={rule.fillOpacity ?? 0.74}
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
                            : (rule.fillOpacity ?? 0.74)
                        }
                      />
                    </g>
                  )}

                  <path
                    d={d.d}
                    fillRule="evenodd"
                    fill={isHovered && toolMode === 'select' ? 'rgba(15,23,42,0.06)' : 'none'}
                    stroke={borderStroke}
                    strokeWidth={showBorders ? (rule ? 1.1 : 0.85) : 0}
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

          {/* 4. Custom State Lines (Isobars/Tropic/Faults - Zero inline boxes) */}
          <g data-export-layer="true" id="state-lines">
            {(activeState?.shapes ?? [])
              .filter((s): s is Extract<MapShape, { type: 'line' }> => s.type === 'line')
              .map((line) => {
                const pts = line.coordinates.map(projectLngLat);
                const { d } = buildSmoothSvgPath(pts, Boolean(line.smooth));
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

          {/* 5. Editable Rivers, Circuits, Faults, Isobars & Arrows (Base + User Paths) */}
          <g data-export-layer="true" id="editable-paths">
            {editablePaths.map((entry) => {
              const p = entry.data;
              const isSelected = entry.id === selectedPathId;
              const { d, arrows } = buildSmoothSvgPath(p.points, p.smoothCurve ?? true);
              const originPt = p.points[0];
              const lastPt = p.points[p.points.length - 1];
              const prevLastPt = p.points[p.points.length - 2];

              return (
                <g
                  key={entry.id}
                  style={{ cursor: toolMode === 'select' ? 'pointer' : undefined }}
                  onClick={(ev) => {
                    if (toolMode !== 'select') return;
                    ev.stopPropagation();
                    onSelectPath(entry.id);
                  }}
                >
                  {/* Transparent hit target so thin curves are easy to click */}
                  <path d={d} fill="none" stroke="transparent" strokeWidth={12} />

                  <path
                    d={d}
                    fill="none"
                    stroke={p.color}
                    strokeWidth={isSelected ? p.strokeWidth + 1.2 : p.strokeWidth}
                    strokeDasharray={p.dashed ? '6 4' : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {p.showFlowArrows &&
                    arrows.map((a, idx) => (
                      <polygon
                        key={idx}
                        points="-5,-4 6,0 -5,4"
                        fill={p.color}
                        stroke="#FFFFFF"
                        strokeWidth={0.8}
                        transform={`translate(${a.x.toFixed(1)}, ${a.y.toFixed(1)}) rotate(${a.angleDeg.toFixed(1)})`}
                      />
                    ))}

                  {p.type === 'arrow' && lastPt && prevLastPt && (
                    <polygon
                      points="-7,-4.5 2,0 -7,4.5"
                      fill={p.color}
                      transform={`translate(${lastPt.x.toFixed(1)}, ${lastPt.y.toFixed(1)}) rotate(${((Math.atan2(lastPt.y - prevLastPt.y, lastPt.x - prevLastPt.x) * 180) / Math.PI).toFixed(1)})`}
                    />
                  )}

                  {p.showOriginDot && originPt && (
                    <g pointerEvents="none">
                      <circle
                        cx={originPt.x}
                        cy={originPt.y}
                        r={5}
                        fill="#FFFFFF"
                        stroke={p.color}
                        strokeWidth={2}
                      />
                      <circle cx={originPt.x} cy={originPt.y} r={2.2} fill={p.color} />
                    </g>
                  )}

                  {p.type === 'circuit' &&
                    p.points.map((pt, idx) => (
                      <g key={idx} transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}>
                        <rect
                          x={-7}
                          y={-7}
                          width={14}
                          height={14}
                          fill={p.color}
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
                    ))}

                  {/* Interactive draggable waypoint handles when this path is selected */}
                  {isSelected &&
                    p.points.map((pt, idx) => (
                      <circle
                        key={`wp-${idx}`}
                        data-no-export="true"
                        cx={pt.x}
                        cy={pt.y}
                        r={5}
                        fill="#FFFFFF"
                        stroke="#0F172A"
                        strokeWidth={2}
                        style={{ cursor: 'grab' }}
                        onPointerDown={(ev) => {
                          ev.stopPropagation();
                          dragStartedMutationRef.current = false;
                          setDragTarget({ kind: 'waypoint', path: entry, index: idx });
                        }}
                      />
                    ))}
                </g>
              );
            })}

            {/* Active Draft Path in Draw Mode */}
            {draftPathPoints.length > 0 && (
              <g data-no-export="true" pointerEvents="none">
                {draftPathSvg && (
                  <path
                    d={draftPathSvg.d}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth={2.8}
                    strokeDasharray="4 3"
                  />
                )}
                {draftPathPoints.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={i === 0 ? 5.5 : 3.8}
                    fill={i === 0 ? '#0284C7' : '#38BDF8'}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            )}
          </g>

          {/* 6. Subtle Leader Lines (Layered BEHIND District Names so names stay legible) */}
          <g data-export-layer="true" id="external-leader-lines" pointerEvents="none">
            {resolvedCallouts.map((item) => {
              const strokeCol = item.callout.color || '#334155';
              const pathD =
                item.lineStyle === 'straight'
                  ? `M${item.anchorX.toFixed(1)},${item.anchorY.toFixed(1)} L${item.lineEndX.toFixed(1)},${item.lineEndY.toFixed(1)}`
                  : `M${item.anchorX.toFixed(1)},${item.anchorY.toFixed(1)} L${item.elbowX.toFixed(1)},${item.elbowY.toFixed(1)} L${item.lineEndX.toFixed(1)},${item.lineEndY.toFixed(1)}`;
              const arrowRot = item.side === 'left' ? 180 : 0;

              return (
                <g key={`line-${item.callout.id}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={strokeCol}
                    strokeOpacity={0.5}
                    strokeWidth={1.2}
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
                    fillOpacity={0.8}
                    transform={`translate(${item.lineEndX.toFixed(1)}, ${item.lineEndY.toFixed(1)}) rotate(${arrowRot})`}
                  />
                </g>
              );
            })}
          </g>

          {/* 7. District Labels (On Top of Subtle Leader Lines with Dynamic Calligraphy) */}
          {showLabels && (
            <g data-export-layer="true" id="district-labels" pointerEvents="none">
              {districts.map((d) => {
                const rule = styleBySlug.get(d.slug);
                const isSmall = d.bbox.width < 28 || d.bbox.height < 22;
                const size = isSmall
                  ? Math.max(5.5, typography.districtFontSize - 1.5)
                  : typography.districtFontSize;
                return (
                  <text
                    key={`lbl-${d.slug}`}
                    x={d.labelPoint.x}
                    y={d.labelPoint.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily={typography.fontFamily}
                    fontSize={size}
                    fontWeight={rule ? Math.max(typography.districtFontWeight, 700) : typography.districtFontWeight}
                    fill={rule ? '#020617' : '#334155'}
                    paintOrder="stroke"
                    stroke="rgba(255,255,255,0.96)"
                    strokeWidth={typography.districtHaloWidth}
                  >
                    {d.nameHindi}
                  </text>
                );
              })}
            </g>
          )}

          {/* 8. Clean Draggable Map Dot Markers ONLY (Zero text boxes inside the map) */}
          <g data-export-layer="true" id="map-pins">
            {editablePins
              .filter((item) => item.renderMapDot)
              .map((item) => {
                const pin = item.data;
                const isSelected = item.id === selectedPinId;
                const baseRadius = pin.dotRadius ?? 4.2;
                return (
                  <g
                    key={item.id}
                    transform={`translate(${pin.x.toFixed(1)}, ${pin.y.toFixed(1)})`}
                    style={{ cursor: toolMode === 'select' ? 'grab' : 'crosshair' }}
                    onPointerDown={(ev) => {
                      if (toolMode !== 'select') return;
                      ev.stopPropagation();
                      onSelectPin(item.id);
                      dragStartedMutationRef.current = false;
                      setDragTarget({ kind: 'pin', item });
                    }}
                  >
                    <title>{pin.title}</title>
                    <circle
                      r={isSelected ? baseRadius + 1.8 : baseRadius}
                      fill={pin.color}
                      stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={isSelected ? 2.1 : 1.5}
                    />
                  </g>
                );
              })}
          </g>

          {/* 9. Outward Sea-Distance Arrows */}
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
                  <text
                    x={boxX + 8}
                    y={boxY + 12}
                    fontFamily={typography.fontFamily}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#0F172A"
                  >
                    {arr.title}
                  </text>
                  <text
                    x={boxX + 8}
                    y={boxY + 24}
                    fontFamily={typography.fontFamily}
                    fontSize="9.5"
                    fontWeight="800"
                    fill={color}
                  >
                    {arr.distance}
                  </text>
                </g>
              );
            })}
          </g>

          {/* 10. Outer Margin Callout Boxes (Strictly Outside Map Boundary, Draggable) */}
          <g data-export-layer="true" id="external-callout-boxes">
            {resolvedCallouts.map((item) => {
              const strokeCol = item.callout.color || '#334155';
              const isSelected = item.callout.id === selectedPinId;
              const sourceItem = pinById.get(item.callout.id);
              return (
                <g
                  key={`box-${item.callout.id}`}
                  style={{ cursor: toolMode === 'select' ? 'grab' : 'default' }}
                  onPointerDown={(ev) => {
                    if (toolMode !== 'select' || !sourceItem) return;
                    ev.stopPropagation();
                    onSelectPin(item.callout.id);
                    dragStartedMutationRef.current = false;
                    setDragTarget({ kind: 'callout', item: sourceItem });
                  }}
                >
                  <rect
                    x={item.boxX}
                    y={item.boxY}
                    width={item.boxWidth}
                    height={item.boxHeight}
                    fill="#FFFFFF"
                    stroke={isSelected ? '#0F172A' : strokeCol}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <rect x={item.boxX} y={item.boxY} width={3.2} height={item.boxHeight} fill={strokeCol} />
                  {item.lines.map((line, idx) => (
                    <text
                      key={idx}
                      x={item.boxX + 9}
                      y={item.boxY + 13 + idx * calloutLineH}
                      fontFamily={typography.fontFamily}
                      fontSize={line.isSub ? calloutSubSize : calloutTitleSize}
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

          {/* 11. Sharp Rectangular Legend Box (Dynamic Position) */}
          {legendPosition !== 'hidden' && legendItems.length > 0 && (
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
              <text
                x={12}
                y={16}
                fontFamily={typography.fontFamily}
                fontSize={Math.max(8, typography.legendFontSize - 0.5)}
                fontWeight="800"
                fill="#475569"
              >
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
                    <text
                      x={18}
                      y={0.5}
                      fontFamily={typography.fontFamily}
                      fontSize={typography.legendFontSize}
                      fontWeight="700"
                      fill="#0F172A"
                    >
                      {item.label}
                    </text>
                    {item.meta && (
                      <text
                        x={18}
                        y={Math.round(typography.legendFontSize * 1.25) + 1}
                        fontFamily={typography.fontFamily}
                        fontSize={Math.max(7.5, typography.legendFontSize - 1)}
                        fontWeight="500"
                        fill="#475569"
                      >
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
