import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import type { MapCalloutLabel, MapShape, MapState } from '@/types/map-state';

export interface CustomShapeCollections {
  polygons: FeatureCollection<Polygon>;
  solidLines: FeatureCollection<LineString>;
  dashedLines: FeatureCollection<LineString>;
  pins: FeatureCollection<Point>;
  callouts: FeatureCollection<Point>;
}

const EMPTY_FC = <T extends Polygon | LineString | Point>(): FeatureCollection<T> => ({
  type: 'FeatureCollection',
  features: [],
});

/**
 * Converts a MapState's shapes and callout labels into GeoJSON FeatureCollections
 * ready for MapLibre GL sources.
 */
export function buildStateGeoJson(state: MapState | null): CustomShapeCollections {
  if (!state) {
    return {
      polygons: EMPTY_FC<Polygon>(),
      solidLines: EMPTY_FC<LineString>(),
      dashedLines: EMPTY_FC<LineString>(),
      pins: EMPTY_FC<Point>(),
      callouts: EMPTY_FC<Point>(),
    };
  }

  const polygons: Feature<Polygon>[] = [];
  const solidLines: Feature<LineString>[] = [];
  const dashedLines: Feature<LineString>[] = [];
  const pins: Feature<Point>[] = [];

  for (const shape of state.shapes ?? []) {
    if (shape.type === 'polygon') {
      polygons.push({
        type: 'Feature',
        id: shape.id,
        properties: {
          id: shape.id,
          label: shape.label ?? '',
          fillColor: shape.fillColor,
          fillOpacity: shape.fillOpacity ?? 0.25,
          strokeColor: shape.strokeColor ?? shape.fillColor,
          strokeWidth: shape.strokeWidth ?? 2,
          note: shape.note ?? '',
        },
        geometry: {
          type: 'Polygon',
          coordinates: shape.coordinates,
        },
      });
    } else if (shape.type === 'line') {
      const feature: Feature<LineString> = {
        type: 'Feature',
        id: shape.id,
        properties: {
          id: shape.id,
          label: shape.label ?? '',
          color: shape.color,
          width: shape.width ?? 3,
          glow: shape.glow ?? false,
          note: shape.note ?? '',
        },
        geometry: {
          type: 'LineString',
          coordinates: shape.coordinates,
        },
      };
      if (shape.dashed && shape.dashed.length > 0) {
        dashedLines.push(feature);
      } else {
        solidLines.push(feature);
      }
    } else if (shape.type === 'pin') {
      pins.push({
        type: 'Feature',
        id: shape.id,
        properties: {
          id: shape.id,
          label: shape.label,
          labelHindi: shape.labelHindi ?? '',
          icon: shape.icon ?? 'dot',
          color: shape.color,
          size: shape.size ?? 'md',
          labelPosition: shape.labelPosition ?? 'top',
          note: shape.note ?? '',
        },
        geometry: {
          type: 'Point',
          coordinates: shape.coordinates,
        },
      });
    }
  }

  const callouts: Feature<Point>[] = (state.labels ?? []).map((lbl: MapCalloutLabel) => ({
    type: 'Feature',
    id: lbl.id,
    properties: {
      id: lbl.id,
      text: lbl.subtext ? `${lbl.text}\n${lbl.subtext}` : lbl.text,
      color: lbl.color ?? '#F8FAFC',
      size: lbl.size === 'lg' ? 14 : lbl.size === 'sm' ? 10.5 : 12,
      rotate: lbl.rotate ?? 0,
    },
    geometry: {
      type: 'Point',
      coordinates: lbl.coordinates,
    },
  }));

  return {
    polygons: { type: 'FeatureCollection', features: polygons },
    solidLines: { type: 'FeatureCollection', features: solidLines },
    dashedLines: { type: 'FeatureCollection', features: dashedLines },
    pins: { type: 'FeatureCollection', features: pins },
    callouts: { type: 'FeatureCollection', features: callouts },
  };
}

/**
 * Extracts all pin shapes from a MapState for optional interactive HTML/React markers or hover cards.
 */
export function getStatePins(state: MapState | null): Extract<MapShape, { type: 'pin' }>[] {
  if (!state?.shapes) return [];
  return state.shapes.filter((s): s is Extract<MapShape, { type: 'pin' }> => s.type === 'pin');
}
