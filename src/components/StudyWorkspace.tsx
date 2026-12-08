'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  BookOpenText,
  Check,
  Download,
  FileCode2,
  MapPin,
  MousePointer2,
  PanelRightClose,
  PanelRightOpen,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Undo2,
  Waves,
} from 'lucide-react';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import { getMapState, getSubject, getTopic } from '@/data/subjects';
import {
  extractEditablePaths,
  extractEditablePins,
  type ActivePinShape,
  type UnifiedEditablePath,
  type UnifiedEditablePin,
} from '@/lib/editor-merge';
import { exportPngForWord, exportSvgForWord, type ExportOptions } from '@/lib/svg-export';
import { unprojectXY } from '@/lib/svg-projection';
import {
  createDefaultMapStateOverride,
  normalizeMapStateOverride,
  type CustomPathOverride,
  type CustomPinOverride,
  type MapStateOverride,
} from '@/types/editor-overrides';
import type { DistrictSlug, MapState } from '@/types/map-state';
import StudySvgMap, { type StudioToolMode } from './map/StudySvgMap';
import SubjectNav from './layout/SubjectNav';
import StateSidebar from './layout/StateSidebar';
import KnowledgePanel from './layout/KnowledgePanel';
import CartographyStudio from './studio/CartographyStudio';

const MAX_HISTORY = 40;

interface HistoryBuckets {
  undo: MapStateOverride[];
  redo: MapStateOverride[];
}

function applyViewOptions(state: MapState, activeOptionIds: Set<string>): MapState {
  if (!state.viewOptions || state.viewOptions.length === 0) return state;

  const districtGroups = [...(state.districtGroups ?? [])];
  const districtOverrides = [...(state.districtOverrides ?? [])];
  const shapes = [...(state.shapes ?? [])];
  const labels = [...(state.labels ?? [])];
  const externalCallouts = [...(state.externalCallouts ?? [])];
  const rivers = [...(state.rivers ?? [])];
  let legend = [...state.legend];

  for (const opt of state.viewOptions) {
    if (!activeOptionIds.has(opt.id)) continue;
    if (opt.districtGroups) districtGroups.push(...opt.districtGroups);
    if (opt.districtOverrides) districtOverrides.push(...opt.districtOverrides);
    if (opt.shapes) shapes.push(...opt.shapes);
    if (opt.labels) labels.push(...opt.labels);
    if (opt.externalCallouts) externalCallouts.push(...opt.externalCallouts);
    if (opt.rivers) rivers.push(...opt.rivers);
    if (opt.legend && opt.legend.length > 0) {
      legend = opt.mode === 'radio' ? [...opt.legend] : [...legend, ...opt.legend];
    }
  }

  return {
    ...state,
    districtGroups,
    districtOverrides,
    shapes,
    labels,
    externalCallouts,
    rivers,
    legend,
  };
}

