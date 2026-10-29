"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { RajasthanMapData, LandmarkMarker } from "@/types/gk";
import { RAJASTHAN_LANDMARKS } from "@/data/landmarks";
import { ZoomIn, ZoomOut, RotateCcw, Layers, Image as ImageIcon, Navigation } from "lucide-react";

interface DistrictMapProps {
  mode: "quiz" | "explore";
  selectedDistrict: string | null;
  hoverHints: boolean;
  activeFeedback: { district: string; type: "correct" | "wrong" } | null;
  onDistrictClick: (districtName: string) => void;
  showLandmarks?: boolean;
}

export const DistrictMap: React.FC<DistrictMapProps> = ({
  mode,
  selectedDistrict,
  hoverHints,
  activeFeedback,
  onDistrictClick,
  showLandmarks = true,
}) => {
  const [mapData, setMapData] = useState<RajasthanMapData | null>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showRasterReference, setShowRasterReference] = useState<boolean>(false);
  const [activeLandmark, setActiveLandmark] = useState<LandmarkMarker | null>(null);

  // Pan & Zoom state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Touch tracking for pinch-to-zoom & mobile panning
  const touchStartDist = useRef<number | null>(null);
  const touchStartZoom = useRef<number>(1);
  const touchStartPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchMoved = useRef<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-fit initial zoom based on screen width
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined") {
        if (window.innerWidth < 640) {
          // Mobile portrait: scale to fit comfortably
          setZoom(0.85);
        } else if (window.innerWidth < 1024) {
          // Tablet
          setZoom(0.95);
        } else {
          // Desktop
          setZoom(1.05);
        }
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch 41-district map metadata
  useEffect(() => {
    fetch("/data/rajasthan_41_map.json")
      .then((res) => res.json())
      .then((data: RajasthanMapData) => setMapData(data))
      .catch((err) => console.error("Error loading map data:", err));
  }, []);

  // Zoom handlers
  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(Math.max(prev + delta, 0.5), 4.0);
      return parseFloat(next.toFixed(2));
    });
  };

  const handleResetView = () => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      setZoom(0.85);
    } else {
      setZoom(1.0);
    }
    setPan({ x: 0, y: 0 });
    setActiveLandmark(null);
  };

  // Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.12 : -0.12;
    handleZoom(zoomFactor);
  };

  // Mobile Touch Pan & Pinch Zoom Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchMoved.current = false;
    if (e.touches.length === 1) {
      // 1 Finger pan
      setIsDragging(true);
      touchStartPos.current = {
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y,
      };
    } else if (e.touches.length === 2) {
      // 2 Finger pinch zoom
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartDist.current = dist;
      touchStartZoom.current = zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchMoved.current = true;
    if (e.touches.length === 1 && isDragging) {
      // Single finger drag
      setPan({
        x: e.touches[0].clientX - touchStartPos.current.x,
        y: e.touches[0].clientY - touchStartPos.current.y,
      });
    } else if (e.touches.length === 2 && touchStartDist.current !== null) {
      // Pinch to zoom
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scaleChange = currentDist / touchStartDist.current;
      const nextZoom = Math.min(Math.max(touchStartZoom.current * scaleChange, 0.5), 4.0);
      setZoom(parseFloat(nextZoom.toFixed(2)));
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartDist.current = null;
  };

  // District styling
  const getDistrictStyles = useCallback(
    (name: string) => {
      // 1. Correct / Wrong feedback pulse
      if (activeFeedback && activeFeedback.district.toLowerCase() === name.toLowerCase()) {
        if (activeFeedback.type === "correct") {
          return {
            fill: "#10b981", // Emerald green
            fillOpacity: 0.9,
            stroke: "#34d399",
            strokeWidth: 3.5,
            filter: "drop-shadow(0 0 16px rgba(16,185,129,1))",
          };
        } else {
          return {
            fill: "#ef4444", // Crimson red
            fillOpacity: 0.9,
            stroke: "#f87171",
            strokeWidth: 3.5,
            filter: "drop-shadow(0 0 16px rgba(239,68,68,1))",
          };
        }
      }

      // 2. Selected district in Explore mode
      if (mode === "explore" && selectedDistrict?.toLowerCase() === name.toLowerCase()) {
        return {
          fill: "#f59e0b", // Royal amber
          fillOpacity: 0.8,
          stroke: "#fbbf24",
          strokeWidth: 2.8,
          filter: "drop-shadow(0 0 12px rgba(245,158,11,0.9))",
        };
      }

      // 3. Hovered district
      if (hoveredDistrict === name) {
        return {
          fill: "#0284c7", // Bright cyan sky
          fillOpacity: 0.75,
          stroke: "#38bdf8",
          strokeWidth: 2.4,
          filter: "drop-shadow(0 0 10px rgba(56,189,248,0.8))",
        };
      }

      // 4. Default state
      return {
        fill: showRasterReference ? "rgba(15, 23, 42, 0.35)" : "#1e293b",
        fillOpacity: showRasterReference ? 0.3 : 0.85,
        stroke: "#475569",
        strokeWidth: 1.2,
      };
    },
    [activeFeedback, mode, selectedDistrict, hoveredDistrict, showRasterReference]
  );

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: "none" }}
      className={`relative w-full h-full min-h-[500px] sm:min-h-[600px] bg-slate-950 overflow-hidden select-none flex items-center justify-center ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Background Starry/Grid Motif */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 2px 2px, rgba(245, 158, 11, 0.35) 1.2px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Floating Map Controls (Mobile & Desktop Friendly) */}
      <div className="absolute bottom-4 sm:bottom-6 left-3 sm:left-6 z-[100] flex flex-col gap-1.5 sm:gap-2 bg-slate-900/90 backdrop-blur-md p-1 sm:p-1.5 rounded-2xl border border-slate-700/80 shadow-2xl">
        <button
          onClick={() => handleZoom(0.25)}
          title="Zoom In (+)"
          className="p-2 sm:p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 hover:text-amber-400 transition cursor-pointer"
        >
          <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={() => handleZoom(-0.25)}
          title="Zoom Out (-)"
          className="p-2 sm:p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 hover:text-amber-400 transition cursor-pointer"
        >
          <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={handleResetView}
          title="Fit & Center View"
          className="p-2 sm:p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 hover:text-amber-400 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div className="h-px bg-slate-700/60 my-0.5" />

        <button
          onClick={() => setShowLabels(!showLabels)}
          title={showLabels ? "Hide District Names" : "Show District Names"}
          className={`p-2 sm:p-2.5 rounded-xl transition cursor-pointer ${
            showLabels
              ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
              : "bg-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={() => setShowRasterReference(!showRasterReference)}
          title={showRasterReference ? "Hide Reference Map" : "Show 2025 Map Image"}
          className={`p-2 sm:p-2.5 rounded-xl transition cursor-pointer ${
            showRasterReference
              ? "bg-sky-500/20 text-sky-400 border border-sky-500/40"
              : "bg-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Floating Free Map Guide indicator */}
      <div className="absolute bottom-4 sm:bottom-6 right-3 sm:right-6 z-[100] flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-900/90 backdrop-blur-md border border-slate-700/60 text-[10px] sm:text-xs text-slate-400 font-medium">
        <Navigation className="w-3 h-3 text-amber-400" />
        <span className="hidden xs:inline">Free Pan & Pinch Zoom Active</span>
        <span className="text-slate-600 hidden xs:inline">|</span>
        <span>{Math.round(zoom * 100)}%</span>
      </div>

      {/* SVG Vector Map Container (Completely Free to Move and Pan) */}
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-75 ease-out will-change-transform"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        {mapData && (
          <svg
            viewBox={`0 0 ${mapData.width} ${mapData.height}`}
            className="w-full h-full max-w-full max-h-full drop-shadow-[0_25px_60px_rgba(0,0,0,0.85)]"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Optional 2025 Reference Raster Map Underlay */}
            {showRasterReference && (
              <image
                href="/2025_Rajasthan_State_New_41_District_Map.jpg"
                x="0"
                y="0"
                width={mapData.width}
                height={mapData.height}
                opacity={0.8}
              />
            )}

            {/* District Polygons */}
            <g id="district-polygons">
              {Object.entries(mapData.districts).map(([name, feature]) => {
                const styles = getDistrictStyles(name);
                return (
                  <path
                    key={name}
                    id={`district-${name.toLowerCase().replace(/[\s-]+/g, "-")}`}
                    d={feature.path}
                    fill={styles.fill}
                    fillOpacity={styles.fillOpacity}
                    stroke={styles.stroke}
                    strokeWidth={styles.strokeWidth}
                    style={{
                      filter: styles.filter,
                      transition: "fill 0.15s ease, stroke 0.15s ease, stroke-width 0.15s ease",
                      cursor: "pointer",
                    }}
                    onMouseEnter={() => setHoveredDistrict(name)}
                    onMouseLeave={() => setHoveredDistrict(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDistrictClick(name);
                    }}
                    onTouchEnd={(e) => {
                      if (!touchMoved.current) {
                        e.stopPropagation();
                        onDistrictClick(name);
                      }
                    }}
                  />
                );
              })}
            </g>

            {/* District Labels */}
            {showLabels && (
              <g id="district-labels" className="pointer-events-none select-none">
                {Object.entries(mapData.districts).map(([name, feature]) => {
                  if (!feature.center) return null;
                  const [cx, cy] = feature.center;
                  const isHovered = hoveredDistrict === name;
                  const isSelected = selectedDistrict?.toLowerCase() === name.toLowerCase();

                  return (
                    <text
                      key={`label-${name}`}
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={isHovered || isSelected ? "13.5" : "10.5"}
                      fontWeight={isHovered || isSelected ? "800" : "600"}
                      fill={isHovered || isSelected ? "#ffffff" : "#e2e8f0"}
                      style={{
                        paintOrder: "stroke fill",
                        stroke: "#090d16",
                        strokeWidth: "3px",
                        strokeLinejoin: "round",
                        filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.95))",
                      }}
                    >
                      {name}
                    </text>
                  );
                })}
              </g>
            )}

            {/* Landmark Pins (Forts, Temples, Lakes) */}
            {showLandmarks && mode === "explore" && (
              <g id="landmark-pins">
                {RAJASTHAN_LANDMARKS.map((lm: any) => {
                  const dist = mapData.districts[lm.district];
                  if (!dist || !dist.center) return null;
                  const [cx, cy] = dist.center;

                  const pinColor =
                    lm.type === "fort"
                      ? "#f59e0b"
                      : lm.type === "temple"
                      ? "#fb923c"
                      : "#38bdf8";

                  return (
                    <g
                      key={lm.id}
                      transform={`translate(${cx}, ${cy - 12})`}
                      className="cursor-pointer transition-transform hover:scale-125"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveLandmark(lm);
                        onDistrictClick(lm.district);
                      }}
                    >
                      <circle
                        r="9"
                        fill="#0f172a"
                        stroke={pinColor}
                        strokeWidth="2.5"
                        filter="drop-shadow(0 2px 6px rgba(0,0,0,0.9))"
                      />
                      <circle r="4" fill={pinColor} />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Floating Hover Tooltip (Follows cursor on desktop) */}
      {hoveredDistrict && hoverHints && (
        <div
          className="fixed pointer-events-none z-[1100] hidden md:block px-3 py-1.5 rounded-xl bg-slate-900/95 border border-amber-500/50 text-slate-100 text-xs font-bold shadow-2xl backdrop-blur-md -translate-x-1/2 -translate-y-12"
          style={{
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
          }}
        >
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>{hoveredDistrict}</span>
          </div>
        </div>
      )}

      {/* Landmark Popup Info Card */}
      {activeLandmark && (
        <div className="absolute top-4 sm:top-6 right-3 sm:right-6 z-[1050] w-[90%] max-w-xs sm:w-80 p-3.5 sm:p-4 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-amber-500/40 shadow-2xl text-slate-100 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                {activeLandmark.district} District
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                {activeLandmark.name}
              </h3>
              {activeLandmark.hindi_name && (
                <div className="text-xs text-slate-300 font-medium">{activeLandmark.hindi_name}</div>
              )}
            </div>
            <button
              onClick={() => setActiveLandmark(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              ✕
            </button>
          </div>

          <p className="mt-2 text-xs text-slate-300 leading-relaxed">
            {activeLandmark.description}
          </p>

          <div className="mt-2.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200">
            <strong>तथ्य: </strong>
            {activeLandmark.highlight}
          </div>
        </div>
      )}
    </div>
  );
};
