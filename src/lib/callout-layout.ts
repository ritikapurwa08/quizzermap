import { MAP_PIXEL_BOUNDS, SVG_VIEWBOX, projectLngLat } from './svg-projection';
import type { ExternalCallout } from '@/types/map-state';

export interface ResolvedExternalCallout {
  callout: ExternalCallout;
  anchorX: number;
  anchorY: number;
  labelX: number;
  labelY: number;
  elbowX: number;
  elbowY: number;
  lineEndX: number;
  lineEndY: number;
  side: 'left' | 'right';
  boxX: number;
  boxY: number;
  boxWidth: number;
  boxHeight: number;
  lines: Array<{ text: string; isSub?: boolean }>;
}

const MAX_BOX_WIDTH = 312;
const MIN_BOX_WIDTH = 158;
const LINE_HEIGHT = 12.5;
const VERT_PADDING = 9;
const LEFT_MARGIN_LIMIT = 336;
const RIGHT_MARGIN_START = 1144;

function wrapTextToLines(text: string, maxChars = 40): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function buildCalloutBoxMetrics(c: ExternalCallout) {
  const hiLines = wrapTextToLines(c.labelHi, 40).map((text) => ({ text, isSub: false }));
  const enLines = c.labelEn
    ? wrapTextToLines(c.labelEn, 44).map((text) => ({ text, isSub: true }))
    : [];
  const lines = [...hiLines, ...enLines].slice(0, 4);

  const longest = Math.max(...lines.map((l) => l.text.length), 10);
  const boxWidth = Math.min(MAX_BOX_WIDTH, Math.max(MIN_BOX_WIDTH, longest * 6.2 + 22));
  const boxHeight = Math.max(24, lines.length * LINE_HEIGHT + VERT_PADDING);
  return { lines, boxWidth, boxHeight };
}

function computeElbowGeometry(
  anchorX: number,
  anchorY: number,
  labelX: number,
  labelY: number,
  boxWidth: number,
  boxHeight: number,
  side: 'left' | 'right'
) {
  const boxX = labelX - boxWidth / 2;
  const boxY = labelY - boxHeight / 2;
  const lineEndX = side === 'left' ? boxX + boxWidth : boxX;
  const lineEndY = labelY;

  const dy = labelY - anchorY;
  const horizSpan = Math.abs(anchorX - lineEndX);

  // Clean 45-degree orthogonal elbow step, clamped so horizontal landing stays crisp and straight
  const step = Math.min(Math.abs(dy), Math.max(10, horizSpan - 14));
  const elbowX = side === 'left' ? anchorX - step : anchorX + step;
  const elbowY = labelY;

  return { boxX, boxY, lineEndX, lineEndY, elbowX, elbowY };
}

/**
 * Smart Elbow Leader Line Algorithm:
 * 1. Side Assignment: western half -> Left outer margin column, eastern half -> Right outer margin column.
 * 2. Zero-Crossing Y-Sort: sorts pins strictly top-to-bottom by anchorY and distributes outer boxes
 *    evenly so boxes never overlap and leader lines never cross.
 * 3. 45° Orthogonal Elbow: (anchorX, anchorY) -> (elbowX, labelY) -> horizontal straight to (lineEndX, labelY).
 * 4. Manual Drag Override: recalculates elbow dynamically when dragged.
 */
