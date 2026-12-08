/**
 * MS Word Ready High-Res Exporter (SVG & 2x / 3x 300 DPI / 4x Scale PNG)
 * Auto-crops tight margins around all map + callout + legend elements on a pure #FFFFFF background
 * and preserves exact typography & computed SVG styles.
 */

export interface ExportOptions {
  scale?: number;            // 2 | 3 | 4 (default 3 = 300 DPI for MS Word)
  whiteBackground?: boolean; // default true
  autoTightCrop?: boolean;   // default true
  fontFamily?: string;
}

function parseViewBox(svg: SVGSVGElement): { x: number; y: number; width: number; height: number } {
  const vb = svg.getAttribute('viewBox');
  if (vb) {
    const parts = vb.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      return { x: parts[0], y: parts[1], width: parts[2], height: parts[3] };
    }
  }
  return { x: 0, y: 0, width: 1480, height: 1020 };
}

function computeTightExportBox(svg: SVGSVGElement): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const targets = svg.querySelectorAll<SVGGraphicsElement>('[data-export-layer="true"]');
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  targets.forEach((el) => {
    try {
      const box = el.getBBox();
      if (box.width <= 0 && box.height <= 0) return;
      if (box.x < minX) minX = box.x;
      if (box.y < minY) minY = box.y;
      if (box.x + box.width > maxX) maxX = box.x + box.width;
      if (box.y + box.height > maxY) maxY = box.y + box.height;
    } catch {
      // Ignore empty groups
    }
  });

  if (!Number.isFinite(minX)) {
    return parseViewBox(svg);
  }

  const pad = 20;
  return {
    x: Math.floor(minX - pad),
    y: Math.floor(minY - pad),
    width: Math.ceil(maxX - minX + pad * 2),
    height: Math.ceil(maxY - minY + pad * 2),
  };
}

function inlineComputedTypography(sourceRoot: SVGSVGElement, cloneRoot: SVGSVGElement, fallbackFont: string) {
  const srcTexts = sourceRoot.querySelectorAll('text');
  const dstTexts = cloneRoot.querySelectorAll('text');

  dstTexts.forEach((dst, idx) => {
    const src = srcTexts[idx];
    if (!src) return;
    const cs = window.getComputedStyle(src);
    if (!dst.getAttribute('font-family')) {
      dst.setAttribute('font-family', cs.fontFamily || fallbackFont);
    }
    if (!dst.getAttribute('font-size')) {
      dst.setAttribute('font-size', cs.fontSize || '10px');
    }
    if (!dst.getAttribute('font-weight')) {
      dst.setAttribute('font-weight', cs.fontWeight || '600');
    }
  });
}

function prepareStandaloneSvg(
  svgElement: SVGSVGElement,
  options: ExportOptions = {}
): {
  svgString: string;
  width: number;
  height: number;
} {
  const autoTightCrop = options.autoTightCrop ?? true;
  const whiteBackground = options.whiteBackground ?? true;
  const fontStack =
    options.fontFamily ||
    "'Noto Sans Devanagari', 'Nirmala UI', 'Segoe UI', 'Mangal', Arial, sans-serif";

  const box = autoTightCrop ? computeTightExportBox(svgElement) : parseViewBox(svgElement);
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  // Inline computed typography before removing nodes so index alignment matches 1:1
  inlineComputedTypography(svgElement, clone, fontStack);

  // Remove interactive-only elements (selection outlines, drag handles, hints)
  clone.querySelectorAll('[data-no-export="true"]').forEach((el) => el.remove());

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
  clone.setAttribute('width', String(box.width));
  clone.setAttribute('height', String(box.height));
  clone.style.backgroundColor = whiteBackground ? '#FFFFFF' : 'transparent';
  clone.style.fontFamily = fontStack;

  // Ensure <defs> includes embedded base SVG CSS rules for Word / Vector editors
  let defs = clone.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    clone.insertBefore(defs, clone.firstChild);
  }

  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.setAttribute('type', 'text/css');
  styleEl.textContent = `
    text, tspan {
      font-family: ${fontStack};
      paint-order: stroke;
      stroke-linejoin: round;
    }
  `;
  defs.appendChild(styleEl);

  if (whiteBackground) {
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', String(box.x));
    bg.setAttribute('y', String(box.y));
    bg.setAttribute('width', String(box.width));
    bg.setAttribute('height', String(box.height));
    bg.setAttribute('fill', '#FFFFFF');
    if (defs.nextSibling) {
      clone.insertBefore(bg, defs.nextSibling);
    } else {
      clone.appendChild(bg);
    }
  }

  const serializer = new XMLSerializer();
  const svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);

  return { svgString, width: box.width, height: box.height };
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportSvgForWord(
  svgElement: SVGSVGElement,
  fileBaseName: string,
  options: ExportOptions = {}
) {
  const { svgString } = prepareStandaloneSvg(svgElement, options);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${fileBaseName}.svg`);
}

export async function exportPngForWord(
  svgElement: SVGSVGElement,
  fileBaseName: string,
  scaleOrOptions: number | ExportOptions = 3
): Promise<void> {
  const options: ExportOptions =
    typeof scaleOrOptions === 'number' ? { scale: scaleOrOptions } : scaleOrOptions;
  const scale = options.scale ?? 3;
  const whiteBackground = options.whiteBackground ?? true;

  const { svgString, width, height } = prepareStandaloneSvg(svgElement, options);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize SVG for PNG export'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    if (whiteBackground) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
    );
    if (!pngBlob) throw new Error('PNG encoding failed');
    const dpiTag = scale === 3 ? '300dpi' : `${scale}x`;
    triggerDownload(pngBlob, `${fileBaseName}-${dpiTag}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
