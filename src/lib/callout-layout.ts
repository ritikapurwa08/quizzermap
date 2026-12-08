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
  lineStyle: 'elbow' | 'straight';
  boxX: number;
  boxY: number;
  boxWidth: number;
  boxHeight: number;
  lines: Array<{ text: string; isSub?: boolean }>;
}

export interface CalloutLayoutOptions {
  autoAvoid?: boolean;
  maxAllowedBottom?: number;
  calloutTitleSize?: number;
  calloutSubtitleSize?: number;
  calloutMaxWidth?: number;
  leftColumnCenter?: number;
  rightColumnCenter?: number;
  leftMarginLimit?: number;
  rightMarginStart?: number;
  totalCanvasWidth?: number;
  topMargin?: number;
}

function wrapTextToLines(text: string, maxChars: number): string[] {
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
  return lines.slice(0, 4);
}

function buildCalloutBoxMetrics(
  c: ExternalCallout,
  titleSize: number,
  subtitleSize: number,
  maxBoxWidth: number
) {
  const safeMaxW = Math.max(120, Math.min(340, maxBoxWidth));
  const minBoxWidth = Math.min(safeMaxW, 130);
  const charPxTitle = Math.max(4.8, titleSize * 0.58);
  const charPxSub = Math.max(4.2, subtitleSize * 0.55);

  const maxCharsTitle = Math.max(12, Math.floor((safeMaxW - 20) / charPxTitle));
  const maxCharsSub = Math.max(14, Math.floor((safeMaxW - 20) / charPxSub));

  const hiLines = wrapTextToLines(c.labelHi, maxCharsTitle).map((text) => ({
    text,
    isSub: false,
  }));
  const enLines = c.labelEn
    ? wrapTextToLines(c.labelEn, maxCharsSub).map((text) => ({ text, isSub: true }))
    : [];
  const lines = [...hiLines, ...enLines].slice(0, 5);

  const neededWidth = lines.reduce((maxW, line) => {
    const pxPerChar = line.isSub ? charPxSub : charPxTitle;
    return Math.max(maxW, line.text.length * pxPerChar + 22);
  }, minBoxWidth);

  const boxWidth = Math.min(safeMaxW, Math.max(minBoxWidth, Math.ceil(neededWidth)));
  const lineH = Math.max(11, Math.round(Math.max(titleSize, subtitleSize) * 1.32));
  const vertPadding = 9;
  const boxHeight = Math.max(24, lines.length * lineH + vertPadding);
  return { lines, boxWidth, boxHeight };
}

function computeElbowGeometry(
  anchorX: number,
  anchorY: number,
  labelX: number,
  labelY: number,
  boxWidth: number,
  boxHeight: number,
  side: 'left' | 'right',
  lineStyle: 'elbow' | 'straight'
) {
  const boxX = labelX - boxWidth / 2;
  const boxY = labelY - boxHeight / 2;
  const lineEndX = side === 'left' ? boxX + boxWidth : boxX;
  const lineEndY = labelY;

  if (lineStyle === 'straight') {
    return { boxX, boxY, lineEndX, lineEndY, elbowX: anchorX, elbowY: anchorY };
  }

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
 * 3. 45° Orthogonal Elbow (or direct straight line): dynamically recalculated when dragged.
 */
export function resolveExternalCallouts(
  callouts: ExternalCallout[],
  autoAvoidOrOptions: boolean | CalloutLayoutOptions = true,
  legacyMaxBottom = 770
): ResolvedExternalCallout[] {
  const opts: CalloutLayoutOptions =
    typeof autoAvoidOrOptions === 'boolean'
      ? { autoAvoid: autoAvoidOrOptions, maxAllowedBottom: legacyMaxBottom }
      : autoAvoidOrOptions;

  const autoAvoid = opts.autoAvoid ?? true;
  const maxAllowedBottom = opts.maxAllowedBottom ?? 770;
  const titleSize = opts.calloutTitleSize ?? 10.5;
  const subtitleSize = opts.calloutSubtitleSize ?? 9;
  const maxWidth = opts.calloutMaxWidth ?? 240;

  const totalW = opts.totalCanvasWidth ?? SVG_VIEWBOX.width;
  const leftMarginLimit = opts.leftMarginLimit ?? 336;
  const rightMarginStart = opts.rightMarginStart ?? 1144;
  const leftColumnCenter = opts.leftColumnCenter ?? leftMarginLimit / 2 + 6;
  const rightColumnCenter = opts.rightColumnCenter ?? (rightMarginStart + totalW) / 2 - 6;
  const minY = opts.topMargin ?? 66;

  const items: ResolvedExternalCallout[] = callouts.map((c) => {
    const pt = c.svgAnchor ?? projectLngLat(c.anchor);
    const { lines, boxWidth, boxHeight } = buildCalloutBoxMetrics(
      c,
      titleSize,
      subtitleSize,
      maxWidth
    );

    let side: 'left' | 'right';
    if (c.labelPos) {
      side = c.labelPos.x < pt.x ? 'left' : 'right';
    } else if (c.side === 'left' || c.side === 'right') {
      side = c.side;
    } else {
      side = pt.x < MAP_PIXEL_BOUNDS.centerX ? 'left' : 'right';
    }

    const lineStyle: 'elbow' | 'straight' = c.lineStyle ?? 'elbow';

    const labelX = c.labelPos
      ? c.labelPos.x
      : side === 'left'
        ? Math.min(leftMarginLimit - boxWidth / 2, Math.max(boxWidth / 2 + 12, leftColumnCenter))
        : Math.max(
            rightMarginStart + boxWidth / 2,
            Math.min(totalW - boxWidth / 2 - 12, rightColumnCenter)
          );

    const labelY = c.labelPos
      ? c.labelPos.y
      : Math.min(Math.max(pt.y, minY + boxHeight / 2), maxAllowedBottom - boxHeight / 2);

    const geom = computeElbowGeometry(
      pt.x,
      pt.y,
      labelX,
      labelY,
      boxWidth,
      boxHeight,
      side,
      lineStyle
    );

    return {
      callout: c,
      anchorX: pt.x,
      anchorY: pt.y,
      labelX,
      labelY,
      side,
      lineStyle,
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

      const availableH = maxAllowedBottom - minY;
      const totalBoxH = col.reduce((sum, item) => sum + item.boxHeight, 0);
      const idealGap =
        col.length > 1 ? Math.min(18, Math.max(6, (availableH - totalBoxH) / (col.length - 1))) : 14;
      const gap = Math.max(8, Math.min(16, idealGap));

      for (let i = 0; i < col.length; i++) {
        const curr = col[i];
        const minCenter = minY + curr.boxHeight / 2;
        if (curr.labelY < minCenter) curr.labelY = minCenter;

        if (i > 0) {
          const prev = col[i - 1];
          const minCenterDist = Math.max(28, (prev.boxHeight + curr.boxHeight) / 2 + gap);
          if (curr.labelY - prev.labelY < minCenterDist) {
            curr.labelY = prev.labelY + minCenterDist;
          }
        }
      }

      const last = col[col.length - 1];
      const maxCenter = maxAllowedBottom - last.boxHeight / 2;
      if (last.labelY > maxCenter) {
        last.labelY = maxCenter;
        for (let i = col.length - 2; i >= 0; i--) {
          const next = col[i + 1];
          const curr = col[i];
          const minCenterDist = Math.max(26, (curr.boxHeight + next.boxHeight) / 2 + 6);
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
        item.side,
        item.lineStyle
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
