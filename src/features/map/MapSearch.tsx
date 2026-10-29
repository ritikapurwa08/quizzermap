'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useMapStore } from '@/stores/mapStore';
import { Search, X, MapPin, Compass, Shield, Mountain } from 'lucide-react';
import { GeographicFeature } from '@/types/gis';

interface SearchItem {
  id: string;
  name: string;
  nameHindi: string;
  type: string;
  category: string;
  center: [number, number];
  zoom: number;
  properties: Record<string, unknown>;
}

export default function MapSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [allItems, setAllItems] = useState<SearchItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const setSelectedFeature = useMapStore((s) => s.setSelectedFeature);
  const setViewport = useMapStore((s) => s.setViewport);

  // Load searchable items from GeoJSON files on mount
  useEffect(() => {
    async function loadIndex() {
      const items: SearchItem[] = [];

      try {
        // 1. Districts
        const distRes = await fetch('/data/rajasthan/administrative/districts.geojson');
        if (distRes.ok) {
          const distData = await distRes.json();
          distData.features?.forEach((f: { id?: string; properties: Record<string, unknown> }) => {
            const center = f.properties?.center as [number, number] | undefined;
            if (center) {
              items.push({
                id: String(f.properties.id || f.id || ''),
                name: String(f.properties.name || ''),
                nameHindi: String(f.properties.nameHindi || f.properties.name || ''),
                type: 'District (जिला)',
                category: 'Administrative',
                center,
                zoom: 8.5,
                properties: f.properties
              });
            }
          });
        }

        // 2. Rivers
        const rivRes = await fetch('/data/rajasthan/hydrology/rivers.geojson');
        if (rivRes.ok) {
          const rivData = await rivRes.json();
          rivData.features?.forEach((f: { id?: string; properties: Record<string, unknown>; geometry?: { coordinates?: [number, number][] } }) => {
            const coords = f.geometry?.coordinates;
            const midCoord = coords ? coords[Math.floor(coords.length / 2)] : [75.0, 25.0];
            items.push({
              id: String(f.properties.id || f.id || ''),
              name: String(f.properties.name || ''),
              nameHindi: String(f.properties.nameHindi || f.properties.name || ''),
              type: 'River (नदी)',
              category: 'Hydrology',
              center: midCoord as [number, number],
              zoom: 8.0,
              properties: f.properties
            });
          });
        }

        // 3. Dams
        const damRes = await fetch('/data/rajasthan/hydrology/dams.geojson');
        if (damRes.ok) {
          const damData = await damRes.json();
          damData.features?.forEach((f: { id?: string; properties: Record<string, unknown>; geometry?: { coordinates?: [number, number] } }) => {
            items.push({
              id: String(f.properties.id || f.id || ''),
              name: String(f.properties.name || ''),
              nameHindi: String(f.properties.nameHindi || f.properties.name || ''),
              type: 'Dam (बांध)',
              category: 'Hydrology',
              center: (f.geometry?.coordinates || [75.0, 25.0]) as [number, number],
              zoom: 10.0,
              properties: f.properties
            });
          });
        }

        // 4. Peaks
        const peakRes = await fetch('/data/rajasthan/physical/peaks.geojson');
        if (peakRes.ok) {
          const peakData = await peakRes.json();
          peakData.features?.forEach((f: { id?: string; properties: Record<string, unknown>; geometry?: { coordinates?: [number, number] } }) => {
            items.push({
              id: String(f.properties.id || f.id || ''),
              name: String(f.properties.name || ''),
              nameHindi: String(f.properties.nameHindi || f.properties.name || ''),
              type: 'Peak (पर्वत शिखर)',
              category: 'Physical',
              center: (f.geometry?.coordinates || [73.0, 25.0]) as [number, number],
              zoom: 10.5,
              properties: f.properties
            });
          });
        }

        // 5. Forts
        const fortRes = await fetch('/data/rajasthan/history/forts.geojson');
        if (fortRes.ok) {
          const fortData = await fortRes.json();
          fortData.features?.forEach((f: { id?: string; properties: Record<string, unknown>; geometry?: { coordinates?: [number, number] } }) => {
            items.push({
              id: String(f.properties.id || f.id || ''),
              name: String(f.properties.name || ''),
              nameHindi: String(f.properties.nameHindi || f.properties.name || ''),
              type: 'Fort (दुर्ग)',
              category: 'History',
              center: (f.geometry?.coordinates || [74.0, 25.0]) as [number, number],
              zoom: 11.0,
              properties: f.properties
            });
          });
        }

        // 6. Blocks from search_index.json
        const searchIndexRes = await fetch('/data/rajasthan/search_index.json');
        if (searchIndexRes.ok) {
          const searchData = await searchIndexRes.json();
          searchData.forEach((item: { type: string; name: string; district?: string; district_slug?: string; center?: [number, number] }) => {
            if (item.type === 'block') {
              items.push({
                id: `block-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
                name: `${item.name} Block`,
                nameHindi: `${item.name} ब्लॉक (${item.district || ''})`,
                type: 'Block (ब्लॉक/तहसील)',
                category: 'Administrative',
                center: item.center || [74.2, 26.5],
                zoom: 10.0,
                properties: { ...item, type: 'block' }
              });
            }
          });
        }

        // 7. Livestock Centers & Institutes
        const liveRes = await fetch('/data/rajasthan/economy/livestock_institutes.geojson');
        if (liveRes.ok) {
          const liveData = await liveRes.json();
          liveData.features?.forEach((f: { id?: string; properties: Record<string, unknown>; geometry?: { coordinates?: [number, number] } }) => {
            items.push({
              id: String(f.properties.id || f.id || ''),
              name: String(f.properties.name || ''),
              nameHindi: String(f.properties.nameHindi || f.properties.name || ''),
              type: 'Livestock (पशु संपदा केंद्र)',
              category: 'Economy',
              center: (f.geometry?.coordinates || [74.2, 26.5]) as [number, number],
              zoom: 11.0,
              properties: f.properties
            });
          });
        }

        setAllItems(items);
      } catch (err) {
        console.error('Failed to load search index:', err);
      }
    }

    loadIndex();
  }, []);

  // Filter matching results
  const filtered = query.trim() === ''
    ? []
    : allItems.filter(
        (item) =>
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.nameHindi.includes(query) ||
          item.type.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8);

  const handleSelect = (item: SearchItem) => {
    setQuery('');
    setIsOpen(false);

    // Fly camera to feature
    setViewport({
      center: item.center,
      zoom: item.zoom
    });

    // Select feature
    setSelectedFeature({
      type: 'Feature',
      id: item.id,
      geometry: { type: 'Point', coordinates: item.center },
      properties: item.properties
    } as unknown as GeographicFeature);
  };

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative z-30 w-72 sm:w-80">
      <div className="relative flex items-center">
        <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search Kota, Chambal, Guru Shikhar..."
          className="w-full pl-9 pr-8 py-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-full text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all shadow-xl"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && filtered.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden py-1">
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => handleSelect(item)}
              className="w-full flex items-center justify-between px-3.5 py-2 hover:bg-slate-800/80 text-left transition-colors"
            >
              <div>
                <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                  {item.category === 'Administrative' && <MapPin className="w-3 h-3 text-amber-500" />}
                  {item.category === 'Hydrology' && <Compass className="w-3 h-3 text-sky-400" />}
                  {item.category === 'Physical' && <Mountain className="w-3 h-3 text-amber-600" />}
                  {item.category === 'History' && <Shield className="w-3 h-3 text-rose-500" />}
                  {item.nameHindi} ({item.name})
                </div>
                <div className="text-[10px] text-slate-400">{item.type}</div>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                {item.category}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
