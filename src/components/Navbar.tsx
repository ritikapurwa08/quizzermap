"use client";

import React, { useState } from "react";
import { GameMode } from "@/types/gk";
import { Button } from "@/components/ui/button";
import {
  Compass,
  Zap,
  Search,
  Volume2,
  VolumeX,
  Sparkles,
  LayoutGrid,
  X,
} from "lucide-react";

interface NavbarProps {
  mode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  districtNames: string[];
  onSearchSelectDistrict: (districtName: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenTopicModal: () => void;
  currentTopicTitle: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  onSelectMode,
  districtNames,
  onSearchSelectDistrict,
  isMuted,
  onToggleMute,
  onOpenTopicModal,
  currentTopicTitle,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredDistricts = districtNames.filter((d) =>
    d.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (d: string) => {
    onSearchSelectDistrict(d);
    setSearchQuery("");
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative z-[1100] w-full bg-slate-900/95 backdrop-blur-xl border-b border-amber-500/20 px-3 sm:px-4 py-2 text-slate-100 flex items-center justify-between gap-2 sm:gap-4">
      {/* Brand Logo & Title */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950" />
        </div>
        <div>
          <h1 className="text-sm sm:text-base font-black tracking-wide bg-gradient-to-r from-amber-300 via-amber-200 to-yellow-400 bg-clip-text text-transparent">
            Rajasthan GK Map
          </h1>
          <p className="text-[10px] sm:text-[11px] text-slate-400 hidden sm:block">
            41-जिला मानचित्र क्विज़ व सामान्य ज्ञान
          </p>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center bg-slate-800/80 p-0.5 rounded-xl border border-slate-700/80">
        <Button
          variant={mode === "quiz" ? "default" : "ghost"}
          size="sm"
          onClick={() => onSelectMode("quiz")}
          className="h-7 sm:h-8 gap-1 px-2.5 sm:px-3 text-[11px] sm:text-xs"
        >
          <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
          <span>क्विज़</span>
        </Button>

        <Button
          variant={mode === "explore" ? "default" : "ghost"}
          size="sm"
          onClick={() => onSelectMode("explore")}
          className="h-7 sm:h-8 gap-1 px-2.5 sm:px-3 text-[11px] sm:text-xs"
        >
          <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>अध्ययन</span>
        </Button>

        <Button
          variant={mode === "video" ? "default" : "ghost"}
          size="sm"
          onClick={() => onSelectMode("video")}
          className={`h-7 sm:h-8 gap-1 px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold transition-all ${
            mode === "video"
              ? "bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-md shadow-rose-500/20"
              : "text-amber-300 hover:text-amber-200 hover:bg-amber-500/10"
          }`}
        >
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 animate-pulse" />
          <span>वीडियो क्लास</span>
        </Button>
      </div>

      {/* Center Topic Selector Button (When in Quiz mode) */}
      {mode === "quiz" && (
        <Button
          variant="amberOutline"
          size="sm"
          onClick={onOpenTopicModal}
          className="hidden md:flex gap-1.5 h-8 text-xs font-semibold max-w-[220px] truncate"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span className="truncate">{currentTopicTitle}</span>
        </Button>
      )}

      {/* Right Tools: District Search & Sound */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* District Search (Desktop/Tablet) */}
        <div className="relative hidden md:block w-40 lg:w-52">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDropdownOpen(true);
            }}
            onFocus={() => setDropdownOpen(true)}
            placeholder="जिला खोजें..."
            className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-8 pr-3 py-1 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />

          {dropdownOpen && searchQuery.trim() && (
            <div className="absolute top-full mt-2 w-full max-h-56 overflow-y-auto bg-slate-900 border border-amber-500/30 rounded-xl shadow-2xl z-50">
              {filteredDistricts.length === 0 ? (
                <div className="p-3 text-xs text-slate-400">कोई जिला नहीं मिला</div>
              ) : (
                filteredDistricts.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleSelect(d)}
                    className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-amber-500/20 hover:text-amber-300 border-b border-slate-800 last:border-0 cursor-pointer"
                  >
                    📍 {d}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Topic Selector Icon Button for Mobile */}
        {mode === "quiz" && (
          <Button
            variant="amberOutline"
            size="icon"
            onClick={onOpenTopicModal}
            title="विषय चुनें (Pick Quiz Topic)"
            className="md:hidden h-8 w-8"
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
        )}

        {/* Audio Mute/Unmute Button */}
        <Button
          variant={isMuted ? "outline" : "amberOutline"}
          size="icon"
          onClick={onToggleMute}
          title={isMuted ? "ध्वनि चालू करें" : "ध्वनि बंद करें"}
          className="h-8 w-8"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
        </Button>

        {/* Mobile Search Toggle */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden h-8 w-8 text-slate-300"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      {/* Mobile Search Dropdown Bar */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-slate-900/98 border-b border-slate-800 p-3 flex flex-col gap-2 z-50 md:hidden animate-in slide-in-from-top-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="जिला खोजें (जैसे: Jaipur, Jodhpur)..."
              autoFocus
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {searchQuery.trim() && (
            <div className="max-h-48 overflow-y-auto bg-slate-800/90 rounded-xl border border-slate-700">
              {filteredDistricts.slice(0, 10).map((d) => (
                <button
                  key={d}
                  onClick={() => handleSelect(d)}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 border-b border-slate-700/60 last:border-0 hover:bg-amber-500/20"
                >
                  📍 {d}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
