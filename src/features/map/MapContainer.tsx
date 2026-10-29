'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapStore } from '@/stores/mapStore';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';

// 100% Free Cartographic Dark Style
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
        'background-color': '#080D16'
      }
    },
    {
      id: 'esri-basemap-layer',
      type: 'raster',
      source: 'esri-dark-basemap',
      minzoom: 0,
      maxzoom: 16,
      paint: {
        'raster-opacity': 0.65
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
  const labelsVisible = useMapStore((s) => s.labelsVisible);
  const activeMode = useMapStore((s) => s.activeMode);
  const selectedDistrict = useMapStore((s) => s.selectedDistrict);
  const locationQuiz = useMapStore((s) => s.locationQuiz);

  const setSelectedDistrict = useMapStore((s) => s.setSelectedDistrict);
  const setHoveredDistrictSlug = useMapStore((s) => s.setHoveredDistrictSlug);
  const submitLocationQuizAnswer = useMapStore((s) => s.submitLocationQuizAnswer);
  const setViewport = useMapStore((s) => s.setViewport);

  const activeModeRef = useRef(activeMode);
  activeModeRef.current = activeMode;

  const locationQuizRef = useRef(locationQuiz);
  locationQuizRef.current = locationQuiz;

  // Initialize MapLibre GL
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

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
      maxZoom: 14,
      maxBounds: [
        [68.0, 22.5], // Southwest [lng, lat]
        [79.0, 31.0]  // Northeast [lng, lat]
      ]
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(mapContainerRef.current);

    map.on('load', async () => {
      try {
        // Load canonical, minified 41-district GeoJSON
        const distRes = await fetch('/data/rajasthan/districts-41.min.geojson');
        if (!distRes.ok) throw new Error('Failed to fetch districts dataset');
        const distData = await distRes.json();

        map.addSource('districts-41-source', {
          type: 'geojson',
          data: distData,
          generateId: true
        });

        // 1. Polygon Fill Layer
        map.addLayer({
          id: 'districts-fill',
          type: 'fill',
          source: 'districts-41-source',
          paint: {
            'fill-color': [
              'case',
              ['boolean', ['feature-state', 'quizCorrect'], false],
              '#22C55E', // Correct: Emerald Green
              ['boolean', ['feature-state', 'quizWrong'], false],
              '#EF4444', // Wrong: Red Flash
              ['boolean', ['feature-state', 'selected'], false],
              '#F59E0B', // Selected: Radiant Amber
              ['boolean', ['feature-state', 'hover'], false],
              '#1E2E44', // Hover: Lighter Navy Slate
              '#101A29'  // Default: Dark Obsidian Surface
            ],
            'fill-opacity': [
              'case',
              ['boolean', ['feature-state', 'selected'], false],
              0.88,
              ['boolean', ['feature-state', 'quizCorrect'], false],
              0.85,
              ['boolean', ['feature-state', 'hover'], false],
              0.80,
              0.72
            ]
          }
        });

        // 2. Crisp Boundary Stroke Layer
        map.addLayer({
          id: 'districts-stroke',
          type: 'line',
          source: 'districts-41-source',
          paint: {
            'line-color': [
              'case',
              ['boolean', ['feature-state', 'selected'], false],
              '#FDE68A', // Amber-200 highlight
              ['boolean', ['feature-state', 'quizCorrect'], false],
              '#86EFAC', // Green highlight
              ['boolean', ['feature-state', 'hover'], false],
              '#94A3B8', // Slate-400
              '#34445A'  // Default subtle border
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

        // 3. Bilingual Labels Layer (Hindi + English)
        map.addLayer({
          id: 'districts-labels',
          type: 'symbol',
          source: 'districts-41-source',
          layout: {
            'text-field': ['concat', ['get', 'nameHindi'], '\n', ['get', 'name']],
            'text-font': ['Noto Sans Regular'],
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              6, 9.5,
              8, 12,
              11, 14
            ],
            'text-anchor': 'center',
            'text-allow-overlap': false,
            'visibility': 'visible'
          },
          paint: {
            'text-color': '#F8FAFC',
            'text-halo-color': '#080D16',
            'text-halo-width': 2.5,
            'text-halo-blur': 0.5
          }
        });

        setIsLoaded(true);
      } catch (err: unknown) {
        console.error('[MapContainer] Load Error:', err);
        setLoadError((err as Error).message || 'Failed to load vector map');
      }
    });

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

  // Sync label visibility
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;
    if (map.getLayer('districts-labels')) {
      map.setLayoutProperty('districts-labels', 'visibility', labelsVisible ? 'visible' : 'none');
    }
  }, [labelsVisible, isLoaded]);

  // Sync camera when center/zoom changes externally
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;
    const currentCenter = map.getCenter();
    const dist = Math.abs(currentCenter.lng - center[0]) + Math.abs(currentCenter.lat - center[1]);
    const zoomDiff = Math.abs(map.getZoom() - zoom);

    if (dist > 0.05 || zoomDiff > 0.1) {
      map.flyTo({
        center,
        zoom,
        pitch,
        bearing,
        duration: 900,
        essential: true
      });
    }
  }, [center, zoom, pitch, bearing, isLoaded]);

  // Hover and Click Handlers
  const hoveredIdRef = useRef<string | number | null>(null);

  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    const onMouseMove = (e: maplibregl.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['districts-fill'] });

      if (features.length > 0) {
        map.getCanvas().style.cursor = 'pointer';
        const feat = features[0];

        if (hoveredIdRef.current !== null && hoveredIdRef.current !== feat.id) {
          map.setFeatureState(
            { source: 'districts-41-source', id: hoveredIdRef.current },
            { hover: false }
          );
        }

        if (feat.id !== undefined) {
          hoveredIdRef.current = feat.id;
          map.setFeatureState(
            { source: 'districts-41-source', id: feat.id },
            { hover: true }
          );
        }

        const slug = feat.properties?.slug as string | undefined;
        if (slug) setHoveredDistrictSlug(slug);
      } else {
        map.getCanvas().style.cursor = '';
        if (hoveredIdRef.current !== null) {
          map.setFeatureState(
            { source: 'districts-41-source', id: hoveredIdRef.current },
            { hover: false }
          );
          hoveredIdRef.current = null;
        }
        setHoveredDistrictSlug(null);
      }
    };

    const onClick = (e: maplibregl.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['districts-fill'] });
      if (features.length === 0) return;

      const feat = features[0];
      const slug = (feat.properties?.slug || feat.properties?.id || '') as string;
      const district = DISTRICTS_BY_SLUG[slug];

      if (activeModeRef.current === 'quiz') {
        const isCorrect = submitLocationQuizAnswer(slug);

        if (feat.id !== undefined) {
          if (isCorrect) {
            map.setFeatureState(
              { source: 'districts-41-source', id: feat.id },
              { quizCorrect: true, quizWrong: false }
            );
          } else {
            map.setFeatureState(
              { source: 'districts-41-source', id: feat.id },
              { quizWrong: true }
            );
            setTimeout(() => {
              if (mapRef.current && feat.id !== undefined) {
                mapRef.current.setFeatureState(
                  { source: 'districts-41-source', id: feat.id },
                  { quizWrong: false }
                );
              }
            }, 850);
          }
        }
      } else {
        // Explore Mode
        if (district) {
          setSelectedDistrict(district);
          map.flyTo({
            center: district.center,
            zoom: Math.max(map.getZoom(), 8.2),
            duration: 800,
            essential: true
          });
        }
      }
    };

    map.on('mousemove', onMouseMove);
    map.on('click', onClick);

    return () => {
      map.off('mousemove', onMouseMove);
      map.off('click', onClick);
    };
  }, [isLoaded, setSelectedDistrict, setHoveredDistrictSlug, submitLocationQuizAnswer]);

  // Synchronize selection highlight
  const prevSelectedIdRef = useRef<string | number | null>(null);
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    if (prevSelectedIdRef.current !== null) {
      map.setFeatureState(
        { source: 'districts-41-source', id: prevSelectedIdRef.current },
        { selected: false }
      );
      prevSelectedIdRef.current = null;
    }

    if (selectedDistrict) {
      // Find matching feature by slug
      const features = map.querySourceFeatures('districts-41-source', {
        filter: ['==', ['get', 'slug'], selectedDistrict.slug]
      });

      if (features.length > 0 && features[0].id !== undefined) {
        map.setFeatureState(
          { source: 'districts-41-source', id: features[0].id },
          { selected: true }
        );
        prevSelectedIdRef.current = features[0].id;
      }
    }
  }, [selectedDistrict, isLoaded]);

  // Reset quiz polygons styling when quiz is re-started
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    if (locationQuiz.status === 'in_progress' && locationQuiz.questionIndex === 1) {
      // Clean previous quiz states
      const features = map.querySourceFeatures('districts-41-source');
      features.forEach((f) => {
        if (f.id !== undefined) {
          map.setFeatureState(
            { source: 'districts-41-source', id: f.id },
            { quizCorrect: false, quizWrong: false }
          );
        }
      });
    }
  }, [locationQuiz.status, locationQuiz.questionIndex, isLoaded]);

  return (
    <div className="relative w-full h-full bg-[#080D16] overflow-hidden select-none">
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
