import { projectLngLat } from './svg-projection';
import type {
  CustomPathOverride,
  CustomPinOverride,
  MapStateOverride,
} from '@/types/editor-overrides';
import type {
  DistrictSlug,
  DistrictStyleRule,
  ExternalCallout,
  MapShape,
  MapState,
} from '@/types/map-state';

export type ActivePinShape = Extract<MapShape, { type: 'pin' }>;

export interface UnifiedEditablePin {
  id: string;
  isBase: boolean;
  /** True when the anchor inside the map should render a visible marker dot (vs line-only annotation) */
  renderMapDot: boolean;
  data: CustomPinOverride;
  /** Optional base coordinates if sourced from GeoJSON/lat-lng */
  geoCoords?: [number, number];
}

export interface UnifiedEditablePath {
  id: string;
  isBase: boolean;
  data: CustomPathOverride;
}

function isNearAnchor(a: [number, number], b: [number, number], thresholdDeg = 0.08): boolean {
  return Math.abs(a[0] - b[0]) < thresholdDeg && Math.abs(a[1] - b[1]) < thresholdDeg;
}

/**
 * Merges base TypeScript district rules with saved JSON district overrides.
 */
export function buildMergedDistrictStyleMap(
  activeState: MapState | null,
  override: MapStateOverride
): Map<DistrictSlug, DistrictStyleRule> {
  const map = new Map<DistrictSlug, DistrictStyleRule>();

  for (const group of activeState?.districtGroups ?? []) {
    for (const slug of group.districts) {
      if (!map.has(slug)) {
        map.set(slug, {
          slug,
          color: group.color,
          secondaryColor: group.secondaryColor,
          fillPercent: group.fillPercent ?? 100,
          direction: group.direction ?? 'full',
          pattern: group.pattern ?? 'solid',
          fillOpacity: group.fillOpacity ?? 0.72,
          strokeColor: group.strokeColor,
        });
      }
    }
  }

  for (const rule of activeState?.districtOverrides ?? []) {
    map.set(rule.slug, rule);
  }

  for (const [slugStr, ov] of Object.entries(override.districts)) {
    const slug = slugStr as DistrictSlug;
    if (ov.hidden) {
      map.delete(slug);
      continue;
    }
    const existing = map.get(slug);
    map.set(slug, {
      slug,
      color: ov.fill ?? existing?.color ?? '#F59E0B',
      secondaryColor: ov.hatch ? (ov.hatchColor ?? existing?.secondaryColor ?? '#0EA5E9') : undefined,
      fillPercent: ov.fillPercent ?? existing?.fillPercent ?? 100,
      direction: ov.fillDirection ?? existing?.direction ?? 'full',
      pattern: ov.hatch ? 'diagonal-hatch' : 'solid',
      fillOpacity: existing?.fillOpacity ?? 0.74,
      strokeColor: existing?.strokeColor,
    });
  }

  return map;
}

/**
 * Unifies base state rivers & circuits with custom/edited paths from MapStateOverride.
 */
export function extractEditablePaths(
  activeState: MapState | null,
  override: MapStateOverride
): UnifiedEditablePath[] {
  const deleted = new Set(override.deletedPathIds ?? []);
  const result: UnifiedEditablePath[] = [];

  for (const river of activeState?.rivers ?? []) {
    const id = `base-river-${river.id}`;
    if (deleted.has(id)) continue;
    const pts = [river.origin, ...river.waypoints].map((c) => {
      const p = projectLngLat(c);
      return { x: Number(p.x.toFixed(1)), y: Number(p.y.toFixed(1)) };
    });
    result.push({
      id,
      isBase: true,
      data: {
        id,
        name: river.nameHindi || river.name,
        type: 'river',
        points: pts,
        color: river.color,
        strokeWidth: river.width ?? 3,
        dashed: false,
        showOriginDot: !river.hideOriginBadge,
        showFlowArrows: true,
        smoothCurve: true,
      },
    });
  }

  for (const circuit of activeState?.circuits ?? []) {
    const id = `base-circuit-${circuit.id}`;
    if (deleted.has(id)) continue;
    const pts = circuit.stops.map((s) => {
      const p = projectLngLat(s.coordinates);
      return { x: Number(p.x.toFixed(1)), y: Number(p.y.toFixed(1)) };
    });
    result.push({
      id,
      isBase: true,
      data: {
        id,
        name: circuit.name,
        type: 'circuit',
        points: pts,
        color: circuit.color,
        strokeWidth: 2.4,
        dashed: circuit.dashed !== false,
        showOriginDot: false,
        showFlowArrows: false,
        smoothCurve: false,
      },
    });
  }

  for (const p of override.paths) {
    result.push({ id: p.id, isBase: false, data: p });
  }

  return result;
}

/**
 * Unifies base state pins/callouts/auto-promoted items with custom/edited pins from MapStateOverride.
 * Guarantees 100% of labels route to External Smart Elbow Callouts (ZERO inline text boxes).
 */
