'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { BookOpenText, SlidersHorizontal } from 'lucide-react';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import { getMapState, getSubject, getTopic } from '@/data/subjects';
import { findNearestDistrictSlug } from '@/data/rajasthan-places';
import { exportPngForWord, exportSvgForWord } from '@/lib/svg-export';
import type {
  CircuitRoute,
  DistrictIconItem,
  DistrictSlug,
  DistrictStyleRule,
  ExternalCallout,
  MapState,
  RiverFlowPath,
} from '@/types/map-state';
import StudySvgMap, { type ActivePinShape, type StudioToolMode } from './map/StudySvgMap';
import SubjectNav from './layout/SubjectNav';
import StateSidebar from './layout/StateSidebar';
import KnowledgePanel from './layout/KnowledgePanel';
import CartographyStudio from './studio/CartographyStudio';

interface StudioEdits {
  districtOverrides: Record<string, DistrictStyleRule>;
  extraPins: ActivePinShape[];
  extraCallouts: ExternalCallout[];
  calloutPosOverrides: Record<string, { x: number; y: number }>;
  extraRivers: RiverFlowPath[];
  extraCircuits: CircuitRoute[];
  extraIcons: DistrictIconItem[];
  iconOffsetOverrides: Record<string, { dx: number; dy: number }>;
}

