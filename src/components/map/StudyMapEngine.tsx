'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { RAJASTHAN_41_DISTRICTS, DISTRICTS_BY_SLUG, type DistrictInfo } from '@/data/districts41';
import { buildStateGeoJson, getStatePins } from '@/lib/map-geojson';
import type { MapShape, MapState } from '@/types/map-state';
import MapLegend from './MapLegend';
import MapToolbar from './MapToolbar';

const OVERVIEW_CENTER: [number, number] = [73.85, 26.6];
const OVERVIEW_ZOOM = 5.95;

const BASE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'esri-dark-basemap': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Esri, HERE, Garmin, OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'canvas-bg',
      type: 'background',
      paint: { 'background-color': '#070C14' },
    },
    {
      id: 'esri-basemap-layer',
      type: 'raster',
      source: 'esri-dark-basemap',
      layout: { visibility: 'none' },
      paint: { 'raster-opacity': 0.45 },
    },
  ],
};

export type ActivePinShape = Extract<MapShape, { type: 'pin' }>;

interface StudyMapEngineProps {
  activeState: MapState | null;
  selectedDistrictSlug: string | null;
  selectedPinId: string | null;
  onSelectDistrict: (slug: string | null) => void;
  onSelectPin: (pin: ActivePinShape | null) => void;
}

function buildDistrictPaintMap(activeState: MapState | null) {
  const fillColors = new Map<string, string>();
  const fillOpacities = new Map<string, number>();
  const strokeColors = new Map<string, string>();
  const highlighted = new Set<string>();

  for (const group of activeState?.districtGroups ?? []) {
    for (const slug of group.districts) {
      if (highlighted.has(slug)) continue;
      highlighted.add(slug);
      fillColors.set(slug, group.color);
      fillOpacities.set(slug, group.fillOpacity ?? 0.65);
      if (group.strokeColor) {
        strokeColors.set(slug, group.strokeColor);
      }
    }
  }

  return { fillColors, fillOpacities, strokeColors, highlighted };
}

function toMatchExpression<T extends string | number>(
  entries: Map<string, T>,
  fallback: T
): maplibregl.ExpressionSpecification | T {
  if (entries.size === 0) return fallback;
  const flat: (string | number)[] = [];
  entries.forEach((val, key) => {
    flat.push(key, val);
  });
  return ['match', ['get', 'slug'], ...flat, fallback] as unknown as maplibregl.ExpressionSpecification;
}

