"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  RajasthanMapData,
} from "@/types/gk";
import {
  RIVERS_DATA,
  SOILS_DATA,
  TOP_30_PEAKS,
  CENTRAL_ARAVALI_PEAKS,
  MAJOR_PLATEAUS,
  MASTER_TRICK_STORY,
  RiverData,
  SoilData,
  PeakData,
} from "@/data/videoStudyData";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  SkipForward,
  SkipBack,
  Sparkles,
  BookOpen,
  Waves,
  Layers,
  Mountain,
  MapPin,
  ChevronRight,
  Info,
  CheckCircle2,
  Award,
  Zap,
  Flame,
  Download,
  Film,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoStudioProps {
  mapData: RajasthanMapData | null;
  onClose?: () => void;
}

type ActiveChapter = "rivers" | "soils" | "peaks";

export const VideoStudio: React.FC<VideoStudioProps> = ({ mapData: propMapData }) => {
  const [internalMapData, setInternalMapData] = useState<RajasthanMapData | null>(propMapData);

  useEffect(() => {
    if (!internalMapData) {
      fetch("/data/rajasthan_41_map.json")
        .then((res) => res.json())
        .then((data: RajasthanMapData) => setInternalMapData(data))
        .catch((err) => console.error("Error loading map data in VideoStudio:", err));
    }
  }, [internalMapData]);

  const mapData = propMapData || internalMapData;

  // Navigation & Chapter State
  const [activeChapter, setActiveChapter] = useState<ActiveChapter>("rivers");

  // Chapter 1: Rivers State
  const [currentRiverIndex, setCurrentRiverIndex] = useState<number>(0);
  const [riverSystemFilter, setRiverSystemFilter] = useState<"all" | "arabian" | "inland" | "bengal">("all");

  // Chapter 2: Soils State
  const [currentSoilIndex, setCurrentSoilIndex] = useState<number>(0);

  // Chapter 3: Peaks State
  const [currentPeakIndex, setCurrentPeakIndex] = useState<number>(0);
  const [peakRangeFilter, setPeakRangeFilter] = useState<"all" | "southern" | "central" | "northern" | "jalore" | "plateaus">("all");
  const [activePlateauIndex, setActivePlateauIndex] = useState<number>(0);

  // Playback & Video State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [slideProgress, setSlideProgress] = useState<number>(0); // 0 to 100%
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [notesDrawerOpen, setNotesDrawerOpen] = useState<boolean>(false);
  const [viewType, setViewType] = useState<"interactive" | "mp4">("interactive");

  // Map Pan/Zoom for Cinema focus
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [mapPan, setMapPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // References
  const containerRef = useRef<HTMLDivElement>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Filtered lists
  const filteredRivers = RIVERS_DATA.filter((r) =>
    riverSystemFilter === "all" ? true : r.system === riverSystemFilter
  );

  const activeRiver: RiverData = filteredRivers[currentRiverIndex % filteredRivers.length] || filteredRivers[0];
  const activeSoil: SoilData = SOILS_DATA[currentSoilIndex % SOILS_DATA.length] || SOILS_DATA[0];

  const allPeaksCombined = [...TOP_30_PEAKS, ...CENTRAL_ARAVALI_PEAKS];
  const filteredPeaks = allPeaksCombined.filter((p) => {
    if (peakRangeFilter === "all") return p.rank <= 30;
    if (peakRangeFilter === "southern") return p.range === "दक्षिणी अरावली";
    if (peakRangeFilter === "central") return p.range === "मध्य अरावली";
    if (peakRangeFilter === "northern") return p.range === "उत्तरी अरावली";
    if (peakRangeFilter === "jalore") return p.range === "जालौर भाकर";
    return true;
  });

  const activePeak: PeakData = filteredPeaks[currentPeakIndex % filteredPeaks.length] || filteredPeaks[0];

  // Helper: Text to Speech
  const speakText = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = playbackSpeed;
      utterance.pitch = 1.0;

      // Try finding a Hindi voice
      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find(
        (v) => v.lang.startsWith("hi") || v.name.toLowerCase().includes("hindi") || v.lang.includes("IN")
      );
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }

      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled, playbackSpeed]
  );

  // Auto-focus map camera based on active topic
  useEffect(() => {
    if (activeChapter === "rivers" && activeRiver) {
      // Gentle center pan based on origin
      const originX = activeRiver.origin.coords[0];
      const originY = activeRiver.origin.coords[1];
      const targetPanX = Math.max(-150, Math.min(150, (540 - originX) * 0.35));
      const targetPanY = Math.max(-150, Math.min(150, (503 - originY) * 0.35));
      setMapPan({ x: targetPanX, y: targetPanY });
      setMapZoom(1.1);
    } else if (activeChapter === "peaks" && activePeak && peakRangeFilter !== "plateaus") {
      const peakX = activePeak.coords[0];
      const peakY = activePeak.coords[1];
      const targetPanX = Math.max(-200, Math.min(200, (540 - peakX) * 0.6));
      const targetPanY = Math.max(-200, Math.min(200, (503 - peakY) * 0.6));
      setMapPan({ x: targetPanX, y: targetPanY });
      setMapZoom(1.3);
    } else {
      setMapPan({ x: 0, y: 0 });
      setMapZoom(1.0);
    }
  }, [activeChapter, currentRiverIndex, currentPeakIndex, peakRangeFilter, activeRiver, activePeak]);

  // Handle active slide change narration
  useEffect(() => {
    let script = "";
    if (activeChapter === "rivers" && activeRiver) {
      script = `${activeRiver.hindiName}। ${activeRiver.narrationScript}`;
    } else if (activeChapter === "soils" && activeSoil) {
      script = `${activeSoil.hindiName}। ${activeSoil.narrationScript}`;
    } else if (activeChapter === "peaks" && peakRangeFilter !== "plateaus" && activePeak) {
      script = `चोटी क्रम संख्या ${activePeak.rank}। ${activePeak.name}। ऊँचाई ${activePeak.height} मीटर। जिला ${activePeak.district}। ट्रिक शब्द: ${activePeak.trickWord}। ${activePeak.notes}`;
    } else if (activeChapter === "peaks" && peakRangeFilter === "plateaus") {
      const plat = MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length];
      script = `${plat.name}। जिला ${plat.district}। ${plat.details}`;
    }

    if (script && isPlaying) {
      speakText(script);
    }
  }, [
    activeChapter,
    currentRiverIndex,
    currentSoilIndex,
    currentPeakIndex,
    activePlateauIndex,
    peakRangeFilter,
    isPlaying,
    speakText,
    activeRiver,
    activeSoil,
    activePeak,
  ]);

  // Video Timeline & Auto Advance Timer
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      setSlideProgress(0);
      return;
    }

    // Slide duration in seconds (adjusted by speed)
    const baseDurationSec = activeChapter === "peaks" ? 7 : 11;
    const durationMs = (baseDurationSec * 1000) / playbackSpeed;
    const stepMs = 100;
    let elapsed = 0;

    timerRef.current = setInterval(() => {
      elapsed += stepMs;
      const progress = Math.min(100, (elapsed / durationMs) * 100);
      setSlideProgress(progress);

      if (elapsed >= durationMs) {
        // Advance to next slide
        elapsed = 0;
        setSlideProgress(0);

        if (activeChapter === "rivers") {
          setCurrentRiverIndex((prev) => (prev + 1) % filteredRivers.length);
        } else if (activeChapter === "soils") {
          setCurrentSoilIndex((prev) => (prev + 1) % SOILS_DATA.length);
        } else if (activeChapter === "peaks") {
          if (peakRangeFilter === "plateaus") {
            setActivePlateauIndex((prev) => (prev + 1) % MAJOR_PLATEAUS.length);
          } else {
            setCurrentPeakIndex((prev) => (prev + 1) % filteredPeaks.length);
          }
        }
      }
    }, stepMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, activeChapter, filteredRivers.length, filteredPeaks.length, peakRangeFilter]);

  // Next / Prev Handlers
  const handleNext = () => {
    setSlideProgress(0);
    if (activeChapter === "rivers") {
      setCurrentRiverIndex((prev) => (prev + 1) % filteredRivers.length);
    } else if (activeChapter === "soils") {
      setCurrentSoilIndex((prev) => (prev + 1) % SOILS_DATA.length);
    } else if (activeChapter === "peaks") {
      if (peakRangeFilter === "plateaus") {
        setActivePlateauIndex((prev) => (prev + 1) % MAJOR_PLATEAUS.length);
      } else {
        setCurrentPeakIndex((prev) => (prev + 1) % filteredPeaks.length);
      }
    }
  };

  const handlePrev = () => {
    setSlideProgress(0);
    if (activeChapter === "rivers") {
      setCurrentRiverIndex((prev) => (prev - 1 + filteredRivers.length) % filteredRivers.length);
    } else if (activeChapter === "soils") {
      setCurrentSoilIndex((prev) => (prev - 1 + SOILS_DATA.length) % SOILS_DATA.length);
    } else if (activeChapter === "peaks") {
      if (peakRangeFilter === "plateaus") {
        setActivePlateauIndex((prev) => (prev - 1 + MAJOR_PLATEAUS.length) % MAJOR_PLATEAUS.length);
      } else {
        setCurrentPeakIndex((prev) => (prev - 1 + filteredPeaks.length) % filteredPeaks.length);
      }
    }
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
    if (!isPlaying) {
      // Trigger voice on start
      if (activeChapter === "rivers" && activeRiver) {
        speakText(`${activeRiver.hindiName}। ${activeRiver.narrationScript}`);
      }
    } else {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
      setIsFullscreen(false);
    }
  };

  // Helper: check if a district is highlighted for current soil or river
  const isDistrictActive = (districtName: string) => {
    if (activeChapter === "rivers") {
      return activeRiver?.route.includes(districtName);
    }
    if (activeChapter === "soils") {
      return activeSoil?.districts.includes(districtName);
    }
    if (activeChapter === "peaks") {
      if (peakRangeFilter === "plateaus") {
        const plat = MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length];
        return plat.district.includes(districtName);
      }
      return activePeak?.district === districtName;
    }
    return false;
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[calc(100vh-56px)] bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none font-sans ${
        isFullscreen ? "h-screen" : ""
      }`}
    >
      {/* 1. TOP HEADER: CHAPTER SELECTOR & CINEMA CONTROLS */}
      <div className="z-30 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 shadow-xl">
        {/* Chapter Switcher Tabs */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none py-0.5">
          <button
            onClick={() => {
              setActiveChapter("rivers");
              setSlideProgress(0);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeChapter === "rivers"
                ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/40"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60"
            }`}
          >
            <Waves className="w-4 h-4 text-cyan-300 animate-pulse" />
            <span>1. नदियाँ एवं अपवाह तंत्र</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-200 border border-cyan-500/30">
              उद्गम • मार्ग • जल ग्रहण
            </span>
          </button>

          <button
            onClick={() => {
              setActiveChapter("soils");
              setSlideProgress(0);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeChapter === "soils"
                ? "bg-gradient-to-r from-amber-600 to-emerald-600 text-white shadow-lg shadow-amber-500/25 border border-amber-400/40"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60"
            }`}
          >
            <Layers className="w-4 h-4 text-amber-300" />
            <span>2. राजस्थान की मृदा (Soils)</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-950/80 text-amber-200 border border-amber-500/30">
              रेगुर • जलोढ़ • वर्टीसॉल्स
            </span>
          </button>

          <button
            onClick={() => {
              setActiveChapter("peaks");
              setSlideProgress(0);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeChapter === "peaks"
                ? "bg-gradient-to-r from-rose-600 to-orange-600 text-white shadow-lg shadow-rose-500/25 border border-rose-400/40"
                : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60"
            }`}
          >
            <Mountain className="w-4 h-4 text-rose-300" />
            <span>3. अरावली पहाड़ियाँ व पठार</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-950/80 text-rose-200 border border-rose-500/30">
              Top 30 चोटियाँ • मास्टर ट्रिक
            </span>
          </button>
        </div>

        {/* View Switcher: Interactive Map Studio vs Rendered Full MP4 Video */}
        <div className="flex items-center bg-slate-800/90 p-0.5 rounded-xl border border-slate-700">
          <button
            onClick={() => setViewType("interactive")}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              viewType === "interactive"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "text-slate-300 hover:text-white"
            }`}
          >
            🗺️ इंटरएक्टिव मैप
          </button>
          <button
            onClick={() => setViewType("mp4")}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              viewType === "mp4"
                ? "bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-md shadow-rose-500/20"
                : "text-slate-300 hover:text-white"
            }`}
          >
            🎬 फुल MP4 वीडियो
          </button>
        </div>

        {/* Video Mode Tools: Voice, Speed, Notes & Fullscreen */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Voice Narration Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setVoiceEnabled((prev) => !prev);
              if (voiceEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
              }
            }}
            className={`h-8 px-2.5 text-xs gap-1.5 rounded-lg border ${
              voiceEnabled
                ? "bg-cyan-950/60 border-cyan-500/40 text-cyan-300"
                : "bg-slate-800 border-slate-700 text-slate-400"
            }`}
            title="आवाज़ में वाचन (Text to Speech Hindi Narration)"
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{voiceEnabled ? "आवाज़ ON" : "Mute"}</span>
          </Button>

          {/* Speed Toggle */}
          <button
            onClick={() => {
              const speeds = [0.75, 1, 1.25, 1.5];
              const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
              setPlaybackSpeed(speeds[nextIdx]);
            }}
            className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-amber-300"
            title="प्लेबैक स्पीड"
          >
            {playbackSpeed}x
          </button>

          {/* Notes Sheet Toggle */}
          <Button
            variant="amberOutline"
            size="sm"
            onClick={() => setNotesDrawerOpen((prev) => !prev)}
            className="h-8 px-2.5 text-xs gap-1.5 font-bold"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">परीक्षा नोट्स</span>
          </Button>

          {/* Fullscreen */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleFullscreen}
            className="h-8 w-8 p-0 text-slate-300 hover:text-white"
            title="फुलस्क्रीन"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* RENDER VIEW: EITHER FULL MP4 VIDEO OR INTERACTIVE MAP STUDIO */}
      {viewType === "mp4" ? (
        <div className="relative flex-1 bg-slate-950 flex flex-col items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-5xl bg-slate-900/95 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <Film className="w-5 h-5 text-amber-400" />
                  <h2 className="text-base sm:text-lg font-black text-amber-300">
                    राजस्थान भूगोल सम्पूर्ण मास्टर वीडियो (Full HD MP4)
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  नदियाँ (उद्गम, मार्ग, जल ग्रहण) • राजस्थान की मृदा • अरावली की टॉप 30 चोटियाँ व पठार
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/rajasthan_study_video.mp4"
                  download="rajasthan_geography_study_video.mp4"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs shadow-lg hover:from-amber-400 hover:to-amber-500 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>डाउनलोड वीडियो (MP4)</span>
                </a>
              </div>
            </div>

            {/* Video Player */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-slate-800">
              <video
                src="/rajasthan_study_video.mp4"
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            </div>

            {/* Quick Highlights Summary below video */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
              <div className="bg-slate-800/70 p-3 rounded-xl border border-slate-700">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Waves className="w-4 h-4" /> अपवाह तंत्र (Rivers):
                </div>
                <p className="text-slate-300 text-[11px] mt-1 leading-relaxed">
                  बनास (सर्वाधिक जल ग्रहण 45,000+ वर्ग किमी), लूनी (आधी मीठी आधी खारी), चम्बल (4 बाँध व बीहड़), माही (कर्क रेखा को दो बार काटने वाली)।
                </p>
              </div>

              <div className="bg-slate-800/70 p-3 rounded-xl border border-slate-700">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Layers className="w-4 h-4" /> मृदा वर्गीकरण (Soils):
                </div>
                <p className="text-slate-300 text-[11px] mt-1 leading-relaxed">
                  हाड़ौती की काली (Vertisols), पूर्वी मैदान की जलोढ़ (Alfisols), थार की रेतीली (Aridisols), बड़ोपल में सेम समस्या व यूकेलिप्टस उपचार।
                </p>
              </div>

              <div className="bg-slate-800/70 p-3 rounded-xl border border-slate-700">
                <div className="font-bold text-rose-300 flex items-center gap-1.5">
                  <Mountain className="w-4 h-4" /> अरावली चोटियाँ (Peaks):
                </div>
                <p className="text-slate-300 text-[11px] mt-1 leading-relaxed">
                  गुरुशिखर (1722m), शेर (1597m), दिलवाड़ा (1442m), जरगा (1431m), कुंभलगढ़ (1224m), उड़िया का पठार (1360m)।
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 2. MAIN WORKSPACE: MAP (LEFT/CENTER) + VISUAL STUDY CARDS (RIGHT) */
        <div className="relative flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* MAP CANVAS CONTAINER */}
          <div className="relative flex-1 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden flex items-center justify-center p-2 sm:p-4">
            {/* Subtle Grid Watermark Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

          {/* Map Title Tag Overlay */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 shadow-lg">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: "12s" }} />
            <div>
              <div className="text-xs font-black text-amber-300">
                {activeChapter === "rivers" && "राजस्थान अपवाह मानचित्र (41 ज़िले)"}
                {activeChapter === "soils" && "राजस्थान मृदा वर्गीकरण मानचित्र"}
                {activeChapter === "peaks" && "अरावली पर्वतमाला व 30 सर्वोच्च चोटियाँ"}
              </div>
              <div className="text-[10px] text-slate-400">
                {activeChapter === "rivers" && `${activeRiver.hindiName} (${activeRiver.systemHindi})`}
                {activeChapter === "soils" && `${activeSoil.hindiName} • ${activeSoil.scientificName}`}
                {activeChapter === "peaks" &&
                  (peakRangeFilter === "plateaus"
                    ? `पठार: ${MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].name}`
                    : `चोटी #${activePeak.rank}: ${activePeak.name} (${activePeak.height} मी.)`)}
              </div>
            </div>
          </div>

          {/* SVG Map Container */}
          <div
            className="w-full h-full max-w-[950px] max-h-[750px] flex items-center justify-center transition-transform duration-700 ease-out"
            style={{
              transform: `translate(${mapPan.x}px, ${mapPan.y}px) scale(${mapZoom})`,
            }}
          >
            {mapData ? (
              <svg
                viewBox={`0 0 ${mapData.width} ${mapData.height}`}
                className="w-full h-full filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)]"
              >
                {/* Defs for River Water Glow and Gradients */}
                <defs>
                  <linearGradient id="riverWaterGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>

                  <linearGradient id="chambalGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#818cf8" />
                  </linearGradient>

                  <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>

                  <filter id="pulseGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* 1. All 41 Districts Base Polygons */}
                {Object.entries(mapData.districts).map(([name, d]) => {
                  const isActive = isDistrictActive(name);

                  // Compute dynamic fill color depending on chapter
                  let fillColor = "#1e293b"; // base dark slate
                  let strokeColor = "#334155";
                  let strokeWidth = "1.2";

                  if (activeChapter === "soils") {
                    if (isActive) {
                      fillColor = activeSoil.color;
                      strokeColor = activeSoil.borderColor;
                      strokeWidth = "2.5";
                    } else {
                      fillColor = "#0f172a";
                      strokeColor = "#1e293b";
                    }
                  } else if (activeChapter === "rivers") {
                    if (isActive) {
                      fillColor = "#0c4a6e"; // deep ocean blue highlight
                      strokeColor = "#38bdf8";
                      strokeWidth = "2.2";
                    } else {
                      fillColor = "#1e293b";
                      strokeColor = "#334155";
                    }
                  } else if (activeChapter === "peaks") {
                    if (isActive) {
                      fillColor = "#7f1d1d"; // deep crimson peak highlight
                      strokeColor = "#f43f5e";
                      strokeWidth = "2.4";
                    } else {
                      fillColor = "#1e293b";
                      strokeColor = "#334155";
                    }
                  }

                  return (
                    <g key={name} className="transition-all duration-500">
                      <path
                        d={d.path}
                        fill={fillColor}
                        fillOpacity={isActive ? (activeChapter === "soils" ? 0.75 : 0.85) : 0.35}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        className="cursor-pointer hover:fill-amber-500/40 transition-colors"
                      />

                      {/* District Label */}
                      <text
                        x={d.center[0]}
                        y={d.center[1]}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className={`pointer-events-none font-semibold transition-all ${
                          isActive
                            ? "fill-white text-[12px] font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                            : "fill-slate-400 text-[9.5px] opacity-70"
                        }`}
                      >
                        {name}
                      </text>
                    </g>
                  );
                })}

                {/* 2. RIVERS CHAPTER SPECIFIC OVERLAYS */}
                {activeChapter === "rivers" && activeRiver && (
                  <g className="rivers-overlay">
                    {/* Glowing River Path */}
                    <path
                      d={activeRiver.pathSvg}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity="0.3"
                      filter="url(#glowEffect)"
                    />
                    <path
                      d={activeRiver.pathSvg}
                      fill="none"
                      stroke="url(#riverWaterGlow)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="16, 6"
                      className="animate-waterFlow"
                    />

                    {/* Origin Beacon (उद्गम स्थल) */}
                    <g transform={`translate(${activeRiver.origin.coords[0]}, ${activeRiver.origin.coords[1]})`}>
                      <circle r="18" fill="#38bdf8" fillOpacity="0.25" className="animate-ping" />
                      <circle r="8" fill="#0284c7" stroke="#ffffff" strokeWidth="2.5" />
                      <circle r="3" fill="#ffffff" />
                      {/* Origin Label Tag */}
                      <g transform="translate(14, -14)">
                        <rect
                          x="0"
                          y="0"
                          width="180"
                          height="42"
                          rx="8"
                          fill="#0f172a"
                          fillOpacity="0.95"
                          stroke="#38bdf8"
                          strokeWidth="1.5"
                        />
                        <text x="10" y="16" fill="#38bdf8" fontSize="10" fontWeight="bold">
                          📍 उद्गम: {activeRiver.origin.name}
                        </text>
                        <text x="10" y="32" fill="#e2e8f0" fontSize="9">
                          {activeRiver.origin.district} ({activeRiver.origin.state})
                        </text>
                      </g>
                    </g>

                    {/* Confluence Beacon (संगम स्थल) */}
                    <g transform={`translate(${activeRiver.confluence.coords[0]}, ${activeRiver.confluence.coords[1]})`}>
                      <circle r="14" fill="#3b82f6" fillOpacity="0.3" className="animate-pulse" />
                      <circle r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <g transform="translate(-160, 10)">
                        <rect
                          x="0"
                          y="0"
                          width="160"
                          height="36"
                          rx="6"
                          fill="#0f172a"
                          fillOpacity="0.95"
                          stroke="#60a5fa"
                          strokeWidth="1.2"
                        />
                        <text x="8" y="15" fill="#60a5fa" fontSize="9" fontWeight="bold">
                          🏁 संगम: {activeRiver.confluence.name}
                        </text>
                        <text x="8" y="28" fill="#cbd5e1" fontSize="8.5">
                          {activeRiver.confluence.destination}
                        </text>
                      </g>
                    </g>

                    {/* Dam Markers Along River */}
                    {activeRiver.dams.map((dam, idx) => (
                      <g key={idx} transform={`translate(${dam.coords[0]}, ${dam.coords[1]})`}>
                        <rect
                          x="-6"
                          y="-6"
                          width="12"
                          height="12"
                          rx="3"
                          fill="#f59e0b"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x="10"
                          y="3"
                          fill="#fef08a"
                          fontSize="9"
                          fontWeight="bold"
                          className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                        >
                          🏗️ {dam.name}
                        </text>
                      </g>
                    ))}

                    {/* Triveni Sangam Markers */}
                    {activeRiver.triveniSangam?.map((ts, idx) => (
                      <g key={idx} transform={`translate(${ts.coords[0]}, ${ts.coords[1]})`}>
                        <circle r="12" fill="#ec4899" fillOpacity="0.3" className="animate-ping" />
                        <polygon
                          points="0,-8 7,6 -7,6"
                          fill="#ec4899"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x="12"
                          y="4"
                          fill="#fbcfe8"
                          fontSize="9.5"
                          fontWeight="black"
                          className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                        >
                          ✨ {ts.name}
                        </text>
                      </g>
                    ))}
                  </g>
                )}

                {/* 3. PEAKS CHAPTER SPECIFIC OVERLAYS */}
                {activeChapter === "peaks" && (
                  <g className="peaks-overlay">
                    {/* Render Top Peaks as Mountain Pins */}
                    {peakRangeFilter !== "plateaus" &&
                      filteredPeaks.map((peak) => {
                        const isCurrent = activePeak?.rank === peak.rank;

                        return (
                          <g
                            key={peak.rank}
                            transform={`translate(${peak.coords[0]}, ${peak.coords[1]})`}
                            className="cursor-pointer"
                            onClick={() => {
                              setCurrentPeakIndex(filteredPeaks.findIndex((p) => p.rank === peak.rank));
                            }}
                          >
                            {/* Halo if active */}
                            {isCurrent && (
                              <circle r="22" fill="#f43f5e" fillOpacity="0.3" className="animate-ping" />
                            )}

                            {/* Mountain Triangle Pin */}
                            <path
                              d="M 0 -14 L 10 6 L -10 6 Z"
                              fill={isCurrent ? "#f43f5e" : "#f59e0b"}
                              stroke="#ffffff"
                              strokeWidth={isCurrent ? "2" : "1.2"}
                              filter={isCurrent ? "url(#glowEffect)" : undefined}
                            />

                            {/* Rank Badge inside */}
                            <text
                              x="0"
                              y="1"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="7.5"
                              fontWeight="black"
                            >
                              {peak.rank <= 30 ? peak.rank : "★"}
                            </text>

                            {/* Name & Height Tag */}
                            {(isCurrent || peak.rank <= 6) && (
                              <g transform="translate(12, -8)">
                                <rect
                                  x="0"
                                  y="0"
                                  width="120"
                                  height="28"
                                  rx="5"
                                  fill="#0f172a"
                                  fillOpacity="0.9"
                                  stroke={isCurrent ? "#f43f5e" : "#64748b"}
                                  strokeWidth="1.2"
                                />
                                <text x="6" y="12" fill="#ffffff" fontSize="8.5" fontWeight="bold">
                                  #{peak.rank} {peak.name}
                                </text>
                                <text x="6" y="23" fill="#fbbf24" fontSize="8" fontWeight="semibold">
                                  ⛰️ {peak.height}m ({peak.district})
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                    {/* Render Major Plateaus when in Plateaus mode */}
                    {peakRangeFilter === "plateaus" &&
                      MAJOR_PLATEAUS.map((plat, idx) => {
                        const isCurPlat = activePlateauIndex === idx;

                        return (
                          <g
                            key={plat.id}
                            transform={`translate(${plat.coords[0]}, ${plat.coords[1]})`}
                            className="cursor-pointer"
                            onClick={() => setActivePlateauIndex(idx)}
                          >
                            <rect
                              x="-14"
                              y="-14"
                              width="28"
                              height="28"
                              rx="6"
                              fill={isCurPlat ? "#ea580c" : "#ca8a04"}
                              stroke="#ffffff"
                              strokeWidth="2"
                              className={isCurPlat ? "animate-bounce" : ""}
                            />
                            <text
                              x="0"
                              y="3"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="11"
                              fontWeight="black"
                            >
                              ▰
                            </text>
                            <g transform="translate(18, -10)">
                              <rect
                                x="0"
                                y="0"
                                width="140"
                                height="32"
                                rx="6"
                                fill="#0f172a"
                                fillOpacity="0.95"
                                stroke="#f97316"
                                strokeWidth="1.5"
                              />
                              <text x="8" y="14" fill="#fed7aa" fontSize="9.5" fontWeight="bold">
                                {plat.name}
                              </text>
                              <text x="8" y="26" fill="#cbd5e1" fontSize="8">
                                {plat.district} {plat.height ? `(${plat.height}m)` : ""}
                              </text>
                            </g>
                          </g>
                        );
                      })}
                  </g>
                )}
              </svg>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
                <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs">41-जिला मानचित्र लोड हो रहा है...</p>
              </div>
            )}
          </div>

          {/* TELEPROMPTER / SUBTITLE BAR AT BOTTOM OF MAP */}
          <div className="absolute bottom-3 left-4 right-4 z-20 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3 shadow-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center flex-shrink-0 border border-amber-500/40">
                <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: "8s" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase font-bold text-amber-400 tracking-wider flex items-center gap-1.5">
                  <span>लाइव व्याख्यान नोट्स • Live Visual Teleprompter</span>
                  {isPlaying && (
                    <span className="inline-flex items-center gap-1 text-emerald-400 text-[9px] font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      PLAYING
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-100 font-medium truncate sm:whitespace-normal line-clamp-1 sm:line-clamp-2">
                  {activeChapter === "rivers" && activeRiver?.narrationScript}
                  {activeChapter === "soils" && activeSoil?.narrationScript}
                  {activeChapter === "peaks" &&
                    (peakRangeFilter === "plateaus"
                      ? MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].details
                      : activePeak?.notes)}
                </p>
              </div>
            </div>

            {/* Quick Next / Prev buttons */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrev}
                className="h-8 w-8 p-0 text-slate-300 hover:text-white"
                title="पिछला विषय"
              >
                <SkipBack className="w-4 h-4" />
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={togglePlay}
                className="h-9 px-3 gap-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950" />}
                <span>{isPlaying ? "विराम" : "चलाएँ"}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNext}
                className="h-8 w-8 p-0 text-slate-300 hover:text-white"
                title="अगला विषय"
              >
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* 3. RIGHT SIDE: VISUAL STUDY GUIDE & EXAM NOTES PANEL */}
        <div className="w-full lg:w-[420px] xl:w-[460px] bg-slate-900/95 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-[320px] lg:h-full z-20 overflow-hidden shadow-2xl">
          {/* Sub-selector / Filters Bar */}
          <div className="p-3 border-b border-slate-800 bg-slate-900/80">
            {activeChapter === "rivers" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span>अपवाह तंत्र चुनें:</span>
                  <span className="text-amber-400 font-bold">
                    {currentRiverIndex + 1} / {filteredRivers.length} नदियाँ
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 text-[11px]">
                  <button
                    onClick={() => {
                      setRiverSystemFilter("all");
                      setCurrentRiverIndex(0);
                    }}
                    className={`py-1 rounded-lg font-bold transition-all ${
                      riverSystemFilter === "all" ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    सभी
                  </button>
                  <button
                    onClick={() => {
                      setRiverSystemFilter("arabian");
                      setCurrentRiverIndex(0);
                    }}
                    className={`py-1 rounded-lg font-bold transition-all ${
                      riverSystemFilter === "arabian" ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    अरब सागर
                  </button>
                  <button
                    onClick={() => {
                      setRiverSystemFilter("inland");
                      setCurrentRiverIndex(0);
                    }}
                    className={`py-1 rounded-lg font-bold transition-all ${
                      riverSystemFilter === "inland" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    अन्तः प्रवाह
                  </button>
                  <button
                    onClick={() => {
                      setRiverSystemFilter("bengal");
                      setCurrentRiverIndex(0);
                    }}
                    className={`py-1 rounded-lg font-bold transition-all ${
                      riverSystemFilter === "bengal" ? "bg-blue-500 text-slate-950" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    बंगाल की खाड़ी
                  </button>
                </div>

                {/* River Selection Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1">
                  {filteredRivers.map((r, idx) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setCurrentRiverIndex(idx);
                        setSlideProgress(0);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                        currentRiverIndex === idx
                          ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30 font-bold"
                          : "bg-slate-800/80 text-slate-400 hover:text-white"
                      }`}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeChapter === "soils" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span>मृदा प्रकार (Soil Types):</span>
                  <span className="text-amber-400 font-bold">
                    {currentSoilIndex + 1} / {SOILS_DATA.length}
                  </span>
                </div>
                {/* Soil Selector Pills */}
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {SOILS_DATA.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setCurrentSoilIndex(idx);
                        setSlideProgress(0);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-bold text-left truncate transition-all border ${
                        currentSoilIndex === idx
                          ? "bg-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20"
                          : "bg-slate-800/90 text-slate-300 border-slate-700/80 hover:bg-slate-700"
                      }`}
                    >
                      {s.hindiName.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeChapter === "peaks" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span>अरावली वर्गीकरण:</span>
                  <span className="text-rose-400 font-bold">
                    {peakRangeFilter === "plateaus"
                      ? `${activePlateauIndex + 1} / ${MAJOR_PLATEAUS.length} पठार`
                      : `${currentPeakIndex + 1} / ${filteredPeaks.length} चोटियाँ`}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1 text-[10px]">
                  <button
                    onClick={() => {
                      setPeakRangeFilter("all");
                      setCurrentPeakIndex(0);
                    }}
                    className={`py-1 rounded-md font-bold transition-all ${
                      peakRangeFilter === "all" ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    Top 30
                  </button>
                  <button
                    onClick={() => {
                      setPeakRangeFilter("southern");
                      setCurrentPeakIndex(0);
                    }}
                    className={`py-1 rounded-md font-bold transition-all ${
                      peakRangeFilter === "southern" ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    दक्षिणी
                  </button>
                  <button
                    onClick={() => {
                      setPeakRangeFilter("central");
                      setCurrentPeakIndex(0);
                    }}
                    className={`py-1 rounded-md font-bold transition-all ${
                      peakRangeFilter === "central" ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    मध्य
                  </button>
                  <button
                    onClick={() => {
                      setPeakRangeFilter("northern");
                      setCurrentPeakIndex(0);
                    }}
                    className={`py-1 rounded-md font-bold transition-all ${
                      peakRangeFilter === "northern" ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    उत्तरी
                  </button>
                  <button
                    onClick={() => {
                      setPeakRangeFilter("jalore");
                      setCurrentPeakIndex(0);
                    }}
                    className={`py-1 rounded-md font-bold transition-all ${
                      peakRangeFilter === "jalore" ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    भाकर
                  </button>
                  <button
                    onClick={() => {
                      setPeakRangeFilter("plateaus");
                      setActivePlateauIndex(0);
                    }}
                    className={`py-1 rounded-md font-bold transition-all ${
                      peakRangeFilter === "plateaus" ? "bg-amber-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    पठार
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Visual Study Card (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
            {/* 1. RIVERS CONTENT DETAILS */}
            {activeChapter === "rivers" && activeRiver && (
              <div className="space-y-4">
                {/* River Title & System Badge */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-3.5 rounded-2xl border border-cyan-500/30 shadow-lg">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-500/40">
                      {activeRiver.systemHindi}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      कुल: {activeRiver.lengthTotal}
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white mt-1">
                    {activeRiver.hindiName}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    राजस्थान में लम्बाई: <span className="font-bold text-cyan-300">{activeRiver.lengthRajasthan}</span>
                  </p>
                </div>

                {/* Origin & Destination Cards */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <div className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> उद्गम (Origin)
                    </div>
                    <div className="font-bold text-slate-100 mt-1">{activeRiver.origin.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {activeRiver.origin.district} ({activeRiver.origin.state})
                    </div>
                  </div>

                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <div className="text-[10px] font-bold text-blue-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> संगम (Confluence)
                    </div>
                    <div className="font-bold text-slate-100 mt-1">{activeRiver.confluence.name}</div>
                    <div className="text-[11px] text-slate-400">{activeRiver.confluence.destination}</div>
                  </div>
                </div>

                {/* Catchment Area (जल ग्रहण क्षेत्र) Stats */}
                <div className="bg-gradient-to-r from-cyan-950/60 to-slate-900 p-3 rounded-xl border border-cyan-500/20">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-cyan-300 flex items-center gap-1">
                      <Waves className="w-3.5 h-3.5" /> जल ग्रहण क्षेत्र (Catchment Basin)
                    </span>
                    <span className="text-amber-400 font-extrabold text-sm">
                      {activeRiver.catchmentArea.percentage}% (रैंक #{activeRiver.catchmentArea.rank})
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-2">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, activeRiver.catchmentArea.percentage * 3.5)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-300 mt-2">
                    {activeRiver.catchmentArea.details} ({activeRiver.catchmentArea.sqKm} वर्ग किमी)
                  </p>
                </div>

                {/* Route Districts Sequence */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-300">
                    प्रवाह मार्ग (जिलेवार अनुक्रम / Route Sequence):
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeRiver.route.map((dist, idx) => (
                      <React.Fragment key={dist}>
                        <span className="px-2 py-1 rounded-lg bg-cyan-900/40 border border-cyan-500/30 text-cyan-200 text-xs font-semibold">
                          {idx + 1}. {dist}
                        </span>
                        {idx < activeRiver.route.length - 1 && (
                          <ChevronRight className="w-3 h-3 text-slate-500" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Dams & Projects */}
                {activeRiver.dams.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-amber-400 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" /> प्रमुख बाँध व परियोजनाएं (Dams & Projects):
                    </div>
                    <div className="space-y-1.5">
                      {activeRiver.dams.map((dam, idx) => (
                        <div key={idx} className="bg-slate-800/70 p-2 rounded-lg border border-slate-700/80 text-xs">
                          <span className="font-bold text-amber-300">{dam.name}</span>{" "}
                          <span className="text-slate-400">({dam.district})</span>:{" "}
                          <span className="text-slate-300 text-[11px]">{dam.details}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tributaries & Mnemonics */}
                {activeRiver.tributaries.mnemonic && (
                  <div className="bg-amber-950/40 border border-amber-500/40 p-3 rounded-xl text-xs space-y-1.5">
                    <div className="font-black text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> बूस्टर मास्टर ट्रिक (Booster Trick):
                    </div>
                    <p className="text-amber-100 font-medium italic">
                      &quot;{activeRiver.tributaries.mnemonic}&quot;
                    </p>
                  </div>
                )}

                {/* Exam Booster Points */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> परीक्षा विशेष महत्वपूर्ण तथ्य (Booster Highlights):
                  </div>
                  <ul className="space-y-1.5">
                    {activeRiver.examBoosterNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[11.5px] text-slate-300 bg-slate-800/50 p-2 rounded-lg border border-slate-700/50">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* 2. SOILS CONTENT DETAILS */}
            {activeChapter === "soils" && activeSoil && (
              <div className="space-y-4">
                {/* Soil Header Card */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-3.5 rounded-2xl border border-amber-500/30 shadow-lg">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40">
                      {activeSoil.scientificName}
                    </span>
                    <span className="text-xs text-slate-300 font-semibold">{activeSoil.climate}</span>
                  </div>
                  <h2 className="text-lg font-black text-white mt-1">{activeSoil.hindiName}</h2>
                  <p className="text-xs text-slate-300 mt-1">
                    निर्माण: <span className="font-medium text-amber-200">{activeSoil.formation}</span>
                  </p>
                </div>

                {/* Chemical Composition */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-500/30">
                    <div className="text-[10px] font-bold text-emerald-400">प्रचुरता (Rich In):</div>
                    <ul className="mt-1 space-y-0.5 text-[11px] text-emerald-200">
                      {activeSoil.composition.richIn.map((item, idx) => (
                        <li key={idx}>✓ {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/30">
                    <div className="text-[10px] font-bold text-rose-400">कमी (Deficient In):</div>
                    <ul className="mt-1 space-y-0.5 text-[11px] text-rose-200">
                      {activeSoil.composition.deficientIn.map((item, idx) => (
                        <li key={idx}>✗ {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Major Crops */}
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-1.5">
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    🌾 प्रमुख फसलें (Suitable Crops):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSoil.crops.map((crop, idx) => (
                      <span key={idx} className="px-2 py-1 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-semibold">
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Soil Problems & Remedies */}
                {activeSoil.problemsAndRemedies.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-rose-400 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> मृदा समस्याएँ एवं निवारण (Problems & Solutions):
                    </div>
                    {activeSoil.problemsAndRemedies.map((item, idx) => (
                      <div key={idx} className="bg-slate-800/70 p-2.5 rounded-xl border border-slate-700 text-xs space-y-1">
                        <div className="font-bold text-rose-300">{item.problem}</div>
                        <div className="text-[11px] text-slate-300">
                          <span className="font-semibold text-amber-400">क्षेत्र:</span> {item.area}
                        </div>
                        <div className="text-[11px] text-emerald-300">
                          <span className="font-semibold text-emerald-400">उपाय / परियोजना:</span> {item.remedy}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Exam Booster Points */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-cyan-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> परीक्षा विशेष नोट्स (Booster Points):
                  </div>
                  <ul className="space-y-1.5">
                    {activeSoil.examBoosterNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[11.5px] text-slate-300 bg-slate-800/50 p-2 rounded-lg border border-slate-700/50">
                        <span className="text-cyan-400 font-bold">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* 3. PEAKS CONTENT DETAILS */}
            {activeChapter === "peaks" && (
              <div className="space-y-4">
                {peakRangeFilter !== "plateaus" ? (
                  <>
                    {/* Active Peak Card */}
                    <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-3.5 rounded-2xl border border-rose-500/30 shadow-lg">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-black uppercase tracking-wider text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded-full border border-rose-500/40">
                          रैंक #{activePeak.rank} • {activePeak.range}
                        </span>
                        <span className="text-sm font-black text-amber-300">
                          ⛰️ {activePeak.height} मीटर
                        </span>
                      </div>
                      <h2 className="text-lg font-black text-white mt-1">{activePeak.name}</h2>
                      <div className="flex items-center gap-3 text-xs text-slate-300 mt-1">
                        <span>जिला: <strong className="text-slate-100">{activePeak.district}</strong></span>
                        <span>ट्रिक शब्द: <strong className="text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/30">&quot;{activePeak.trickWord}&quot;</strong></span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                        {activePeak.notes}
                      </p>
                    </div>

                    {/* Master Story Box with Karaoke Highlight */}
                    <div className="bg-gradient-to-b from-amber-950/40 to-slate-900 p-3.5 rounded-2xl border border-amber-500/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          टॉप 30 चोटियों की मास्टर ट्रिक कहानी:
                        </span>
                        <span className="text-[10px] text-amber-400 font-bold">रोहित सर / बूस्टर अकैडमी</span>
                      </div>
                      <div className="text-xs sm:text-[13px] text-amber-100/90 leading-relaxed font-serif bg-slate-950/60 p-3 rounded-xl border border-amber-500/20">
                        {MASTER_TRICK_STORY}
                      </div>
                      <div className="text-[11px] text-amber-300/80 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>ऊँचाई के घटते क्रम में एक भी चोटी आगे-पीछे नहीं होती!</span>
                      </div>
                    </div>

                    {/* Peaks Quick Ladder Table */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-300">
                        सर्वोच्च चोटियों की सूची (Top Peaks Ranking):
                      </div>
                      <div className="grid grid-cols-1 gap-1 max-h-[220px] overflow-y-auto scrollbar-thin">
                        {filteredPeaks.map((p, idx) => (
                          <button
                            key={p.rank}
                            onClick={() => setCurrentPeakIndex(idx)}
                            className={`flex items-center justify-between p-2 rounded-lg text-xs transition-all border ${
                              activePeak.rank === p.rank
                                ? "bg-rose-600/30 border-rose-500 text-white font-bold"
                                : "bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-700 text-amber-300 font-bold flex items-center justify-center text-[10px]">
                                {p.rank}
                              </span>
                              <span>{p.name}</span>
                              <span className="text-slate-400 text-[10px]">({p.district})</span>
                            </div>
                            <span className="font-mono text-amber-300">{p.height}m</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Plateaus Details */
                  <div className="space-y-3">
                    <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-3.5 rounded-2xl border border-amber-500/30 shadow-lg">
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40">
                        राजस्थान के प्रमुख पठार (Plateaus)
                      </span>
                      <h2 className="text-lg font-black text-white mt-1">
                        {MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].name}
                      </h2>
                      <div className="text-xs text-amber-300 mt-1">
                        जिला: {MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].district}
                        {MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].height &&
                          ` • ऊँचाई: ${MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].height} मीटर`}
                      </div>
                      <p className="text-xs text-slate-300 mt-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 leading-relaxed">
                        {MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].details}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-300">सभी प्रमुख पठारों की सूची:</div>
                      {MAJOR_PLATEAUS.map((plat, idx) => (
                        <button
                          key={plat.id}
                          onClick={() => setActivePlateauIndex(idx)}
                          className={`w-full text-left p-2.5 rounded-xl text-xs transition-all border ${
                            activePlateauIndex === idx
                              ? "bg-amber-600/30 border-amber-500 text-white font-bold"
                              : "bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800"
                          }`}
                        >
                          <div className="font-bold text-amber-300">{plat.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {plat.district} {plat.height ? `(${plat.height}m)` : ""}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    )}

      {/* 4. BOTTOM VIDEO TIMELINE & PROGRESS SCRUBBER */}
      <div className="z-30 w-full bg-slate-950 border-t border-slate-800 px-3 sm:px-6 py-2.5 flex flex-col gap-1.5">
        {/* Progress Bar */}
        <div className="relative w-full h-1.5 bg-slate-800 rounded-full overflow-hidden cursor-pointer">
          <div
            className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-amber-500 via-rose-500 to-cyan-500 rounded-full transition-all duration-150"
            style={{ width: `${slideProgress}%` }}
          />
        </div>

        {/* Playback HUD Bar */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={togglePlay}
              className="h-8 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-slate-950" /> : <Play className="w-3.5 h-3.5 fill-slate-950" />}
              <span>{isPlaying ? "विराम (Pause)" : "वीडियो ऑटो-प्ले (Play Video)"}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrev}
              className="h-8 px-2 text-slate-300 hover:text-white"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleNext}
              className="h-8 px-2 text-slate-300 hover:text-white"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </Button>

            <span className="text-[11px] text-slate-400 hidden sm:inline">
              गति: <strong className="text-amber-300">{playbackSpeed}x</strong>
            </span>
          </div>

          {/* Current topic indicator */}
          <div className="text-[11px] sm:text-xs text-slate-300 font-semibold truncate max-w-[280px] sm:max-w-md">
            {activeChapter === "rivers" && (
              <span>🌊 {activeRiver.hindiName} ({activeRiver.systemHindi})</span>
            )}
            {activeChapter === "soils" && (
              <span>🌾 {activeSoil.hindiName} ({activeSoil.scientificName})</span>
            )}
            {activeChapter === "peaks" && (
              <span>⛰️ {peakRangeFilter === "plateaus" ? MAJOR_PLATEAUS[activePlateauIndex % MAJOR_PLATEAUS.length].name : `#${activePeak.rank} ${activePeak.name} (${activePeak.height}m)`}</span>
            )}
          </div>
        </div>
      </div>

      {/* 5. SLIDE-OVER STUDY NOTES DRAWER */}
      {notesDrawerOpen && (
        <div className="fixed inset-0 z-[1200] bg-black/70 backdrop-blur-sm flex justify-end animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border-l border-amber-500/30 h-full p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold">
                    📝
                  </div>
                  <div>
                    <h3 className="font-black text-amber-300 text-base">
                      मेरी पढ़ाई के नोट्स (Rajasthan GK Visual Notes)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      राजस्थान बूस्टर अकैडमी भूगोल आधार
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setNotesDrawerOpen(false)}
                  className="h-8 w-8 p-0 text-slate-400 hover:text-white"
                >
                  ✕
                </Button>
              </div>

              {/* High-Yield Quick Summary */}
              <div className="space-y-3 text-xs text-slate-200">
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-1.5">
                  <h4 className="font-bold text-cyan-300 flex items-center gap-1.5">
                    🌊 अपवाह तंत्र मास्टर फार्मूला:
                  </h4>
                  <p className="text-[11.5px] leading-relaxed text-slate-300">
                    • आंतरिक प्रवाह = 60%, बंगाल की खाड़ी = 23%, अरब सागर = 17%।
                    <br />
                    • बनास: पूर्णतः राज्य में सबसे लम्बी नदी (512 किमी) व सर्वाधिक जल ग्रहण क्षेत्र (45,000+ वर्ग किमी)।
                    <br />
                    • लूनी: मरुस्थल की जीवनरेखा, बालोतरा तक मीठी फिर खारी (आधी मीठी आधी खारी)।
                    <br />
                    • चम्बल: बारहमासी नदी, सर्वाधिक अवनालिका अपरदन (बीहड़), 4 बड़े बाँध।
                    <br />
                    • माही: कर्क रेखा को दो बार काटने वाली अंग्रेजी के उल्टे &apos;U&apos; आकार की नदी।
                  </p>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-1.5">
                  <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                    🌾 मृदा वैज्ञानिक वर्गीकरण (US Soil Taxonomy):
                  </h4>
                  <p className="text-[11.5px] leading-relaxed text-slate-300">
                    • <strong>एरिडिसॉल्स (Aridisols)</strong>: शुष्क बलुई मृदा (पश्चिमी राजस्थान)।
                    <br />
                    • <strong>वर्टीसॉल्स (Vertisols)</strong>: हाड़ौती की मध्यम काली कपासी मृदा (सर्वाधिक जलधारण)।
                    <br />
                    • <strong>अल्फीसॉल्स (Alfisols)</strong>: पूर्वी मैदान की उपजाऊ जलोढ़ कछारी मृदा (सरसों का कटोरा)।
                    <br />
                    • <strong>इनसेप्टीसॉल्स (Inceptisols)</strong>: दक्षिणी राजस्थान की लाल-लोमी मृदा (मक्का हेतु उत्तम)।
                    <br />
                    • <strong>एन्टीसॉल्स (Entisols)</strong>: राजस्थान में सर्वाधिक क्षेत्रफल पर पाई जाने वाली पीली-भूरी मृदा।
                  </p>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-1.5">
                  <h4 className="font-bold text-rose-300 flex items-center gap-1.5">
                    ⛰️ अरावली की टॉप 7 चोटियाँ (घटता क्रम):
                  </h4>
                  <p className="text-[11.5px] leading-relaxed text-slate-300 font-mono">
                    1. गुरुशिखर (1722m, सिरोही)
                    <br />
                    2. शेर (1597m, सिरोही)
                    <br />
                    3. दिलवाड़ा (1442m, सिरोही)
                    <br />
                    4. जरगा (1431m, उदयपुर)
                    <br />
                    5. अचलगढ़ (1380m, सिरोही)
                    <br />
                    6. कुंभलगढ़ (1224m, राजसमंद)
                    <br />
                    7. धोनिया (1183m, उदयपुर)
                    <br />
                    8. रघुनाथगढ़ (1055m, सीकर - उत्तरी अरावली की सर्वोच्च)
                  </p>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-1.5">
                  <h4 className="font-bold text-emerald-300 flex items-center gap-1.5">
                    🎯 प्रमुख पठार (Plateaus):
                  </h4>
                  <p className="text-[11.5px] leading-relaxed text-slate-300">
                    • <strong>उड़िया का पठार</strong>: 1360 मी. (राजस्थान का सबसे ऊँचा, सिरोही)।
                    <br />
                    • <strong>आबू का पठार</strong>: 1200 मी. (बैथोलिथ गुंबद, सिरोही)।
                    <br />
                    • <strong>भोराट का पठार</strong>: कुंभलगढ़ से गोगुंदा के मध्य (जल विभाजक)।
                    <br />
                    • <strong>मेसा का पठार</strong>: 620 मी. (चित्तौड़गढ़ दुर्ग स्थित)।
                    <br />
                    • <strong>लसाड़िया का पठार</strong>: जयसमंद के पूर्व कटा-फटा पठार (सलूम्बर)।
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <Button
                variant="default"
                onClick={() => setNotesDrawerOpen(false)}
                className="w-full bg-amber-500 text-slate-950 font-bold"
              >
                मानचित्र पर वापस जाएँ
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