export function extractEditablePins(
  activeState: MapState | null,
  override: MapStateOverride,
  activePaths: UnifiedEditablePath[]
): UnifiedEditablePin[] {
  const deleted = new Set(override.deletedPinIds ?? []);
  const mapCenterX = 740;
  const baseAnchors: [number, number][] = [];
  const items: UnifiedEditablePin[] = [];

  const pushBaseItem = (
    id: string,
    anchor: [number, number],
    title: string,
    subtitle: string | undefined,
    color: string,
    renderMapDot: boolean,
    sideHint?: ExternalCallout['side'],
    labelPos?: { x: number; y: number },
    lineStyle?: 'elbow' | 'straight',
    radius = 4.2
  ) => {
    if (deleted.has(id)) return;
    baseAnchors.push(anchor);
    const pt = projectLngLat(anchor);
    const side: 'left' | 'right' =
      sideHint === 'left' || sideHint === 'right'
        ? sideHint
        : pt.x < mapCenterX
          ? 'left'
          : 'right';
    items.push({
      id,
      isBase: true,
      renderMapDot,
      geoCoords: anchor,
      data: {
        id,
        title,
        subtitle,
        x: Number(pt.x.toFixed(1)),
        y: Number(pt.y.toFixed(1)),
        color,
        dotRadius: radius,
        side,
        labelX: labelPos?.x,
        labelY: labelPos?.y,
        lineStyle: lineStyle ?? 'elbow',
      },
    });
  };

  // 1. Explicit externalCallouts from base state
  for (const ec of activeState?.externalCallouts ?? []) {
    pushBaseItem(
      `base-ec-${ec.id}`,
      ec.anchor,
      ec.labelHi,
      ec.labelEn,
      ec.color ?? '#334155',
      false,
      ec.side,
      ec.labelPos,
      ec.lineStyle
    );
  }

  const hasNearbyBase = (coords: [number, number]) =>
    baseAnchors.some((existing) => isNearAnchor(existing, coords));

  // 2. Base shapes pins
  const statePins = (activeState?.shapes ?? []).filter(
    (s): s is ActivePinShape => s.type === 'pin'
  );
  for (const pin of statePins) {
    if (hasNearbyBase(pin.coordinates)) continue;
    pushBaseItem(
      `base-pin-${pin.id}`,
      pin.coordinates,
      pin.labelHindi || pin.label,
      pin.labelHindi && pin.label !== pin.labelHindi ? pin.label : undefined,
      pin.color,
      true
    );
  }

  // 3. Base river origins (for non-deleted rivers where hideOriginBadge is false)
  for (const river of activeState?.rivers ?? []) {
    if (river.hideOriginBadge) continue;
    const riverPathId = `base-river-${river.id}`;
    if (!activePaths.some((p) => p.id === riverPathId)) continue;
    if (hasNearbyBase(river.origin)) continue;
    pushBaseItem(
      `base-river-org-${river.id}`,
      river.origin,
      river.originLabel ?? `उद्गम: ${river.nameHindi}`,
      river.name !== river.nameHindi ? river.name : undefined,
      river.color,
      false
    );
  }

  // 4. Base labels
  for (const lbl of activeState?.labels ?? []) {
    if (hasNearbyBase(lbl.coordinates)) continue;
    pushBaseItem(
      `base-lbl-${lbl.id}`,
      lbl.coordinates,
      lbl.text,
      lbl.subtext,
      lbl.color ?? '#334155',
      false
    );
  }

  // 5. Base line badges (isobars / isotherms / isohyets)
  for (const shape of activeState?.shapes ?? []) {
    if (
      shape.type === 'line' &&
      shape.showLabelBadge &&
      shape.label &&
      shape.coordinates.length > 0
    ) {
      const first = shape.coordinates[0];
      const last = shape.coordinates[shape.coordinates.length - 1];
      const anchor =
        shape.labelAt === 'end'
          ? last
          : shape.labelAt === 'start'
            ? first
            : first[0] <= 73.5
              ? first
              : last;
      if (hasNearbyBase(anchor)) continue;
      pushBaseItem(`base-line-${shape.id}`, anchor, shape.label, undefined, shape.color, false);
    }
  }

  // 6. Base circuit stops
  for (const circuit of activeState?.circuits ?? []) {
    const cPathId = `base-circuit-${circuit.id}`;
    if (!activePaths.some((p) => p.id === cPathId)) continue;
    circuit.stops.forEach((stop, idx) => {
      if (hasNearbyBase(stop.coordinates)) return;
      pushBaseItem(
        `base-stop-${circuit.id}-${stop.id}`,
        stop.coordinates,
        `${idx + 1}. ${stop.label}`,
        circuit.name,
        circuit.color,
        false
      );
    });
  }

  // 7. Custom / Edited user pins from MapStateOverride
  for (const pin of override.pins) {
    items.push({
      id: pin.id,
      isBase: false,
      renderMapDot: true,
      data: pin,
    });
  }

  return items;
}
