'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapStore } from '@/stores/mapStore';
import { GeographicFeature } from '@/types/gis';

// 100% Free, Zero-API-Key Cartographic Dark Style
const CARTOGRAPHIC_DARK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    'esri-dark-basemap': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
      ],
      tileSize: 256,
      attribution: 'Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': '#090d16'
      }
    },
    {
      id: 'esri-basemap-layer',
      type: 'raster',
      source: 'esri-dark-basemap',
      minzoom: 0,
      maxzoom: 16,
      paint: {
        'raster-opacity': 0.75
      }
    }
  ]
};

export default function MapContainer() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Store bindings
  const center = useMapStore((s) => s.center);
  const zoom = useMapStore((s) => s.zoom);
  const pitch = useMapStore((s) => s.pitch);
  const bearing = useMapStore((s) => s.bearing);
  const activeLayers = useMapStore((s) => s.activeLayers);
  const mapMode = useMapStore((s) => s.mapMode);
  const selectedFeature = useMapStore((s) => s.selectedFeature);
  const quiz = useMapStore((s) => s.quiz);
  const districtCountModel = useMapStore((s) => s.districtCountModel);

  const setSelectedFeature = useMapStore((s) => s.setSelectedFeature);
  const setHoveredFeature = useMapStore((s) => s.setHoveredFeature);
  const submitQuizAnswer = useMapStore((s) => s.submitQuizAnswer);
  const setViewport = useMapStore((s) => s.setViewport);

  const quizRef = useRef(quiz);
  quizRef.current = quiz;

  const mapModeRef = useRef(mapMode);
  mapModeRef.current = mapMode;

  // Initialize MapLibre GL
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    console.log('[MapContainer] Initializing MapLibre instance...');

    // Guarantee MapLibre worker resolves to local bundled public worker script
    if (typeof window !== 'undefined') {
      try {
        maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');
      } catch (err) {
        console.warn('[MapContainer] Could not set worker URL:', err);
      }
    }

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: CARTOGRAPHIC_DARK_STYLE,
      center: center,
      zoom: zoom,
      pitch: pitch,
      bearing: bearing,
      minZoom: 5.5,
      maxZoom: 18,
      // Restrict navigation strictly to Rajasthan state boundaries
      maxBounds: [
        [68.0, 22.5], // Southwest [lng, lat]
        [79.0, 31.0]  // Northeast [lng, lat]
      ]
    });

    mapRef.current = map;

    // Automatic container resize watcher
    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(mapContainerRef.current);

    setTimeout(() => {
      map.resize();
    }, 150);

    map.on('error', (e) => {
      console.warn('[MapLibre Warning]', e);
    });

    map.on('load', async () => {
      console.log('[MapContainer] Map style loaded, fetching GeoJSON sources...');
      try {
        // 1. Fetch Districts GeoJSON (Our owned 41-district or 33-district dataset)
        const distUrl = districtCountModel === '33'
          ? '/data/rajasthan/administrative/districts-high.geojson'
          : '/data/rajasthan/administrative/districts-41.geojson';
        const distRes = await fetch(distUrl);
        const distData = await distRes.json();
        map.addSource('districts-source', {
          type: 'geojson',
          data: distData,
          generateId: true
        });

        // 2. Fetch Divisions GeoJSON
        const divRes = await fetch('/data/rajasthan/administrative/divisions.geojson');
        const divData = await divRes.json();
        map.addSource('divisions-source', {
          type: 'geojson',
          data: divData,
          generateId: true
        });

        // 3. Fetch Rivers GeoJSON
        const rivRes = await fetch('/data/rajasthan/hydrology/rivers.geojson');
        const rivData = await rivRes.json();
        map.addSource('rivers-source', {
          type: 'geojson',
          data: rivData,
          generateId: true
        });

        // 4. Fetch Dams GeoJSON
        const damRes = await fetch('/data/rajasthan/hydrology/dams.geojson');
        const damData = await damRes.json();
        map.addSource('dams-source', {
          type: 'geojson',
          data: damData,
          generateId: true
        });

        // 5. Fetch Peaks GeoJSON
        const peakRes = await fetch('/data/rajasthan/physical/peaks.geojson');
        const peakData = await peakRes.json();
        map.addSource('peaks-source', {
          type: 'geojson',
          data: peakData,
          generateId: true
        });

        // 6. Fetch Forts GeoJSON
        const fortRes = await fetch('/data/rajasthan/history/forts.geojson');
        const fortData = await fortRes.json();
        map.addSource('forts-source', {
          type: 'geojson',
          data: fortData,
          generateId: true
        });

        // 7. Fetch Saints & Shrines GeoJSON
        const saintRes = await fetch('/data/rajasthan/history/saints.geojson');
        const saintData = await saintRes.json();
        map.addSource('saints-source', {
          type: 'geojson',
          data: saintData,
          generateId: true
        });

        // 8. Fetch Livestock Institutes & Breeding Centers GeoJSON
        const liveRes = await fetch('/data/rajasthan/economy/livestock_institutes.geojson');
        const liveData = await liveRes.json();
        map.addSource('livestock-source', {
          type: 'geojson',
          data: liveData,
          generateId: true
        });

        // --- ADD VECTOR LAYERS ---

        // A. Districts Fill Layer
        map.addLayer({
          id: 'districts-fill',
          type: 'fill',
          source: 'districts-source',
          paint: {
            'fill-color': [
              'case',
              ['boolean', ['feature-state', 'selected'], false],
              '#f59e0b', // Selected: warm amber
              ['boolean', ['feature-state', 'quizCorrect'], false],
              '#10b981', // Quiz correct: emerald
              ['boolean', ['feature-state', 'quizWrong'], false],
              '#ef4444', // Quiz wrong: red
              ['boolean', ['feature-state', 'hover'], false],
              '#334155', // Hover: slate-700
              '#131c2e'  // Default: dark slate navy
            ],
            'fill-opacity': [
              'case',
              ['boolean', ['feature-state', 'selected'], false],
              0.85,
              ['boolean', ['feature-state', 'quizCorrect'], false],
              0.85,
              ['boolean', ['feature-state', 'hover'], false],
              0.75,
              0.65
            ]
          }
        });

        // B. Districts Boundary Outline
        map.addLayer({
          id: 'districts-stroke',
          type: 'line',
          source: 'districts-source',
          paint: {
            'line-color': [
              'case',
              ['boolean', ['feature-state', 'selected'], false],
              '#fbbf24',
              ['boolean', ['feature-state', 'hover'], false],
              '#cbd5e1',
              '#475569'
            ],
            'line-width': [
              'case',
              ['boolean', ['feature-state', 'selected'], false],
              2.5,
              ['boolean', ['feature-state', 'hover'], false],
              2.0,
              1.2
            ]
          }
        });

        // C. Divisions Boundary (Dashed Amber)
        map.addLayer({
          id: 'divisions-stroke',
          type: 'line',
          source: 'divisions-source',
          paint: {
            'line-color': '#f59e0b',
            'line-width': 2.5,
            'line-dasharray': [3, 2],
            'line-opacity': 0.85
          }
        });

        // D. Rivers Casing & Line
        map.addLayer({
          id: 'rivers-casing',
          type: 'line',
          source: 'rivers-source',
          paint: {
            'line-color': '#0284c7',
            'line-width': 5.5,
            'line-opacity': 0.5
          }
        });
        map.addLayer({
          id: 'rivers-line',
          type: 'line',
          source: 'rivers-source',
          paint: {
            'line-color': '#38bdf8',
            'line-width': 3,
            'line-opacity': 0.95
          }
        });

        // E. Dams Layer
        map.addLayer({
          id: 'dams-circle',
          type: 'circle',
          source: 'dams-source',
          paint: {
            'circle-radius': 7,
            'circle-color': '#06b6d4',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2
          }
        });

        // F. Peaks Layer
        map.addLayer({
          id: 'peaks-circle',
          type: 'circle',
          source: 'peaks-source',
          paint: {
            'circle-radius': 7,
            'circle-color': '#f97316',
            'circle-stroke-color': '#451a03',
            'circle-stroke-width': 2
          }
        });

        // G. Forts Layer
        map.addLayer({
          id: 'forts-circle',
          type: 'circle',
          source: 'forts-source',
          paint: {
            'circle-radius': 7,
            'circle-color': '#ef4444',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2
          }
        });

        // G2. Saints & Shrines Layer (Warm Saffron Gold Points)
        map.addLayer({
          id: 'saints-circle',
          type: 'circle',
          source: 'saints-source',
          paint: {
            'circle-radius': 7.5,
            'circle-color': '#f59e0b',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
            'circle-opacity': 0.95
          }
        });

        // Saints Labels Layer
        map.addLayer({
          id: 'saints-labels',
          type: 'symbol',
          source: 'saints-source',
          minzoom: 8.0,
          layout: {
            'text-field': ['get', 'nameHindi'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 10,
            'text-offset': [0, 1.2],
            'text-anchor': 'top',
            'text-allow-overlap': false
          },
          paint: {
            'text-color': '#fef08a',
            'text-halo-color': '#78350f',
            'text-halo-width': 2
          }
        });

        // G3. Livestock Institutes & Breeding Centers Layer (Emerald / Animal Colored Points)
        map.addLayer({
          id: 'livestock-circle',
          type: 'circle',
          source: 'livestock-source',
          paint: {
            'circle-radius': 8,
            'circle-color': [
              'coalesce',
              ['get', 'color'],
              '#10b981'
            ],
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
            'circle-opacity': 0.95
          }
        });

        // Livestock Labels Layer
        map.addLayer({
          id: 'livestock-labels',
          type: 'symbol',
          source: 'livestock-source',
          minzoom: 7.5,
          layout: {
            'text-field': ['get', 'nameHindi'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 10,
            'text-offset': [0, 1.2],
            'text-anchor': 'top',
            'text-allow-overlap': false
          },
          paint: {
            'text-color': '#a7f3d0',
            'text-halo-color': '#064e3b',
            'text-halo-width': 2
          }
        });

        // H. District Labels (Devanagari Font)
        map.addLayer({
          id: 'districts-labels',
          type: 'symbol',
          source: 'districts-source',
          layout: {
            'text-field': ['get', 'nameHindi'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 11,
            'text-anchor': 'center',
            'text-allow-overlap': false
          },
          paint: {
            'text-color': '#f8fafc',
            'text-halo-color': '#090d16',
            'text-halo-width': 2
          }
        });

        setIsLoaded(true);
        console.log('[MapContainer] Map successfully loaded with all GIS layers.');
      } catch (err: unknown) {
        console.error('[MapContainer] Error loading map data:', err);
        setLoadError((err as Error).message || 'Failed to load vector layers');
      }
    });

    // Camera movement tracker
    map.on('moveend', () => {
      const c = map.getCenter();
      setViewport({
        center: [c.lng, c.lat],
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch()
      });
    });

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update camera on center, zoom, pitch change
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;
    const currentCenter = map.getCenter();

    const dist = Math.abs(currentCenter.lng - center[0]) + Math.abs(currentCenter.lat - center[1]);
    const zoomDiff = Math.abs(map.getZoom() - zoom);

    if (dist > 0.05 || zoomDiff > 0.1) {
      map.flyTo({
        center: center,
        zoom: zoom,
        pitch: pitch,
        bearing: bearing,
        duration: 1200,
        essential: true
      });
    }
  }, [center, zoom, pitch, bearing, isLoaded]);

  // Synchronize district dataset when vintage changes (41 vs 33)
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;
    const source = map.getSource('districts-source') as maplibregl.GeoJSONSource | undefined;
    if (source) {
      const distUrl = districtCountModel === '33'
        ? '/data/rajasthan/administrative/districts-high.geojson'
        : '/data/rajasthan/administrative/districts-41.geojson';
      fetch(distUrl)
        .then((res) => res.json())
        .then((data) => source.setData(data))
        .catch(console.error);
    }
  }, [districtCountModel, isLoaded]);

  // Synchronize layer visibility based on activeLayers
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    const layerMap: Record<string, string[]> = {
      districts: ['districts-fill', 'districts-stroke', 'districts-labels'],
      divisions: ['divisions-stroke'],
      rivers: ['rivers-casing', 'rivers-line'],
      dams: ['dams-circle'],
      peaks: ['peaks-circle'],
      forts: ['forts-circle'],
      saints: ['saints-circle', 'saints-labels'],
      livestock: ['livestock-circle', 'livestock-labels']
    };

    Object.entries(layerMap).forEach(([layerKey, subLayers]) => {
      const isVisible = activeLayers.includes(layerKey);
      subLayers.forEach((subLayerId) => {
        if (map.getLayer(subLayerId)) {
          if (subLayerId === 'districts-labels' && mapMode === 'QUIZ' && quiz.difficulty !== 'easy') {
            map.setLayoutProperty(subLayerId, 'visibility', 'none');
          } else {
            map.setLayoutProperty(subLayerId, 'visibility', isVisible ? 'visible' : 'none');
          }
        }
      });
    });
  }, [activeLayers, mapMode, quiz.difficulty, isLoaded]);

  // Interaction handlers (Hover & Click)
  const hoveredIdRef = useRef<string | number | null>(null);

  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    const onMouseMove = (e: maplibregl.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['districts-fill', 'dams-circle', 'peaks-circle', 'forts-circle', 'saints-circle', 'livestock-circle', 'rivers-line']
      });

      if (features.length > 0) {
        map.getCanvas().style.cursor = 'pointer';
        const topFeat = features[0];

        if (hoveredIdRef.current !== null && hoveredIdRef.current !== topFeat.id) {
          map.setFeatureState(
            { source: 'districts-source', id: hoveredIdRef.current },
            { hover: false }
          );
        }

        if (topFeat.source === 'districts-source' && topFeat.id !== undefined) {
          hoveredIdRef.current = topFeat.id;
          map.setFeatureState(
            { source: 'districts-source', id: topFeat.id },
            { hover: true }
          );
        }

        setHoveredFeature(topFeat as unknown as GeographicFeature);
      } else {
        map.getCanvas().style.cursor = '';
        if (hoveredIdRef.current !== null) {
          map.setFeatureState(
            { source: 'districts-source', id: hoveredIdRef.current },
            { hover: false }
          );
          hoveredIdRef.current = null;
        }
        setHoveredFeature(null);
      }
    };

    const onClick = (e: maplibregl.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['districts-fill', 'dams-circle', 'peaks-circle', 'forts-circle', 'saints-circle', 'livestock-circle', 'rivers-line']
      });

      if (features.length === 0) return;

      const topFeat = features[0] as unknown as GeographicFeature;
      const featProps = topFeat.properties as Record<string, unknown>;
      const featId = String(featProps.id || featProps.name || '');

      if (mapModeRef.current === 'QUIZ') {
        const isCorrect = submitQuizAnswer(featId);

        if (topFeat.id !== undefined) {
          if (isCorrect) {
            map.setFeatureState(
              { source: 'districts-source', id: topFeat.id },
              { quizCorrect: true, quizWrong: false }
            );
          } else {
            map.setFeatureState(
              { source: 'districts-source', id: topFeat.id },
              { quizWrong: true }
            );
            setTimeout(() => {
              map.setFeatureState(
                { source: 'districts-source', id: topFeat.id },
                { quizWrong: false }
              );
            }, 800);
          }
        }
      } else {
        setSelectedFeature(topFeat);

        if (topFeat.properties.center) {
          map.flyTo({
            center: topFeat.properties.center,
            zoom: Math.max(map.getZoom(), 8.2),
            duration: 1000
          });
        } else if (topFeat.geometry && topFeat.geometry.type === 'Point') {
          const coords = (topFeat.geometry as { coordinates: [number, number] }).coordinates;
          if (coords) {
            map.flyTo({
              center: coords,
              zoom: Math.max(map.getZoom(), 10.5),
              duration: 1000
            });
          }
        }
      }
    };

    map.on('mousemove', onMouseMove);
    map.on('click', onClick);

    return () => {
      map.off('mousemove', onMouseMove);
      map.off('click', onClick);
    };
  }, [isLoaded, setSelectedFeature, setHoveredFeature, submitQuizAnswer]);

  // Synchronize selection highlight
  const prevSelectedIdRef = useRef<string | number | null>(null);
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    if (prevSelectedIdRef.current !== null) {
      map.setFeatureState(
        { source: 'districts-source', id: prevSelectedIdRef.current },
        { selected: false }
      );
      prevSelectedIdRef.current = null;
    }

    if (selectedFeature && selectedFeature.id !== undefined) {
      map.setFeatureState(
        { source: 'districts-source', id: selectedFeature.id },
        { selected: true }
      );
      prevSelectedIdRef.current = selectedFeature.id;
    }
  }, [selectedFeature, isLoaded]);

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden">
      <div 
        ref={mapContainerRef} 
        className="w-full h-full absolute inset-0"
        style={{ width: '100%', height: '100%' }}
      />

      {loadError && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 bg-rose-950/90 text-rose-200 border border-rose-800 px-4 py-2 rounded-xl text-xs backdrop-blur-md shadow-xl">
          Warning: {loadError}
        </div>
      )}
    </div>
  );
}