export default function StudyWorkspace({ children }: { children: React.ReactNode }) {
  const params = useParams<{
    subject?: string;
    topic?: string;
    state?: string;
  }>();

  const subjectSlug = typeof params.subject === 'string' ? params.subject : '';
  const topicSlug = typeof params.topic === 'string' ? params.topic : '';
  const stateSlug = typeof params.state === 'string' ? params.state : '';
  const routeKey = `${subjectSlug}/${topicSlug}/${stateSlug}`;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [rightTab, setRightTab] = useState<'notes' | 'studio'>('studio');
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [toolMode, setToolMode] = useState<StudioToolMode>('select');
  const [newPathType, setNewPathType] = useState<CustomPathOverride['type']>('river');
  const [draftPathPoints, setDraftPathPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [isExporting, setIsExporting] = useState(false);

  const [exportOptions, setExportOptions] = useState<Required<ExportOptions>>({
    scale: 3,
    whiteBackground: true,
    autoTightCrop: true,
    fontFamily: "'Noto Sans Devanagari', 'Nirmala UI', 'Segoe UI', sans-serif",
  });

  // Per-stateId persistent override map + undo/redo stacks + disk status
  const [overridesByStateId, setOverridesByStateId] = useState<Record<string, MapStateOverride>>({});
  const [historyByStateId, setHistoryByStateId] = useState<Record<string, HistoryBuckets>>({});
  const [dirtyByStateId, setDirtyByStateId] = useState<Record<string, boolean>>({});
  const [loadedStateIds, setLoadedStateIds] = useState<Record<string, boolean>>({});
  const [optionSelectionsByRoute, setOptionSelectionsByRoute] = useState<Record<string, string[]>>(
    {}
  );

  // Selections scoped by routeKey
  const [districtSel, setDistrictSel] = useState<{ key: string; slugs: DistrictSlug[] }>({
    key: routeKey,
    slugs: [],
  });
  const [pinSel, setPinSel] = useState<{ key: string; id: string | null }>({
    key: routeKey,
    id: null,
  });
  const [pathSel, setPathSel] = useState<{ key: string; id: string | null }>({
    key: routeKey,
    id: null,
  });

  // Save/Reset UI feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const activeSubject = getSubject(subjectSlug);
  const activeTopic = activeSubject ? getTopic(subjectSlug, topicSlug) : undefined;
  const activeState =
    activeSubject && activeTopic && stateSlug
      ? getMapState(subjectSlug, topicSlug, stateSlug) ?? null
      : null;

  const activeStateId = activeState?.id ?? '';

  const selectedDistrictSlugs = districtSel.key === routeKey ? districtSel.slugs : [];
  const selectedPinId = pinSel.key === routeKey ? pinSel.id : null;
  const selectedPathId = pathSel.key === routeKey ? pathSel.id : null;

  const activeOptionIds = useMemo(() => {
    if (!activeState?.viewOptions) return new Set<string>();
    const saved = optionSelectionsByRoute[routeKey];
    if (saved) return new Set(saved);
    return new Set(activeState.viewOptions.filter((o) => o.defaultActive).map((o) => o.id));
  }, [activeState, optionSelectionsByRoute, routeKey]);

  const effectiveState = useMemo(() => {
    if (!activeState) return null;
    return applyViewOptions(activeState, activeOptionIds);
  }, [activeState, activeOptionIds]);

  const currentOverride = useMemo<MapStateOverride>(() => {
    if (!activeStateId) return createDefaultMapStateOverride('rajasthan-map');
    return overridesByStateId[activeStateId] ?? createDefaultMapStateOverride(activeStateId);
  }, [activeStateId, overridesByStateId]);

  const currentHistory = historyByStateId[activeStateId] ?? { undo: [], redo: [] };
  const isDirty = Boolean(dirtyByStateId[activeStateId]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Fetch local saved override JSON on state load
  useEffect(() => {
    if (!activeStateId || loadedStateIds[activeStateId]) return;
    let cancelled = false;

    fetch(`/api/local-save?stateId=${encodeURIComponent(activeStateId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { exists?: boolean; data?: Partial<MapStateOverride> } | null) => {
        if (cancelled) return;
        setLoadedStateIds((prev) => ({ ...prev, [activeStateId]: true }));
        if (payload?.exists && payload.data) {
          setOverridesByStateId((prev) => ({
            ...prev,
            [activeStateId]: normalizeMapStateOverride(activeStateId, payload.data),
          }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadedStateIds((prev) => ({ ...prev, [activeStateId]: true }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeStateId, loadedStateIds]);

  // Push history + update override
  const commitOverrideChange = useCallback(
    (updater: (prev: MapStateOverride) => MapStateOverride, recordHistory = true) => {
      if (!activeStateId) return;
      setOverridesByStateId((prevMap) => {
        const prev = prevMap[activeStateId] ?? createDefaultMapStateOverride(activeStateId);
        const next = {
          ...updater(prev),
          updatedAt: new Date().toISOString(),
        };
        if (recordHistory) {
          setHistoryByStateId((hMap) => {
            const h = hMap[activeStateId] ?? { undo: [], redo: [] };
            return {
              ...hMap,
              [activeStateId]: {
                undo: [...h.undo.slice(-(MAX_HISTORY - 1)), prev],
                redo: [],
              },
            };
          });
        }
        return { ...prevMap, [activeStateId]: next };
      });
      setDirtyByStateId((d) => ({ ...d, [activeStateId]: true }));
    },
    [activeStateId]
  );

  // Snapshot before starting continuous drag (pointerMove mutates with recordHistory=false)
  const handleBeginDragGesture = useCallback(() => {
    if (!activeStateId) return;
    setOverridesByStateId((prevMap) => {
      const current = prevMap[activeStateId] ?? createDefaultMapStateOverride(activeStateId);
      setHistoryByStateId((hMap) => {
        const h = hMap[activeStateId] ?? { undo: [], redo: [] };
        return {
          ...hMap,
          [activeStateId]: {
            undo: [...h.undo.slice(-(MAX_HISTORY - 1)), current],
            redo: [],
          },
        };
      });
      return prevMap;
    });
  }, [activeStateId]);

  const handleUndo = useCallback(() => {
    if (!activeStateId) return;
    const h = historyByStateId[activeStateId];
    if (!h || h.undo.length === 0) return;

    const previous = h.undo[h.undo.length - 1];
    const current = overridesByStateId[activeStateId] ?? createDefaultMapStateOverride(activeStateId);

    setOverridesByStateId((m) => ({ ...m, [activeStateId]: previous }));
    setHistoryByStateId((m) => ({
      ...m,
      [activeStateId]: {
        undo: h.undo.slice(0, -1),
        redo: [...h.redo.slice(-(MAX_HISTORY - 1)), current],
      },
    }));
    setDirtyByStateId((d) => ({ ...d, [activeStateId]: true }));
  }, [activeStateId, historyByStateId, overridesByStateId]);

  const handleRedo = useCallback(() => {
    if (!activeStateId) return;
    const h = historyByStateId[activeStateId];
    if (!h || h.redo.length === 0) return;

    const next = h.redo[h.redo.length - 1];
    const current = overridesByStateId[activeStateId] ?? createDefaultMapStateOverride(activeStateId);

    setOverridesByStateId((m) => ({ ...m, [activeStateId]: next }));
    setHistoryByStateId((m) => ({
      ...m,
      [activeStateId]: {
        undo: [...h.undo.slice(-(MAX_HISTORY - 1)), current],
        redo: h.redo.slice(0, -1),
      },
    }));
    setDirtyByStateId((d) => ({ ...d, [activeStateId]: true }));
  }, [activeStateId, historyByStateId, overridesByStateId]);

  const handleSaveToDisk = useCallback(async () => {
    if (!activeStateId) return;
    setIsSaving(true);
    try {
      const payload =
        overridesByStateId[activeStateId] ?? createDefaultMapStateOverride(activeStateId);
      const res = await fetch('/api/local-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stateId: activeStateId, data: payload }),
      });
      const json = (await res.json()) as { saved?: boolean; path?: string; error?: string };
      if (!res.ok || !json.saved) {
        showToast(json.error ?? 'Save failed');
        return;
      }
      setDirtyByStateId((d) => ({ ...d, [activeStateId]: false }));
      showToast(`Saved to ${json.path}`);
    } catch {
      showToast('Failed to reach /api/local-save');
    } finally {
      setIsSaving(false);
    }
  }, [activeStateId, overridesByStateId, showToast]);

  const handleResetToDefault = useCallback(async () => {
    if (!activeStateId) return;
    try {
      await fetch(`/api/local-save?stateId=${encodeURIComponent(activeStateId)}`, {
        method: 'DELETE',
      });
      const fresh = createDefaultMapStateOverride(activeStateId);
      setOverridesByStateId((m) => ({ ...m, [activeStateId]: fresh }));
      setHistoryByStateId((h) => ({ ...h, [activeStateId]: { undo: [], redo: [] } }));
      setDirtyByStateId((d) => ({ ...d, [activeStateId]: false }));
      setDraftPathPoints([]);
      setToolMode('select');
      setConfirmingReset(false);
      showToast(`Reset ${activeStateId} to default`);
    } catch {
      showToast('Reset failed');
    }
  }, [activeStateId, showToast]);

  const handleFinishDraftPath = useCallback(() => {
    if (draftPathPoints.length < 2) return;
    const id = `path-${Date.now()}`;
    const labelMap: Record<CustomPathOverride['type'], string> = {
      river: 'नदी पथ',
      circuit: 'परिपथ (Circuit)',
      fault: 'भ्रंश रेखा',
      isobar: 'समदाब / समताप रेखा',
      arrow: 'दिशा तीर',
    };
    const colorMap: Record<CustomPathOverride['type'], string> = {
      river: '#0284C7',
      circuit: '#DC2626',
      fault: '#B91C1C',
      isobar: '#7C3AED',
      arrow: '#059669',
    };
    const newPath: CustomPathOverride = {
      id,
      name: labelMap[newPathType],
      type: newPathType,
      points: draftPathPoints,
      color: colorMap[newPathType],
      strokeWidth: newPathType === 'river' ? 3 : 2.4,
      dashed: newPathType === 'circuit' || newPathType === 'fault',
      showOriginDot: newPathType === 'river',
      showFlowArrows: newPathType === 'river' || newPathType === 'arrow',
      smoothCurve: newPathType !== 'circuit',
    };
    commitOverrideChange((prev) => ({
      ...prev,
      paths: [...prev.paths, newPath],
    }));
    setPathSel({ key: routeKey, id });
    setDraftPathPoints([]);
    setToolMode('select');
  }, [commitOverrideChange, draftPathPoints, newPathType, routeKey]);

  // Global keyboard shortcuts: Ctrl+Z, Ctrl+Y, Ctrl+S, Enter (finish path), Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveToDisk();
        return;
      }

      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.shiftKey)
      ) {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Enter' && toolMode === 'draw-path' && draftPathPoints.length >= 2) {
        e.preventDefault();
        handleFinishDraftPath();
      } else if (e.key === 'Escape' && toolMode !== 'select') {
        e.preventDefault();
        setDraftPathPoints([]);
        setToolMode('select');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [draftPathPoints.length, handleFinishDraftPath, handleRedo, handleSaveToDisk, handleUndo, toolMode]);

  const editablePaths = useMemo(
    () => extractEditablePaths(effectiveState, currentOverride),
    [effectiveState, currentOverride]
  );

  const editablePins = useMemo(
    () => extractEditablePins(effectiveState, currentOverride, editablePaths),
    [effectiveState, currentOverride, editablePaths]
  );

  // Convert selected pin into ActivePinShape for KnowledgePanel notes view
  const selectedPinForKnowledge = useMemo<ActivePinShape | null>(() => {
    if (!selectedPinId) return null;
    const item = editablePins.find((p) => p.id === selectedPinId);
    if (!item) return null;
    return {
      id: item.id,
      type: 'pin',
      label: item.data.subtitle || item.data.title,
      labelHindi: item.data.title,
      coordinates: item.geoCoords ?? unprojectXY(item.data.x, item.data.y),
      color: item.data.color,
      note: item.data.subtitle,
    };
  }, [editablePins, selectedPinId]);

  if (!activeSubject || !activeTopic) {
    return <>{children}</>;
  }
  if (stateSlug && !activeState) {
    return <>{children}</>;
  }

  const handleToggleViewOption = (optId: string) => {
    if (!activeState?.viewOptions) return;
    const target = activeState.viewOptions.find((o) => o.id === optId);
    if (!target) return;

    const next = new Set(activeOptionIds);
    if (target.mode === 'radio') {
      for (const o of activeState.viewOptions) {
        if (o.mode === 'radio' && o.group === target.group) {
          next.delete(o.id);
        }
      }
      next.add(target.id);
    } else {
      if (next.has(target.id)) next.delete(target.id);
      else next.add(target.id);
    }

    setOptionSelectionsByRoute((all) => ({
      ...all,
      [routeKey]: Array.from(next),
    }));
  };

  // Promote-or-update helper so BOTH base state pins and custom pins can be edited seamlessly
  const promoteOrUpdatePin = (
    item: UnifiedEditablePin,
    patch: Partial<CustomPinOverride>,
    recordHistory = true
  ) => {
    commitOverrideChange((prev) => {
      if (!item.isBase) {
        return {
          ...prev,
          pins: prev.pins.map((p) => (p.id === item.id ? { ...p, ...patch } : p)),
        };
      }
      const deletedSet = new Set(prev.deletedPinIds ?? []);
      deletedSet.add(item.id);
      const alreadyPromoted = prev.pins.some((p) => p.id === item.id);
      const nextPins = alreadyPromoted
        ? prev.pins.map((p) => (p.id === item.id ? { ...p, ...patch } : p))
        : [...prev.pins, { ...item.data, ...patch }];
      return {
        ...prev,
        deletedPinIds: Array.from(deletedSet),
        pins: nextPins,
      };
    }, recordHistory);
  };

  const promoteOrUpdatePath = (
    item: UnifiedEditablePath,
    patch: Partial<CustomPathOverride>,
    recordHistory = true
  ) => {
    commitOverrideChange((prev) => {
      if (!item.isBase) {
        return {
          ...prev,
          paths: prev.paths.map((p) => (p.id === item.id ? { ...p, ...patch } : p)),
        };
      }
      const deletedSet = new Set(prev.deletedPathIds ?? []);
      deletedSet.add(item.id);
      const alreadyPromoted = prev.paths.some((p) => p.id === item.id);
      const nextPaths = alreadyPromoted
        ? prev.paths.map((p) => (p.id === item.id ? { ...p, ...patch } : p))
        : [...prev.paths, { ...item.data, ...patch }];
      return {
        ...prev,
        deletedPathIds: Array.from(deletedSet),
        paths: nextPaths,
      };
    }, recordHistory);
  };

  const handleExportPng = async () => {
    if (!svgRef.current) return;
    setIsExporting(true);
    try {
      await exportPngForWord(svgRef.current, activeState?.slug ?? 'rajasthan-map', {
        ...exportOptions,
        fontFamily: currentOverride.typography.fontFamily,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    exportSvgForWord(svgRef.current, activeState?.slug ?? 'rajasthan-map', {
      ...exportOptions,
      fontFamily: currentOverride.typography.fontFamily,
    });
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-white text-slate-900">
      <SubjectNav
        activeSubject={activeSubject}
        activeTopic={activeTopic}
        canExport={Boolean(activeSubject && activeTopic)}
        isExporting={isExporting}
        onSelectDistrict={(slug) => {
          setPinSel({ key: routeKey, id: null });
          setDistrictSel({ key: routeKey, slugs: slug ? [slug as DistrictSlug] : [] });
        }}
        onExportPng={handleExportPng}
        onExportSvg={handleExportSvg}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden bg-white">
        <StateSidebar topic={activeTopic} activeState={activeState} />

        <main className="flex-1 min-w-0 h-full relative bg-white flex flex-col">
          {/* Thin Top Editor Action Bar */}
          <div className="shrink-0 h-9 px-3 bg-white border-b border-slate-300 flex items-center justify-between gap-2 z-20">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentHistory.undo.length === 0}
                onClick={handleUndo}
                title="Undo (Ctrl+Z)"
                className="h-6 px-2 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center gap-1 disabled:opacity-35"
              >
                <Undo2 className="w-3 h-3" /> Undo
              </button>
              <button
                type="button"
                disabled={currentHistory.redo.length === 0}
                onClick={handleRedo}
                title="Redo (Ctrl+Y)"
                className="h-6 px-2 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center gap-1 disabled:opacity-35"
              >
                <Redo2 className="w-3 h-3" /> Redo
              </button>

              <span className="h-4 w-px bg-slate-300 mx-1" />

              <button
                type="button"
                onClick={() => {
                  setDraftPathPoints([]);
                  setToolMode('select');
                }}
                className={`h-6 px-2 border text-[11px] font-semibold flex items-center gap-1 ${
                  toolMode === 'select'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <MousePointer2 className="w-3 h-3" /> Select
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftPathPoints([]);
                  setToolMode(toolMode === 'pin' ? 'select' : 'pin');
                }}
                className={`h-6 px-2 border text-[11px] font-semibold flex items-center gap-1 ${
                  toolMode === 'pin'
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <MapPin className="w-3 h-3" /> Add Pin
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftPathPoints([]);
                  setToolMode(toolMode === 'draw-path' ? 'select' : 'draw-path');
                }}
                className={`h-6 px-2 border text-[11px] font-semibold flex items-center gap-1 ${
                  toolMode === 'draw-path'
                    ? 'bg-sky-700 text-white border-sky-800'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Waves className="w-3 h-3" /> Draw Path
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {toastMsg && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-500 text-emerald-900 text-[10px] font-mono">
                  <Check className="w-3 h-3" />
                  {toastMsg}
                </span>
              )}

              <button
                type="button"
                disabled={!activeStateId || isSaving}
                onClick={handleSaveToDisk}
                title="Save changes permanently to src/data/overrides/ (Ctrl+S)"
                className={`h-6 px-2.5 text-[11px] font-bold flex items-center gap-1 border transition-colors ${
                  isDirty
                    ? 'bg-amber-600 hover:bg-amber-700 border-amber-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-900 text-white'
                } disabled:opacity-40`}
              >
                <Save className="w-3 h-3" />
                {isSaving ? 'Saving...' : isDirty ? 'Save to Disk*' : 'Save to Disk'}
              </button>

              {!confirmingReset ? (
                <button
                  type="button"
                  disabled={!activeStateId}
                  onClick={() => setConfirmingReset(true)}
                  className="h-6 px-2 border border-slate-300 bg-white hover:bg-red-50 text-red-700 text-[11px] font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              ) : (
                <div className="flex items-center gap-1 border border-red-600 bg-red-50 px-1.5 h-6">
                  <span className="text-[10px] font-bold text-red-800">Delete override?</span>
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="px-1.5 bg-red-700 text-white text-[10px] font-bold h-4"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="px-1.5 bg-white border border-slate-300 text-[10px] h-4"
                  >
                    No
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleExportSvg}
                title="Download Vector SVG"
                className="h-6 px-2 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center gap-1"
              >
                <FileCode2 className="w-3 h-3" /> SVG
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportPng}
                title="Download MS Word 300 DPI PNG"
                className="h-6 px-2 border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold flex items-center gap-1 disabled:opacity-40"
              >
                <Download className="w-3 h-3" /> PNG
              </button>

              <button
                type="button"
                onClick={() => setInspectorCollapsed((v) => !v)}
                title={inspectorCollapsed ? 'Open Inspector Panel' : 'Collapse Inspector Panel'}
                className="h-6 px-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
              >
                {inspectorCollapsed ? (
                  <PanelRightOpen className="w-3.5 h-3.5" />
                ) : (
                  <PanelRightClose className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Sub-View / Layer Toggles Bar */}
          {activeState?.viewOptions && activeState.viewOptions.length > 0 && (
            <div className="shrink-0 px-3 py-1 bg-white border-b border-slate-200 flex items-center gap-1.5 flex-wrap z-20">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 mr-1">
                View / Layers:
              </span>
              {activeState.viewOptions.map((opt) => {
                const active = activeOptionIds.has(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleToggleViewOption(opt.id)}
                    className={`px-2 py-0.5 text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.mode === 'checkbox' ? (active ? '☑ ' : '☐ ') : ''}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex-1 min-h-0 relative">
            <StudySvgMap
              activeState={effectiveState}
              override={currentOverride}
              selectedDistrictSlugs={selectedDistrictSlugs}
              selectedPinId={selectedPinId}
              selectedPathId={selectedPathId}
              toolMode={toolMode}
              autoAvoidCallouts={true}
              draftPathPoints={draftPathPoints}
              svgRef={svgRef}
              onSelectDistricts={(slugs) => {
                setPinSel({ key: routeKey, id: null });
                setPathSel({ key: routeKey, id: null });
                setDistrictSel({ key: routeKey, slugs });
              }}
              onSelectPin={(id) => {
                setDistrictSel({ key: routeKey, slugs: [] });
                setPathSel({ key: routeKey, id: null });
                setPinSel({ key: routeKey, id });
              }}
              onSelectPath={(id) => {
                setDistrictSel({ key: routeKey, slugs: [] });
                setPinSel({ key: routeKey, id: null });
                setPathSel({ key: routeKey, id });
              }}
              onDropPinAtSvg={(x, y, coords, nearestSlug) => {
                const distName = DISTRICTS_BY_SLUG[nearestSlug]?.nameHindi ?? nearestSlug;
                const id = `pin-${Date.now()}`;
                const newPin: CustomPinOverride = {
                  id,
                  title: distName,
                  subtitle: `${coords[1].toFixed(2)}°N, ${coords[0].toFixed(2)}°E`,
                  x,
                  y,
                  color: '#DC2626',
                  dotRadius: 4.5,
                  side: x < 740 ? 'left' : 'right',
                  lineStyle: 'elbow',
                };
                commitOverrideChange((prev) => ({
                  ...prev,
                  pins: [...prev.pins, newPin],
                }));
                setPinSel({ key: routeKey, id });
                setToolMode('select');
              }}
              onAddDraftPathPoint={(x, y) => {
                setDraftPathPoints((pts) => [...pts, { x, y }]);
              }}
              onFinishDraftPath={handleFinishDraftPath}
              onBeginDragGesture={handleBeginDragGesture}
              onDragPinMove={(item, x, y) => {
                promoteOrUpdatePin(item, { x, y }, false);
              }}
              onDragCalloutMove={(item, labelPos) => {
                const side: 'left' | 'right' = labelPos.x < item.data.x ? 'left' : 'right';
                promoteOrUpdatePin(
                  item,
                  { labelX: labelPos.x, labelY: labelPos.y, side },
                  false
                );
              }}
              onDragPathWaypoint={(path, pointIndex, x, y) => {
                const nextPts = path.data.points.map((pt, idx) =>
                  idx === pointIndex ? { x, y } : pt
                );
                promoteOrUpdatePath(path, { points: nextPts }, false);
              }}
            />
          </div>
          <div className="hidden">{children}</div>
        </main>

        {/* Collapsible Right-Side Inspector Panel (320px wide) */}
        {!inspectorCollapsed && (
          <aside className="w-[320px] shrink-0 bg-white border-l border-slate-300 flex flex-col h-full overflow-hidden">
            <div className="grid grid-cols-2 border-b border-slate-300 shrink-0">
              <button
                type="button"
                onClick={() => setRightTab('studio')}
                className={`h-8 text-xs font-bold flex items-center justify-center gap-1.5 border-r border-slate-300 transition-colors ${
                  rightTab === 'studio'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Studio Editor
              </button>
              <button
                type="button"
                onClick={() => setRightTab('notes')}
                className={`h-8 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  rightTab === 'notes'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <BookOpenText className="w-3.5 h-3.5" />
                Notes & Tricks
              </button>
            </div>

            {rightTab === 'notes' ? (
              <KnowledgePanel
                activeState={activeState}
                selectedDistrictSlug={selectedDistrictSlugs[0] ?? null}
                selectedPin={selectedPinForKnowledge}
                onClearSelection={() => {
                  setDistrictSel({ key: routeKey, slugs: [] });
                  setPinSel({ key: routeKey, id: null });
                }}
              />
            ) : (
              <CartographyStudio
                override={currentOverride}
                selectedDistrictSlugs={selectedDistrictSlugs}
                selectedPinId={selectedPinId}
                selectedPathId={selectedPathId}
                editablePins={editablePins}
                editablePaths={editablePaths}
                toolMode={toolMode}
                newPathType={newPathType}
                draftPathPoints={draftPathPoints}
                exportOptions={exportOptions}
                isExporting={isExporting}
                onSelectDistricts={(slugs) => {
                  setPinSel({ key: routeKey, id: null });
                  setPathSel({ key: routeKey, id: null });
                  setDistrictSel({ key: routeKey, slugs });
                }}
                onSelectPin={(id) => {
                  setDistrictSel({ key: routeKey, slugs: [] });
                  setPathSel({ key: routeKey, id: null });
                  setPinSel({ key: routeKey, id });
                }}
                onSelectPath={(id) => {
                  setDistrictSel({ key: routeKey, slugs: [] });
                  setPinSel({ key: routeKey, id: null });
                  setPathSel({ key: routeKey, id });
                }}
                onChangeToolMode={setToolMode}
                onChangeNewPathType={setNewPathType}
                onFinishDraftPath={handleFinishDraftPath}
                onCancelDraftPath={() => {
                  setDraftPathPoints([]);
                  setToolMode('select');
                }}
                onUndoDraftPoint={() =>
                  setDraftPathPoints((pts) => pts.slice(0, Math.max(0, pts.length - 1)))
                }
                onUpdateDistricts={(slugs, patch) => {
                  commitOverrideChange((prev) => {
                    const nextDistricts = { ...prev.districts };
                    for (const s of slugs) {
                      const curr = nextDistricts[s] ?? { districtId: s };
                      nextDistricts[s] = { ...curr, ...patch, districtId: s };
                    }
                    return { ...prev, districts: nextDistricts };
                  });
                }}
                onClearDistricts={(slugs) => {
                  commitOverrideChange((prev) => {
                    const nextDistricts = { ...prev.districts };
                    for (const s of slugs) delete nextDistricts[s];
                    return { ...prev, districts: nextDistricts };
                  });
                }}
                onUpdatePalette={(palette) =>
                  commitOverrideChange((prev) => ({ ...prev, palette }))
                }
                onUpdateTypography={(patch) =>
                  commitOverrideChange((prev) => ({
                    ...prev,
                    typography: { ...prev.typography, ...patch },
                  }))
                }
                onAddCustomPin={(pin) => {
                  commitOverrideChange((prev) => ({
                    ...prev,
                    pins: [...prev.pins, pin],
                  }));
                  setPinSel({ key: routeKey, id: pin.id });
                }}
                onUpdatePin={(item, patch) => promoteOrUpdatePin(item, patch, true)}
                onDeletePin={(item) => {
                  commitOverrideChange((prev) => {
                    const nextDeleted = new Set(prev.deletedPinIds ?? []);
                    if (item.isBase || item.id.startsWith('base-')) {
                      nextDeleted.add(item.id);
                    }
                    return {
                      ...prev,
                      deletedPinIds: Array.from(nextDeleted),
                      pins: prev.pins.filter((p) => p.id !== item.id),
                    };
                  });
                  if (selectedPinId === item.id) setPinSel({ key: routeKey, id: null });
                }}
                onAutoSpaceLabels={() => {
                  commitOverrideChange((prev) => ({
                    ...prev,
                    pins: prev.pins.map((p) => ({ ...p, labelX: undefined, labelY: undefined })),
                  }));
                }}
                onUpdatePath={(item, patch) => promoteOrUpdatePath(item, patch, true)}
                onDeletePathLastPoint={(item) => {
                  if (item.data.points.length <= 2) return;
                  promoteOrUpdatePath(
                    item,
                    { points: item.data.points.slice(0, -1) },
                    true
                  );
                }}
                onDeletePath={(item) => {
                  commitOverrideChange((prev) => {
                    const nextDeleted = new Set(prev.deletedPathIds ?? []);
                    if (item.isBase || item.id.startsWith('base-')) {
                      nextDeleted.add(item.id);
                    }
                    return {
                      ...prev,
                      deletedPathIds: Array.from(nextDeleted),
                      paths: prev.paths.filter((p) => p.id !== item.id),
                    };
                  });
                  if (selectedPathId === item.id) setPathSel({ key: routeKey, id: null });
                }}
                onUpdateCanvasPadding={(patch) =>
                  commitOverrideChange((prev) => ({
                    ...prev,
                    canvasPadding: { ...prev.canvasPadding, ...patch },
                  }))
                }
                onUpdateLegendPosition={(legendPosition) =>
                  commitOverrideChange((prev) => ({ ...prev, legendPosition }))
                }
                onChangeExportOptions={(patch) =>
                  setExportOptions((prev) => ({ ...prev, ...patch }))
                }
                onExportPng={handleExportPng}
                onExportSvg={handleExportSvg}
                onImportOverrideJson={(data) => {
                  if (!activeStateId) return;
                  commitOverrideChange(() => normalizeMapStateOverride(activeStateId, data), true);
                  showToast('Imported override JSON');
                }}
              />
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
