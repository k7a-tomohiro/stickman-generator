import { t } from './i18n';
import { render } from './figure';
import type { State } from './state';
import { APP_ID, settingsForSvg } from './settings';
import { NS } from './svg';

export type Format = 'svg' | 'png' | 'jpg' | 'webp';

const MIME: Record<Format, string> = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

/** Range of sizes (px) that can be exported. If too large, the browser cannot create the image */
export const MIN_PX = 16;
export const MAX_PX = 8192;

/** Build the SVG string for export, without editor markers. If outW / outH are given, the SVG is displayed at that size (px) */
export function toSvgString(s: State, outW?: number, outH?: number): string {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('xmlns', NS);
  render(svg, s);
  // Embed the settings so that "Load settings" can restore the dress-up from this SVG
  const meta = document.createElementNS(NS, 'metadata');
  meta.setAttribute('id', APP_ID);
  meta.textContent = settingsForSvg(s);
  svg.prepend(meta);
  if (outW && outH) {
    svg.setAttribute('width', String(outW));
    svg.setAttribute('height', String(outH));
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg);
}

/** Create an image Blob. outW x outH = export size (px) */
export async function toBlob(s: State, format: Format, outW: number, outH: number, jpgBg = '#ffffff'): Promise<Blob> {
  const svgText = toSvgString(s, outW, outH);
  if (format === 'svg') return new Blob([svgText], { type: MIME.svg });

  const url = URL.createObjectURL(new Blob([svgText], { type: MIME.svg }));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;
    // JPG cannot be transparent, so paint the background
    if (format === 'jpg') {
      ctx.fillStyle = jpgBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, MIME[format], 0.92));
    if (!blob) throw new Error(t('This browser can\'t export {format}', { format: format.toUpperCase() }));
    if (blob.type !== MIME[format]) throw new Error(t('This browser can\'t export {format}', { format: format.toUpperCase() }));
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, filename: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