export function resolveExternalCallouts(
  callouts: ExternalCallout[],
  autoAvoid = true,
  maxAllowedBottom = 770
): ResolvedExternalCallout[] {
  const leftColumnCenter = LEFT_MARGIN_LIMIT / 2 + 6;
  const rightColumnCenter = (RIGHT_MARGIN_START + SVG_VIEWBOX.width) / 2 - 6;

  const items: ResolvedExternalCallout[] = callouts.map((c) => {
    const pt = projectLngLat(c.anchor);
    const { lines, boxWidth, boxHeight } = buildCalloutBoxMetrics(c);

    let side: 'left' | 'right';
    if (c.labelPos) {
      side = c.labelPos.x < pt.x ? 'left' : 'right';
    } else if (c.side === 'left' || c.side === 'right') {
      side = c.side;
    } else {
      side = pt.x < MAP_PIXEL_BOUNDS.centerX ? 'left' : 'right';
    }

    const labelX = c.labelPos
      ? c.labelPos.x
      : side === 'left'
        ? Math.min(LEFT_MARGIN_LIMIT - boxWidth / 2, Math.max(boxWidth / 2 + 12, leftColumnCenter))
        : Math.max(
            RIGHT_MARGIN_START + boxWidth / 2,
            Math.min(SVG_VIEWBOX.width - boxWidth / 2 - 12, rightColumnCenter)
          );

    const labelY = c.labelPos
      ? c.labelPos.y
      : Math.min(Math.max(pt.y, 68 + boxHeight / 2), maxAllowedBottom - boxHeight / 2);

    const geom = computeElbowGeometry(pt.x, pt.y, labelX, labelY, boxWidth, boxHeight, side);

    return {
      callout: c,
      anchorX: pt.x,
      anchorY: pt.y,
      labelX,
      labelY,
      side,
      boxWidth,
      boxHeight,
      lines,
      ...geom,
    };
  });

  if (autoAvoid) {
    const resolveColumn = (col: ResolvedExternalCallout[]) => {
      if (col.length === 0) return;
      // Sort strictly top-to-bottom by anchorY so leader lines NEVER cross
      col.sort((a, b) => a.anchorY - b.anchorY);

      const minY = 66;
      const availableH = maxAllowedBottom - minY;
      const totalBoxH = col.reduce((sum, item) => sum + item.boxHeight, 0);
      // Maintain >= 30px center spacing when space permits, or even gap if crowded
      const idealGap = col.length > 1 ? Math.min(18, Math.max(6, (availableH - totalBoxH) / (col.length - 1))) : 14;
      const gap = Math.max(8, Math.min(16, idealGap));

      for (let i = 0; i < col.length; i++) {
        const curr = col[i];
        const minCenter = minY + curr.boxHeight / 2;
        if (curr.labelY < minCenter) curr.labelY = minCenter;

        if (i > 0) {
          const prev = col[i - 1];
          const minCenterDist = Math.max(30, (prev.boxHeight + curr.boxHeight) / 2 + gap);
          if (curr.labelY - prev.labelY < minCenterDist) {
            curr.labelY = prev.labelY + minCenterDist;
          }
        }
      }

      // Pull back upward if bottom exceeds maxAllowedBottom while keeping zero-crossing order
      const last = col[col.length - 1];
      const maxCenter = maxAllowedBottom - last.boxHeight / 2;
      if (last.labelY > maxCenter) {
        last.labelY = maxCenter;
        for (let i = col.length - 2; i >= 0; i--) {
          const next = col[i + 1];
          const curr = col[i];
          const minCenterDist = Math.max(28, (curr.boxHeight + next.boxHeight) / 2 + 6);
          if (next.labelY - curr.labelY < minCenterDist) {
            curr.labelY = next.labelY - minCenterDist;
          }
        }
      }
    };

    resolveColumn(items.filter((i) => !i.callout.labelPos && i.side === 'left'));
    resolveColumn(items.filter((i) => !i.callout.labelPos && i.side === 'right'));

    for (const item of items) {
      const geom = computeElbowGeometry(
        item.anchorX,
        item.anchorY,
        item.labelX,
        item.labelY,
        item.boxWidth,
        item.boxHeight,
        item.side
      );
      item.boxX = geom.boxX;
      item.boxY = geom.boxY;
      item.lineEndX = geom.lineEndX;
      item.lineEndY = geom.lineEndY;
      item.elbowX = geom.elbowX;
      item.elbowY = geom.elbowY;
    }
  }

  return items;
}