export default function StudyMapEngine({
  activeState,
  selectedDistrictSlug,
  selectedPinId,
  onSelectDistrict,
  onSelectPin,
}: StudyMapEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictInfo | null>(null);
  const [hoveredNote, setHoveredNote] = useState<string | null>(null);
  const [labelOverride, setLabelOverride] = useState<{ stateId: string; visible: boolean } | null>(
    null
  );
  const [basemapVisible, setBasemapVisible] = useState<boolean>(false);

  const activeStateId = activeState?.id ?? '';
  const districtLabelsVisible =
    labelOverride?.stateId === activeStateId
      ? labelOverride.visible
      : (activeState?.showDistrictLabels ?? true);

  // Refs synced inside useEffect so render stays pure under React 19 lint rules
  const onSelectDistrictRef = useRef(onSelectDistrict);
  const onSelectPinRef = useRef(onSelectPin);
  const activeStateRef = useRef(activeState);
  const selectedDistrictRef = useRef(selectedDistrictSlug);

  useEffect(() => {
    onSelectDistrictRef.current = onSelectDistrict;
    onSelectPinRef.current = onSelectPin;
    activeStateRef.current = activeState;
    selectedDistrictRef.current = selectedDistrictSlug;
  });

  const districtMarkersRef = useRef<Map<string, { marker: maplibregl.Marker; el: HTMLDivElement }>>(
    new Map()
  );
  const stateMarkersRef = useRef<maplibregl.Marker[]>([]);

  const stateGeoJson = useMemo(() => buildStateGeoJson(activeState), [activeState]);
  const statePins = useMemo(() => getStatePins(activeState), [activeState]);

  const refreshLabelCollisions = useCallback(() => {
    const map = mapRef.current;
    if (!map || !isLoaded) return;

    if (!districtLabelsVisible) {
      districtMarkersRef.current.forEach(({ el }) => {
        el.style.display = 'none';
      });
      return;
    }

    const { highlighted } = buildDistrictPaintMap(activeStateRef.current);

    // Prioritize highlighted & selected districts so key regions always show first
    const ordered = [...RAJASTHAN_41_DISTRICTS].sort((a, b) => {
      const aPri =
        (a.slug === selectedDistrictRef.current ? 2 : 0) + (highlighted.has(a.slug) ? 1 : 0);
      const bPri =
        (b.slug === selectedDistrictRef.current ? 2 : 0) + (highlighted.has(b.slug) ? 1 : 0);
      return bPri - aPri;
    });

    const placedBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const canvas = map.getCanvas();
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const zoom = map.getZoom();

    for (const d of ordered) {
      const entry = districtMarkersRef.current.get(d.slug);
      if (!entry) continue;
      const pt = map.project(d.center);

      if (pt.x < 10 || pt.y < 10 || pt.x > width - 10 || pt.y > height - 10) {
        entry.el.style.display = 'none';
        continue;
      }

      const isPriority = highlighted.has(d.slug) || d.slug === selectedDistrictRef.current;
      const boxW = zoom >= 7 ? 74 : 58;
      const boxH = zoom >= 7 ? 24 : 18;
      const box = {
        x1: pt.x - boxW / 2,
        y1: pt.y - boxH / 2,
        x2: pt.x + boxW / 2,
        y2: pt.y + boxH / 2,
      };

      const overlaps = placedBoxes.some(
        (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
      );

      if (overlaps) {
        entry.el.style.display = 'none';
      } else {
        placedBoxes.push(box);
        entry.el.style.display = 'block';
        entry.el.dataset.priority = isPriority ? 'true' : 'false';
      }
    }
  }, [districtLabelsVisible, isLoaded]);

  const refreshCollisionRef = useRef(refreshLabelCollisions);
  useEffect(() => {
    refreshCollisionRef.current = refreshLabelCollisions;
  }, [refreshLabelCollisions]);

  // Initialize MapLibre GL once
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const districtMarkers = districtMarkersRef.current;

    try {
      maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');
    } catch (err) {
      console.warn('[StudyMapEngine] Worker setup warning:', err);
    }

    const initialFocus = activeStateRef.current?.focus;
    const map = new maplibregl.Map({
      container,
      style: BASE_STYLE,
      center: initialFocus?.center ?? OVERVIEW_CENTER,
      zoom: initialFocus?.zoom ?? OVERVIEW_ZOOM,
      minZoom: 5.2,
      maxZoom: 12,
      attributionControl: false,
      maxBounds: [
        [67.5, 22.0],
        [79.5, 31.2],
      ],
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
      refreshCollisionRef.current();
    });
    resizeObserver.observe(container);

    let hoveredId: string | number | null = null;

    map.on('load', async () => {
      try {
        const res = await fetch('/data/rajasthan/districts-41.min.geojson');
        if (!res.ok) throw new Error('Failed to load Rajasthan 41-district boundaries');
        const districtsGeoJson = await res.json();

        map.addSource('districts-41', {
          type: 'geojson',
          data: districtsGeoJson,
          generateId: true,
        });

        // 1. District Fill Layer
        map.addLayer({
          id: 'districts-fill',
          type: 'fill',
          source: 'districts-41',
          paint: {
            'fill-color': '#111B2B',
            'fill-opacity': 0.85,
          },
        });

        // 2. District Hover Overlay
        map.addLayer({
          id: 'districts-hover',
          type: 'fill',
          source: 'districts-41',
          paint: {
            'fill-color': '#FFFFFF',
            'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.1, 0],
          },
        });

        // 3. District Borders
        map.addLayer({
          id: 'districts-stroke',
          type: 'line',
          source: 'districts-41',
          paint: {
            'line-color': '#2B3B52',
            'line-width': 1.1,
          },
        });

        // 4. Selected District Highlight Border
        map.addLayer({
          id: 'districts-selected-stroke',
          type: 'line',
          source: 'districts-41',
          filter: ['==', ['get', 'slug'], ''],
          paint: {
            'line-color': '#F8FAFC',
            'line-width': 2.5,
          },
        });

        // 5. Custom State Polygon Overlays
        map.addSource('state-polygons', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'state-polygons-fill',
          type: 'fill',
          source: 'state-polygons',
          paint: {
            'fill-color': ['get', 'fillColor'],
            'fill-opacity': ['get', 'fillOpacity'],
          },
        });
        map.addLayer({
          id: 'state-polygons-stroke',
          type: 'line',
          source: 'state-polygons',
          paint: {
            'line-color': ['get', 'strokeColor'],
            'line-width': ['get', 'strokeWidth'],
          },
        });

        // 6. Custom State Solid & Dashed Lines (Faults, Rivers, Isohyets)
        map.addSource('state-lines-solid', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'state-lines-solid-glow',
          type: 'line',
          source: 'state-lines-solid',
          filter: ['==', ['get', 'glow'], true],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['+', ['get', 'width'], 6],
            'line-opacity': 0.25,
          },
        });
        map.addLayer({
          id: 'state-lines-solid-layer',
          type: 'line',
          source: 'state-lines-solid',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['get', 'width'],
          },
        });

        map.addSource('state-lines-dashed', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'state-lines-dashed-glow',
          type: 'line',
          source: 'state-lines-dashed',
          filter: ['==', ['get', 'glow'], true],
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['+', ['get', 'width'], 6],
            'line-opacity': 0.25,
          },
        });
        map.addLayer({
          id: 'state-lines-dashed-layer',
          type: 'line',
          source: 'state-lines-dashed',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['get', 'width'],
            'line-dasharray': [3, 2],
          },
        });

        // 7. Create 41 District Label DOM Markers (native Devanagari + collision-filtered)
        for (const d of RAJASTHAN_41_DISTRICTS) {
          const el = document.createElement('div');
          el.className = 'rj-district-label pointer-events-none select-none text-center';
          el.innerHTML = `<div class="rj-label-hi">${d.nameHindi}</div><div class="rj-label-en">${d.name}</div>`;
          const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat(d.center)
            .addTo(map);
          districtMarkers.set(d.slug, { marker, el });
        }

        // District interactions
        map.on('mousemove', 'districts-fill', (e) => {
          const feature = e.features?.[0];
          if (!feature) return;
          map.getCanvas().style.cursor = 'pointer';

          if (hoveredId !== null && hoveredId !== feature.id) {
            map.setFeatureState({ source: 'districts-41', id: hoveredId }, { hover: false });
          }
          if (feature.id !== undefined) {
            hoveredId = feature.id;
            map.setFeatureState({ source: 'districts-41', id: hoveredId }, { hover: true });
          }

          const slug = String(feature.properties?.slug ?? '');
          const info = DISTRICTS_BY_SLUG[slug] ?? null;
          setHoveredDistrict(info);
          setHoveredNote(
            activeStateRef.current?.districtNotes?.[
              slug as keyof typeof activeStateRef.current.districtNotes
            ] ?? null
          );
        });

        map.on('mouseleave', 'districts-fill', () => {
          map.getCanvas().style.cursor = '';
          if (hoveredId !== null) {
            map.setFeatureState({ source: 'districts-41', id: hoveredId }, { hover: false });
            hoveredId = null;
          }
          setHoveredDistrict(null);
          setHoveredNote(null);
        });

        map.on('click', 'districts-fill', (e) => {
          const slug = e.features?.[0]?.properties?.slug;
          if (typeof slug === 'string') {
            onSelectDistrictRef.current(slug === selectedDistrictRef.current ? null : slug);
          }
        });

        setIsLoaded(true);
      } catch (err) {
        console.error('[StudyMapEngine] Init failed:', err);
        setLoadError(err instanceof Error ? err.message : 'Map failed to load');
      }
    });

    map.on('moveend', () => refreshCollisionRef.current());
    map.on('zoomend', () => refreshCollisionRef.current());

    return () => {
      resizeObserver.disconnect();
      districtMarkers.forEach(({ marker }) => marker.remove());
      districtMarkers.clear();
      stateMarkersRef.current.forEach((m) => m.remove());
      stateMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync active MapState visuals (district colors, custom shapes, pins, callouts, focus camera)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLoaded) return;

    const { fillColors, fillOpacities, strokeColors, highlighted } =
      buildDistrictPaintMap(activeState);

    const hasHighlights = highlighted.size > 0;
    const dimOthers = activeState?.dimOtherDistricts ?? hasHighlights;
    const defaultFill = dimOthers ? '#0D1522' : '#132033';
    const defaultOpacity = dimOthers ? 0.55 : 0.85;
    const defaultStroke = dimOthers ? '#1F2D40' : '#31445E';

    map.setPaintProperty('districts-fill', 'fill-color', toMatchExpression(fillColors, defaultFill));
    map.setPaintProperty(
      'districts-fill',
      'fill-opacity',
      toMatchExpression(fillOpacities, defaultOpacity)
    );
    map.setPaintProperty(
      'districts-stroke',
      'line-color',
      toMatchExpression(strokeColors, defaultStroke)
    );

    const polySrc = map.getSource('state-polygons') as maplibregl.GeoJSONSource | undefined;
    polySrc?.setData(stateGeoJson.polygons);

    const solidSrc = map.getSource('state-lines-solid') as maplibregl.GeoJSONSource | undefined;
    solidSrc?.setData(stateGeoJson.solidLines);

    const dashedSrc = map.getSource('state-lines-dashed') as maplibregl.GeoJSONSource | undefined;
    dashedSrc?.setData(stateGeoJson.dashedLines);

    // Rebuild state-specific pins & callout markers
    stateMarkersRef.current.forEach((m) => m.remove());
    stateMarkersRef.current = [];

    for (const pin of statePins) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'rj-pin-marker group focus:outline-none';
      el.dataset.pinId = pin.id;
      el.innerHTML = `
        <span class="rj-pin-diamond" style="background:${pin.color}"></span>
        <span class="rj-pin-tag">${pin.labelHindi || pin.label}</span>
      `;
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectPinRef.current(pin);
      });
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(pin.coordinates)
        .addTo(map);
      stateMarkersRef.current.push(marker);
    }

    for (const lbl of activeState?.labels ?? []) {
      const el = document.createElement('div');
      el.className = 'rj-callout-label pointer-events-none select-none';
      const rotate = lbl.rotate ? `transform: rotate(${lbl.rotate}deg);` : '';
      const fontSize = lbl.size === 'lg' ? '13px' : lbl.size === 'sm' ? '10.5px' : '12px';
      el.innerHTML = `
        <div style="${rotate} color:${lbl.color ?? '#F8FAFC'}; font-size:${fontSize};" class="rj-callout-inner">
          <div class="font-semibold leading-tight">${lbl.text}</div>
          ${lbl.subtext ? `<div class="text-[10px] opacity-80">${lbl.subtext}</div>` : ''}
        </div>
      `;
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(lbl.coordinates)
        .addTo(map);
      stateMarkersRef.current.push(marker);
    }

    if (activeState?.focus) {
      map.flyTo({
        center: activeState.focus.center,
        zoom: activeState.focus.zoom,
        duration: 650,
      });
    } else {
      map.flyTo({
        center: OVERVIEW_CENTER,
        zoom: OVERVIEW_ZOOM,
        duration: 650,
      });
    }

    refreshLabelCollisions();
  }, [activeState, stateGeoJson, statePins, isLoaded, refreshLabelCollisions]);

  // Sync selected district border & pin active styling
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLoaded) return;

    map.setFilter('districts-selected-stroke', [
      '==',
      ['get', 'slug'],
      selectedDistrictSlug ?? '',
    ]);

    if (selectedDistrictSlug && DISTRICTS_BY_SLUG[selectedDistrictSlug]) {
      const d = DISTRICTS_BY_SLUG[selectedDistrictSlug];
      map.easeTo({ center: d.center, zoom: Math.max(map.getZoom(), 7.1), duration: 450 });
    }

    refreshLabelCollisions();
  }, [selectedDistrictSlug, isLoaded, refreshLabelCollisions]);

  useEffect(() => {
    stateMarkersRef.current.forEach((m) => {
      const el = m.getElement();
      if (el.dataset.pinId) {
        el.dataset.active = el.dataset.pinId === selectedPinId ? 'true' : 'false';
      }
    });
  }, [selectedPinId]);

  useEffect(() => {
    refreshLabelCollisions();
  }, [refreshLabelCollisions]);

  // Sync optional tile basemap visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLoaded) return;
    if (map.getLayer('esri-basemap-layer')) {
      map.setLayoutProperty(
        'esri-basemap-layer',
        'visibility',
        basemapVisible ? 'visible' : 'none'
      );
    }
  }, [basemapVisible, isLoaded]);

  const handleZoomIn = () => mapRef.current?.zoomIn({ duration: 250 });
  const handleZoomOut = () => mapRef.current?.zoomOut({ duration: 250 });
  const handleFocusState = () => {
    if (!mapRef.current || !activeState?.focus) return;
    mapRef.current.flyTo({
      center: activeState.focus.center,
      zoom: activeState.focus.zoom,
      duration: 500,
    });
  };
  const handleResetOverview = () => {
    onSelectDistrict(null);
    mapRef.current?.flyTo({
      center: OVERVIEW_CENTER,
      zoom: OVERVIEW_ZOOM,
      duration: 550,
    });
  };

  return (
    <div className="relative w-full h-full bg-[#070C14] overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      {!isLoaded && !loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070C14] z-20 gap-2">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent animate-spin" />
          <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
            Loading 41-District Vector Engine...
          </p>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#070C14] z-20 p-6">
          <div className="border border-red-500/50 bg-red-950/30 px-4 py-3 text-sm text-red-200 rounded-none">
            {loadError}
          </div>
        </div>
      )}

      {/* Top-Left State Header Pill */}
      {activeState && (
        <div className="absolute top-3 left-3 z-10 pointer-events-none max-w-md">
          <div className="bg-[#0B121E]/95 border border-[#27364B] px-3 py-2 rounded-none shadow-lg">
            <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
              State #{String(activeState.order).padStart(2, '0')} • {activeState.title}
            </div>
            <div className="text-base font-bold text-slate-100 leading-tight mt-0.5">
              {activeState.titleHindi}
            </div>
          </div>
        </div>
      )}

      {/* Top-Right Toolbar */}
      <div className="absolute top-3 right-3 z-10">
        <MapToolbar
          hasFocus={Boolean(activeState?.focus)}
          districtLabelsVisible={districtLabelsVisible}
          basemapVisible={basemapVisible}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onFocusState={handleFocusState}
          onResetOverview={handleResetOverview}
          onToggleLabels={() =>
            setLabelOverride({ stateId: activeStateId, visible: !districtLabelsVisible })
          }
          onToggleBasemap={() => setBasemapVisible((v) => !v)}
        />
      </div>

      {/* Bottom-Left Legend */}
      {activeState && activeState.legend.length > 0 && (
        <div className="absolute bottom-3 left-3 z-10">
          <MapLegend items={activeState.legend} />
        </div>
      )}

      {/* Bottom-Right Hover Readout */}
      {hoveredDistrict && (
        <div className="absolute bottom-3 right-3 z-10 pointer-events-none max-w-xs">
          <div className="bg-[#0B121E]/95 border border-amber-500/50 px-3 py-2 rounded-none shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-bold text-slate-100">
                {hoveredDistrict.nameHindi} ({hoveredDistrict.name})
              </span>
              <span className="text-[10px] font-mono uppercase text-amber-400">
                {hoveredDistrict.division}
              </span>
            </div>
            {hoveredNote && (
              <p className="text-xs text-slate-300 mt-1 border-t border-[#1E2B3D] pt-1">
                {hoveredNote}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
