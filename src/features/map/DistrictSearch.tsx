'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin } from 'lucide-react';
import { RAJASTHAN_41_DISTRICTS, DistrictInfo } from '@/data/districts41';
import { useMapStore } from '@/stores/mapStore';

export default function DistrictSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const setSelectedDistrict = useMapStore((s) => s.setSelectedDistrict);
  const setViewport = useMapStore((s) => s.setViewport);

  const q = query.trim().toLowerCase();
  const results = q === ''
    ? []
    : RAJASTHAN_41_DISTRICTS.filter((d) =>
        d.name.toLowerCase().includes(q) ||
        d.nameHindi.includes(q) ||
        d.division.toLowerCase().includes(q) ||
        d.headquarters.toLowerCase().includes(q)
      ).slice(0, 7);

  const handleSelect = (district: DistrictInfo) => {
    setSelectedDistrict(district);
    setViewport({
      center: district.center,
      zoom: 8.5
    });
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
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
    <div ref={containerRef} className="relative w-full max-w-xs sm:max-w-sm">
      <div className="relative flex items-center">
        <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="जिला खोजें / Search District (e.g. ब्यावर, Kotputli)..."
          className="w-full pl-9 pr-8 py-2 bg-[#101A29]/90 backdrop-blur-md border border-[#34445A] hover:border-slate-500 rounded-full text-xs text-[#F8FAFC] placeholder:text-[#A9B8CB] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/50 focus:border-[#F59E0B] transition-all shadow-xl"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 text-[#A9B8CB] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-[#101A29]/95 backdrop-blur-xl border border-[#34445A] rounded-2xl shadow-2xl overflow-hidden py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
          {results.map((item, idx) => (
            <button
              key={item.slug}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => setSelectedIndex(idx)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left transition-colors ${
                selectedIndex === idx ? 'bg-[#172235] text-white' : 'text-slate-200 hover:bg-[#172235]/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#F8FAFC] flex items-center gap-1.5">
                    <span>{item.nameHindi}</span>
                    <span className="text-slate-400 font-normal">({item.name})</span>
                  </div>
                  <div className="text-[10px] text-[#A9B8CB]">
                    मुख्यालय: {item.headquarters}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-medium tracking-wide px-2 py-0.5 rounded-full bg-[#172235] text-[#A9B8CB] border border-[#34445A]">
                {item.division} संभाग
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
