/**
 * MS Word Ready High-Res Exporter (SVG & 300 DPI / 3x Scale PNG)
 * Auto-crops tight margins around all map + callout + legend elements on a pure #FFFFFF background.
 */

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
    return { x: 0, y: 0, width: 1200, height: 900 };
  }

  const pad = 22;
  return {
    x: Math.floor(minX - pad),
    y: Math.floor(minY - pad),
    width: Math.ceil(maxX - minX + pad * 2),
    height: Math.ceil(maxY - minY + pad * 2),
  };
}

function prepareStandaloneSvg(svgElement: SVGSVGElement): {
  svgString: string;
  width: number;
  height: number;
} {
  const box = computeTightExportBox(svgElement);
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  // Remove interactive-only elements (selection outlines, drag handles, hints)
  clone.querySelectorAll('[data-no-export="true"]').forEach((el) => el.remove());

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
  clone.setAttribute('width', String(box.width));
  clone.setAttribute('height', String(box.height));
  clone.style.backgroundColor = '#FFFFFF';
  clone.style.fontFamily =
    "'Segoe UI', 'Nirmala UI', 'Noto Sans Devanagari', 'Mangal', Arial, sans-serif";

  // Insert pure #FFFFFF background rect as first child after <defs>
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', String(box.x));
  bg.setAttribute('y', String(box.y));
  bg.setAttribute('width', String(box.width));
  bg.setAttribute('height', String(box.height));
  bg.setAttribute('fill', '#FFFFFF');

  const defs = clone.querySelector('defs');
  if (defs && defs.nextSibling) {
    clone.insertBefore(bg, defs.nextSibling);
  } else {
    clone.insertBefore(bg, clone.firstChild);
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

export function exportSvgForWord(svgElement: SVGSVGElement, fileBaseName: string) {
  const { svgString } = prepareStandaloneSvg(svgElement);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${fileBaseName}.svg`);
}

export async function exportPngForWord(
  svgElement: SVGSVGElement,
  fileBaseName: string,
  scale = 3
): Promise<void> {
  const { svgString, width, height } = prepareStandaloneSvg(svgElement);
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

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
    );
    if (!pngBlob) throw new Error('PNG encoding failed');
    triggerDownload(pngBlob, `${fileBaseName}-300dpi.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