const EMPTY_EDITS: StudioEdits = {
  districtOverrides: {},
  extraPins: [],
  extraCallouts: [],
  calloutPosOverrides: {},
  extraRivers: [],
  extraCircuits: [],
  extraIcons: [],
  iconOffsetOverrides: {},
};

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
  const [rightTab, setRightTab] = useState<'notes' | 'studio'>('notes');
  const [toolMode, setToolMode] = useState<StudioToolMode>('select');
  const [autoAvoidCallouts, setAutoAvoidCallouts] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [editsByRoute, setEditsByRoute] = useState<Record<string, StudioEdits>>({});
  const [optionSelectionsByRoute, setOptionSelectionsByRoute] = useState<Record<string, string[]>>(
    {}
  );
  const [draftRiverPoints, setDraftRiverPoints] = useState<[number, number][]>([]);
  const [draftCircuitStops, setDraftCircuitStops] = useState<CircuitRoute['stops']>([]);

  const [districtSel, setDistrictSel] = useState<{ key: string; slug: string | null }>({
    key: routeKey,
    slug: null,
  });
  const [pinSel, setPinSel] = useState<{ key: string; pin: ActivePinShape | null }>({
    key: routeKey,
    pin: null,
  });

  const selectedDistrictSlug = districtSel.key === routeKey ? districtSel.slug : null;
  const selectedPin = pinSel.key === routeKey ? pinSel.pin : null;

  const activeSubject = getSubject(subjectSlug);
  const activeTopic = activeSubject ? getTopic(subjectSlug, topicSlug) : undefined;
  const activeState =
    activeSubject && activeTopic && stateSlug
      ? getMapState(subjectSlug, topicSlug, stateSlug) ?? null
      : null;

  const activeOptionIds = useMemo(() => {
    if (!activeState?.viewOptions) return new Set<string>();
    const saved = optionSelectionsByRoute[routeKey];
    if (saved) return new Set(saved);
    return new Set(
      activeState.viewOptions.filter((o) => o.defaultActive).map((o) => o.id)
    );
  }, [activeState, optionSelectionsByRoute, routeKey]);

  const currentEdits = editsByRoute[routeKey] ?? EMPTY_EDITS;

  const effectiveState = useMemo(() => {
    if (!activeState) return null;
    const withOptions = applyViewOptions(activeState, activeOptionIds);
    return {
      ...withOptions,
      externalCallouts: withOptions.externalCallouts?.map((c) =>
        currentEdits.calloutPosOverrides[c.id]
          ? { ...c, labelPos: currentEdits.calloutPosOverrides[c.id] }
          : c
      ),
      districtIcons: withOptions.districtIcons?.map((ic) =>
        currentEdits.iconOffsetOverrides[ic.id]
          ? { ...ic, offset: currentEdits.iconOffsetOverrides[ic.id] }
          : ic
      ),
    };
  }, [activeState, activeOptionIds, currentEdits.calloutPosOverrides, currentEdits.iconOffsetOverrides]);

  if (!activeSubject || !activeTopic) {
    return <>{children}</>;
  }
  if (stateSlug && !activeState) {
    return <>{children}</>;
  }

  const updateCurrentEdits = (updater: (prev: StudioEdits) => StudioEdits) => {
    setEditsByRoute((all) => ({
      ...all,
      [routeKey]: updater(all[routeKey] ?? EMPTY_EDITS),
    }));
  };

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

  const mergedExtraCallouts = currentEdits.extraCallouts.map((c) =>
    currentEdits.calloutPosOverrides[c.id]
      ? { ...c, labelPos: currentEdits.calloutPosOverrides[c.id] }
      : c
  );

  const mergedExtraIcons = currentEdits.extraIcons.map((ic) =>
    currentEdits.iconOffsetOverrides[ic.id]
      ? { ...ic, offset: currentEdits.iconOffsetOverrides[ic.id] }
      : ic
  );

  const handleSelectDistrict = (slug: string | null) => {
    setPinSel({ key: routeKey, pin: null });
    setDistrictSel({ key: routeKey, slug });
  };

  const handleSelectPin = (pin: ActivePinShape | null) => {
    setDistrictSel({ key: routeKey, slug: null });
    setPinSel({ key: routeKey, pin });
  };

  const handleMapClickCoordinate = (
    coords: [number, number],
    clickedSlug: DistrictSlug | null
  ) => {
    const resolvedSlug = clickedSlug ?? findNearestDistrictSlug(coords);
    const distName = DISTRICTS_BY_SLUG[resolvedSlug]?.nameHindi ?? resolvedSlug;

    if (toolMode === 'add-river') {
      setDraftRiverPoints((pts) => [...pts, coords]);
    } else if (toolMode === 'add-circuit') {
      setDraftCircuitStops((stops) => [
        ...stops,
        {
          id: `stop-${Date.now()}-${stops.length}`,
          label: distName,
          coordinates: coords,
          districtSlug: resolvedSlug,
        },
      ]);
    } else if (toolMode === 'geo-pin') {
      const id = `pin-${Date.now()}`;
      updateCurrentEdits((prev) => ({
        ...prev,
        extraPins: [
          ...prev.extraPins,
          {
            id,
            type: 'pin',
            label: `${coords[1].toFixed(2)}°N, ${coords[0].toFixed(2)}°E`,
            labelHindi: distName,
            coordinates: coords,
            icon: 'site',
            color: '#DC2626',
            note: `Custom pin in ${distName}`,
          },
        ],
        extraCallouts: [
          ...prev.extraCallouts,
          {
            id: `ext-${id}`,
            anchor: coords,
            labelHi: distName,
            labelEn: `${coords[1].toFixed(2)}°N, ${coords[0].toFixed(2)}°E`,
            color: '#DC2626',
            side: 'auto',
          },
        ],
      }));
      setToolMode('select');
    }
  };

  const handleExportPng = async () => {
    if (!svgRef.current) return;
    setIsExporting(true);
    try {
      await exportPngForWord(svgRef.current, activeState?.slug ?? 'rajasthan-map', 3);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    exportSvgForWord(svgRef.current, activeState?.slug ?? 'rajasthan-map');
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-white text-slate-900">
      <SubjectNav
        activeSubject={activeSubject}
        activeTopic={activeTopic}
        canExport={Boolean(activeSubject && activeTopic)}
        isExporting={isExporting}
        onSelectDistrict={handleSelectDistrict}
        onExportPng={handleExportPng}
        onExportSvg={handleExportSvg}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden bg-white">
        <StateSidebar topic={activeTopic} activeState={activeState} />

        <main className="flex-1 min-w-0 h-full relative bg-white flex flex-col">
          {/* Sub-View / Layer Toggles Bar (Köppen vs Trewartha, Isohyets, Isobars/Isotherms) */}
          {activeState?.viewOptions && activeState.viewOptions.length > 0 && (
            <div className="shrink-0 px-3 py-1.5 bg-white border-b border-slate-200 flex items-center gap-1.5 flex-wrap z-20">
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
                    className={`px-2.5 py-1 text-xs font-semibold border transition-colors ${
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
              selectedDistrictSlug={selectedDistrictSlug}
              selectedPinId={selectedPin?.id ?? null}
              toolMode={toolMode}
              autoAvoidCallouts={autoAvoidCallouts}
              districtOverrides={currentEdits.districtOverrides}
              extraPins={currentEdits.extraPins}
              extraCallouts={mergedExtraCallouts}
              extraRivers={currentEdits.extraRivers}
              extraCircuits={currentEdits.extraCircuits}
              extraIcons={mergedExtraIcons}
              draftRiverPoints={draftRiverPoints}
              svgRef={svgRef}
              onSelectDistrict={handleSelectDistrict}
              onSelectPin={handleSelectPin}
              onMoveCallout={(id, pos) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  calloutPosOverrides: { ...prev.calloutPosOverrides, [id]: pos },
                }))
              }
              onMoveDistrictIcon={(id, offset) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  iconOffsetOverrides: { ...prev.iconOffsetOverrides, [id]: offset },
                }))
              }
              onMapClickCoordinate={handleMapClickCoordinate}
            />
          </div>
          <div className="hidden">{children}</div>
        </main>

        <aside className="w-[395px] shrink-0 bg-white border-l border-slate-300 flex flex-col h-full overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-300 shrink-0">
            <button
              type="button"
              onClick={() => setRightTab('notes')}
              className={`h-9 text-xs font-bold flex items-center justify-center gap-1.5 border-r border-slate-300 transition-colors ${
                rightTab === 'notes'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BookOpenText className="w-3.5 h-3.5" />
              Notes & Tricks
            </button>
            <button
              type="button"
              onClick={() => setRightTab('studio')}
              className={`h-9 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                rightTab === 'studio'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Cartography Studio
            </button>
          </div>

          {rightTab === 'notes' ? (
            <KnowledgePanel
              activeState={activeState}
              selectedDistrictSlug={selectedDistrictSlug}
              selectedPin={selectedPin}
              onClearSelection={() => {
                setDistrictSel({ key: routeKey, slug: null });
                setPinSel({ key: routeKey, pin: null });
              }}
            />
          ) : (
            <CartographyStudio
              selectedDistrictSlug={selectedDistrictSlug}
              toolMode={toolMode}
              autoAvoidCallouts={autoAvoidCallouts}
              districtOverrides={currentEdits.districtOverrides}
              extraPins={currentEdits.extraPins}
              extraCallouts={mergedExtraCallouts}
              extraRivers={currentEdits.extraRivers}
              extraCircuits={currentEdits.extraCircuits}
              extraIcons={mergedExtraIcons}
              draftRiverPoints={draftRiverPoints}
              draftCircuitStops={draftCircuitStops}
              onChangeToolMode={setToolMode}
              onToggleAutoAvoid={() => setAutoAvoidCallouts((v) => !v)}
              onApplyDistrictRule={(rule) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  districtOverrides: { ...prev.districtOverrides, [rule.slug]: rule },
                }))
              }
              onClearDistrictRule={(slug) =>
                updateCurrentEdits((prev) => {
                  const next = { ...prev.districtOverrides };
                  delete next[slug];
                  return { ...prev, districtOverrides: next };
                })
              }
              onAddPin={(pin, withCallout) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraPins: [...prev.extraPins, pin],
                  extraCallouts: withCallout
                    ? [
                        ...prev.extraCallouts,
                        {
                          id: `ext-${pin.id}`,
                          anchor: pin.coordinates,
                          labelHi: pin.labelHindi || pin.label,
                          labelEn: pin.labelHindi ? pin.label : undefined,
                          color: pin.color,
                          side: 'auto',
                        },
                      ]
                    : prev.extraCallouts,
                }))
              }
              onAddExternalCallout={(callout) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraCallouts: [...prev.extraCallouts, callout],
                }))
              }
              onRemoveExternalCallout={(id) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraCallouts: prev.extraCallouts.filter((c) => c.id !== id),
                }))
              }
              onFinishDraftRiver={(nameHindi, color) => {
                if (draftRiverPoints.length < 2) return;
                const [origin, ...waypoints] = draftRiverPoints;
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraRivers: [
                    ...prev.extraRivers,
                    {
                      id: `river-${Date.now()}`,
                      name: nameHindi,
                      nameHindi,
                      color,
                      origin,
                      waypoints,
                      width: 3,
                    },
                  ],
                }));
                setDraftRiverPoints([]);
                setToolMode('select');
              }}
              onCancelDraftRiver={() => {
                setDraftRiverPoints([]);
                setToolMode('select');
              }}
              onRemoveRiver={(id) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraRivers: prev.extraRivers.filter((r) => r.id !== id),
                }))
              }
              onFinishDraftCircuit={(name, color, dashed) => {
                if (draftCircuitStops.length < 2) return;
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraCircuits: [
                    ...prev.extraCircuits,
                    {
                      id: `circuit-${Date.now()}`,
                      name,
                      color,
                      dashed,
                      stops: draftCircuitStops,
                    },
                  ],
                }));
                setDraftCircuitStops([]);
                setToolMode('select');
              }}
              onCancelDraftCircuit={() => {
                setDraftCircuitStops([]);
                setToolMode('select');
              }}
              onRemoveCircuit={(id) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraCircuits: prev.extraCircuits.filter((c) => c.id !== id),
                }))
              }
              onAddDistrictIcon={(item) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraIcons: [...prev.extraIcons, item],
                }))
              }
              onRemoveDistrictIcon={(id) =>
                updateCurrentEdits((prev) => ({
                  ...prev,
                  extraIcons: prev.extraIcons.filter((ic) => ic.id !== id),
                }))
              }
              onResetAll={() => {
                setEditsByRoute((all) => {
                  const next = { ...all };
                  delete next[routeKey];
                  return next;
                });
                setDraftRiverPoints([]);
                setDraftCircuitStops([]);
                setToolMode('select');
              }}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
