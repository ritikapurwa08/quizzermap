import type { FillDirection } from '@/types/map-state';

/**
 * Calibrated Geographic Bounds of Rajasthan (41 Districts WGS84)
 * Matches actual GeoJSON extent: 69.48°E..78.28°E, 23.05°N..30.20°N
 */
export const GEO_BOUNDS = {
  minLng: 69.48,
  maxLng: 78.28,
  minLat: 23.05,
  maxLat: 30.2,
} as const;

/**
 * Wide 1480x1020 SVG ViewBox provides >= 330px pure white margins on both Left and Right sides
 * for uncluttered Smart Elbow Callouts, plus dedicated bottom space for the Legend box.
 */
export const SVG_VIEWBOX = {
  width: 1480,
  height: 1020,
  mapLeft: 360,
  mapTop: 76,
  mapWidth: 760,
  mapHeight: 640,
} as const;

const CENTER_LAT_RAD = (26.625 * Math.PI) / 180;
export const COS_LAT = Math.cos(CENTER_LAT_RAD);

const LNG_SPAN = (GEO_BOUNDS.maxLng - GEO_BOUNDS.minLng) * COS_LAT;
const LAT_SPAN = GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat;
const UNIFORM_SCALE = Math.min(
  SVG_VIEWBOX.mapWidth / LNG_SPAN,
  SVG_VIEWBOX.mapHeight / LAT_SPAN
);

const RENDERED_W = LNG_SPAN * UNIFORM_SCALE;
const RENDERED_H = LAT_SPAN * UNIFORM_SCALE;
const OFFSET_X = SVG_VIEWBOX.mapLeft + (SVG_VIEWBOX.mapWidth - RENDERED_W) / 2;
const OFFSET_Y = SVG_VIEWBOX.mapTop + (SVG_VIEWBOX.mapHeight - RENDERED_H) / 2;

export const MAP_PIXEL_BOUNDS = {
  left: OFFSET_X,
  top: OFFSET_Y,
  right: OFFSET_X + RENDERED_W,
  bottom: OFFSET_Y + RENDERED_H,
  centerX: OFFSET_X + RENDERED_W / 2,
  centerY: OFFSET_Y + RENDERED_H / 2,
  width: RENDERED_W,
  height: RENDERED_H,
} as const;

export function projectLngLat(coords: [number, number]): { x: number; y: number } {
  const [lng, lat] = coords;
  const x = OFFSET_X + (lng - GEO_BOUNDS.minLng) * COS_LAT * UNIFORM_SCALE;
  const y = OFFSET_Y + (GEO_BOUNDS.maxLat - lat) * UNIFORM_SCALE;
  return { x, y };
}

export function unprojectXY(x: number, y: number): [number, number] {
  const lng = GEO_BOUNDS.minLng + (x - OFFSET_X) / (COS_LAT * UNIFORM_SCALE);
  const lat = GEO_BOUNDS.maxLat - (y - OFFSET_Y) / UNIFORM_SCALE;
  return [Number(lng.toFixed(4)), Number(lat.toFixed(4))];
}

export interface SvgBBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

export interface GeoJsonGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

