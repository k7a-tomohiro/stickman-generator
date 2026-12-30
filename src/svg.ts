export const NS = 'http://www.w3.org/2000/svg';

export type Attrs = Record<string, string | number | undefined>;

/** Create an SVG element and append it to the parent */
export function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v !== undefined) e.setAttribute(k, String(v));
  }
  if (parent) parent.appendChild(e);
  return e;
}

export type Pt = [number, number];

// Angle: 0 deg = straight down, 90 = right, 180 = straight up (y is positive downward)
export const dir = (deg: number, len: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [Math.sin(a) * len, Math.cos(a) * len];
};
export const add = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
/** Direction from p to q (the reverse of dir) */
export const angleOf = (p: Pt, q: Pt) => (Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI;
/** Normalize an angle to -180..180 */
export const wrap = (deg: number) => {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  if (d === -180) d = 180;
  return Math.round(d);
};

/** Lighten (amt > 0) / darken (amt < 0) a color */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255];
  return '#' + ch.map(v => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)).toString(16).padStart(2, '0')).join('');
}

export interface DrawOpts {
  fill?: string;
  stroke?: string;
  w?: number;
  opacity?: number;
  rot?: number;
}

export interface BlobOpts {
  /** Fill (default 'c') */
  fill?: string;
  /** Shadow on the lower-right edge: the part left after shifting the shape up-left becomes the shadow ([dx, dy] or a number = downward offset) */
  rim?: number | [number, number];
  /** Shadow overlaid inside the shape (the part outside the shape is clipped) */
  shade?: string;
  shadeColor?: string;
  /** Highlight overlaid inside the shape (white, translucent) */
  hi?: string;
  hiOpacity?: number;
  /** Outline thickness (multiplier). 0 = no outline */
  w?: number;
}

/** Tools for drawing small items. Colors: 'c' theme color / 'd' dark / 'dd' darker / 'm' slightly light / 'l' light / 'w' white / 'k' outline (INK) / 'n' none, or #rrggbb */
export interface Helpers {
  /** A group that can draw only inside the shape (for shadows and patterns) */
  clip: (d: string, parent?: Element) => SVGGElement;
  /** A shaded shape drawn in the order fill -> shadow -> highlight -> outline */
  blob: (d: string, o?: BlobOpts, parent?: Element) => void;
  /** Resolve a color name to the actual color */
  color: (v: string) => string;
  group: (transform: string, parent?: Element) => SVGGElement;
  path: (d: string, o?: DrawOpts, parent?: Element) => SVGElement;
  circ: (cx: number, cy: number, r: number, o?: DrawOpts, parent?: Element) => SVGElement;
  ellipse: (cx: number, cy: number, rx: number, ry: number, o?: DrawOpts, parent?: Element) => SVGElement;
  rect: (x: number, y: number, w: number, h: number, rx: number, o?: DrawOpts, parent?: Element) => SVGElement;
  text: (x: number, y: number, s: string, size: number, o?: DrawOpts, parent?: Element) => SVGElement;
}

/** Outline color of small items. Separate from the figure's line color so items do not change when the line color changes */
export const INK = '#1a1a1a';

// Make clipPath IDs unique within the document (many SVGs, such as thumbnails, are on the same page)
const clipSeed = Math.random().toString(36).slice(2, 6);
let clipSeq = 0;

/**
 * @param transform transform into local coordinates
 * @param sw outline stroke width (local units)
 */
export function helpers(g: Element, transform: string, sw: number, color: string, paper = '#fff'): Helpers {
  const pal: Record<string, string> = {
    c: color, d: shade(color, -0.28), dd: shade(color, -0.48), m: shade(color, 0.3), l: shade(color, 0.6),
    w: paper, k: INK, n: 'none',
  };
  const col = (v: string) => pal[v] ?? v;
  const root = el('g', { transform, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
  const attrs = (o: DrawOpts = {}): Attrs => ({
    fill: col(o.fill || 'n'),
    stroke: col(o.stroke || 'k'),
    'stroke-width': sw * (o.w ?? 1),
    opacity: o.opacity,
  });
  const put = <K extends keyof SVGElementTagNameMap>(tag: K, base: Attrs, o?: DrawOpts, parent?: Element) => {
    const e = el(tag, { ...base, ...attrs(o) }, parent || root);
    if (o?.rot) e.setAttribute('transform', `rotate(${o.rot} ${base.cx ?? 0} ${base.cy ?? 0})`);
    return e;
  };
  const clip = (d: string, parent?: Element) => {
    const id = `cl${clipSeed}${(clipSeq++).toString(36)}`;
    el('path', { d, stroke: 'none' }, el('clipPath', { id }, parent || root));
    // data-clip: the content is visible only inside the shape (not counted when measuring size; see visibleRect in main.ts)
    return el('g', { 'clip-path': `url(#${id})`, 'data-clip': '' }, parent || root);
  };
  return {
    clip,
    color: col,
    blob: (d, o = {}, parent) => {
      const p = parent || root;
      el('path', { d, fill: col(o.fill || 'c'), stroke: 'none' }, p);
      const rim = o.rim, sh = o.shade;
      if (rim || sh || o.hi) {
        const g = clip(d, p);
        if (rim) {
          const [dx, dy] = typeof rim === 'number' ? [rim * 0.6, rim] : rim;
          el('rect', { x: -500, y: -500, width: 1000, height: 1000, fill: col(o.shadeColor || 'd'), stroke: 'none' }, g);
          el('path', { d, fill: col(o.fill || 'c'), stroke: 'none', transform: `translate(${-dx},${-dy})` }, g);
        }
        if (sh) el('path', { d: sh, fill: col(o.shadeColor || 'd'), stroke: 'none' }, g);
        if (o.hi) el('path', { d: o.hi, fill: '#fff', opacity: o.hiOpacity ?? 0.5, stroke: 'none' }, g);
      }
      if (o.w !== 0) el('path', { d, fill: 'none', stroke: col('k'), 'stroke-width': sw * (o.w ?? 1) }, p);
    },
    group: (t, parent) => el('g', { transform: t }, parent || root),
    path: (d, o, p) => put('path', { d }, o, p),
    circ: (cx, cy, r, o, p) => put('circle', { cx, cy, r }, o, p),
    ellipse: (cx, cy, rx, ry, o, p) => put('ellipse', { cx, cy, rx, ry }, o, p),
    rect: (x, y, width, height, rx, o, p) => put('rect', { x, y, width, height, rx }, o, p),
    text: (x, y, s, size, o, p) => {
      const t = put('text', { x, y, 'font-size': size, 'font-weight': 900, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'system-ui, sans-serif', 'paint-order': 'stroke' }, o, p);
      t.textContent = s;
      return t;
    },
  };
}