function ringToSvgPath(ring: number[][]): { d: string; pts: Array<{ x: number; y: number }> } {
  const pts: Array<{ x: number; y: number }> = [];
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const pt = projectLngLat([ring[i][0], ring[i][1]]);
    pts.push(pt);
    d += `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
  }
  d += 'Z';
  return { d, pts };
}

export function geoJsonToSvgPathAndBBox(geometry: GeoJsonGeometry): {
  d: string;
  bbox: SvgBBox;
} {
  const rings: number[][][] =
    geometry.type === 'Polygon'
      ? (geometry.coordinates as number[][][])
      : (geometry.coordinates as number[][][][]).flat();

  let d = '';
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const ring of rings) {
    const res = ringToSvgPath(ring);
    d += res.d + ' ';
    for (const p of res.pts) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  }

  return {
    d: d.trim(),
    bbox: {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
    },
  };
}

/**
 * Generates an SVG <path> string inside a district's bounding box for directional partial fills
 * (10% to 100%) strictly clipped by the district's <clipPath>.
 */
export function buildDirectionalFillPath(
  bbox: SvgBBox,
  percent: number,
  direction: FillDirection
): string {
  const f = Math.min(1, Math.max(0.05, percent / 100));
  const { minX, minY, maxX, maxY, width: w, height: h, cx, cy } = bbox;

  if (direction === 'full' || f >= 0.999) {
    return `M${minX},${minY} L${maxX},${minY} L${maxX},${maxY} L${minX},${maxY} Z`;
  }

  if (direction === 'north') {
    const y2 = minY + h * f;
    return `M${minX},${minY} L${maxX},${minY} L${maxX},${y2} L${minX},${y2} Z`;
  }
  if (direction === 'south') {
    const y1 = maxY - h * f;
    return `M${minX},${y1} L${maxX},${y1} L${maxX},${maxY} L${minX},${maxY} Z`;
  }
  if (direction === 'west') {
    const x2 = minX + w * f;
    return `M${minX},${minY} L${x2},${minY} L${x2},${maxY} L${minX},${maxY} Z`;
  }
  if (direction === 'east') {
    const x1 = maxX - w * f;
    return `M${x1},${minY} L${maxX},${minY} L${maxX},${maxY} L${x1},${maxY} Z`;
  }

  if (direction === 'center') {
    const rx = (w / 2) * Math.sqrt(f);
    const ry = (h / 2) * Math.sqrt(f);
    const kx = rx * 0.5522847;
    const ky = ry * 0.5522847;
    return [
      `M${cx},${cy - ry}`,
      `C${cx + kx},${cy - ry} ${cx + rx},${cy - ky} ${cx + rx},${cy}`,
      `C${cx + rx},${cy + ky} ${cx + kx},${cy + ry} ${cx},${cy + ry}`,
      `C${cx - kx},${cy + ry} ${cx - rx},${cy + ky} ${cx - rx},${cy}`,
      `C${cx - rx},${cy - ky} ${cx - kx},${cy - ry} ${cx},${cy - ry} Z`,
    ].join(' ');
  }

  const t = 2 * f;
  const polyUV = (fn: (u: number, v: number) => number): Array<[number, number]> => {
    const corners: Array<[number, number]> = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    const out: Array<[number, number]> = [];
    for (let i = 0; i < 4; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 4];
      const fa = fn(a[0], a[1]);
      const fb = fn(b[0], b[1]);
      const aIn = fa <= t;
      const bIn = fb <= t;
      if (aIn) out.push(a);
      if (aIn !== bIn) {
        const ratio = (t - fa) / (fb - fa);
        out.push([a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio]);
      }
    }
    return out;
  };

  let pts: Array<[number, number]> = [];
  if (direction === 'nw') pts = polyUV((u, v) => u + v);
  else if (direction === 'ne') pts = polyUV((u, v) => 1 - u + v);
  else if (direction === 'sw') pts = polyUV((u, v) => u + (1 - v));
  else if (direction === 'se') pts = polyUV((u, v) => 1 - u + (1 - v));

  if (pts.length === 0) return '';
  return (
    pts
      .map(
        ([u, v], i) =>
          `${i === 0 ? 'M' : 'L'}${(minX + u * w).toFixed(2)},${(minY + v * h).toFixed(2)}`
      )
      .join(' ') + ' Z'
  );
}

/**
 * Generates a smooth Catmull-Rom cubic Bezier (or polygonal when smooth=false) SVG path
 * through SVG-space points, plus evenly spaced midpoint tangents for directional flow arrows.
 */
export function buildSmoothSvgPath(
  pts: Array<{ x: number; y: number }>,
  smooth = true
): {
  d: string;
  arrows: Array<{ x: number; y: number; angleDeg: number }>;
  pts: Array<{ x: number; y: number }>;
} {
  if (pts.length < 2) return { d: '', arrows: [], pts };

  if (!smooth || pts.length === 2) {
    let d = `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
    const arrows: Array<{ x: number; y: number; angleDeg: number }> = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      d += ` L${b.x.toFixed(2)},${b.y.toFixed(2)}`;
      arrows.push({
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        angleDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      });
    }
    return { d, arrows, pts };
  }

  let d = `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
  const arrows: Array<{ x: number; y: number; angleDeg: number }> = [];

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;

    const t = 0.5;
    const mt = 1 - t;
    const mx =
      mt * mt * mt * p1.x +
      3 * mt * mt * t * cp1x +
      3 * mt * t * t * cp2x +
      t * t * t * p2.x;
    const my =
      mt * mt * mt * p1.y +
      3 * mt * mt * t * cp1y +
      3 * mt * t * t * cp2y +
      t * t * t * p2.y;
    const dx =
      3 * mt * mt * (cp1x - p1.x) +
      6 * mt * t * (cp2x - cp1x) +
      3 * t * t * (p2.x - cp2x);
    const dy =
      3 * mt * mt * (cp1y - p1.y) +
      6 * mt * t * (cp2y - cp1y) +
      3 * t * t * (p2.y - cp2y);

    arrows.push({
      x: mx,
      y: my,
      angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
    });
  }

  return { d, arrows, pts };
}

/**
 * Generates a smooth Catmull-Rom cubic Bezier SVG path through geographic points,
 * plus evenly spaced midpoint tangents for directional flow arrows.
 */
export function buildSmoothRiverPath(coords: [number, number][]): {
  d: string;
  arrows: Array<{ x: number; y: number; angleDeg: number }>;
  pts: Array<{ x: number; y: number }>;
} {
  return buildSmoothSvgPath(coords.map(projectLngLat), true);
}
