import { ACCESSORIES, BODY_FX, EFFECTS, HANDS, HELD, STD_BODY, drawFace, makeHandHelpers, type FxBody } from './parts';
import { defaultOrder, layerOrder } from './layers';
import { NO_OFFSET, TEXT_SLOTS, fid, figCount, figureOf, headFirst, splitId, type FigureState, type Pose, type State, type TextFont, type TextItem } from './state';
import { bubbleShape } from './bubble';
import { NS, add, angleOf, dir, el, helpers, shade, type Pt } from './svg';

export const U = 10; // 1u = 10px (shape coordinates)

/* ---------- Body proportions ---------- */
// Values are in u. Three reference shapes define the heads-tall proportions, and values between them are interpolated smoothly
// (2.5 heads = the standard stamp, 3 heads, 5 heads)
const BUILD_KEYS = [
  { at: 2.5, r: 3, gap: 0.3, torso: 3.4, arm: 2.1, leg: 2.4, faceDy: 0.3, handK: 0.8 },
  { at: 3, r: 3, gap: 0.3, torso: 4.4, arm: 2.6, leg: 3.1, faceDy: 0.25, handK: 0.85 },
  { at: 5, r: 2, gap: 1, torso: 6, arm: 3, leg: 4, faceDy: 0, handK: 1 },
];
type BuildKey = (typeof BUILD_KEYS)[number];
// Line thickness is fixed (u): head outline and limbs drawn as lines
const RING_W = 0.2;
const LIMB_W = 0.6;
/** Connect with a polyline (outside the range, extend with the slope of the end) */
function interp<K extends { at: number }>(keys: K[], x: number, f: keyof K): number {
  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].at) i++;
  const a = keys[i], b = keys[i + 1];
  const t = (x - a.at) / (b.at - a.at);
  return (a[f] as number) + ((b[f] as number) - (a[f] as number)) * t;
}

export interface Spec {
  r: number;
  gap: number;
  torso: number;
  arm: [number, number];
  leg: [number, number];
  stroke: number;
  ringW: number;
  faceDy: number;
  handK: number;
  headFirst: boolean;
  curve: boolean;
}

export function makeSpec(body: FigureState['body']): Spec {
  const b = (f: keyof BuildKey) => interp(BUILD_KEYS, body.heads, f);
  return {
    r: b('r') * U,
    gap: b('gap') * U,
    torso: b('torso') * U,
    arm: [b('arm') * U, b('arm') * U],
    leg: [b('leg') * U, b('leg') * U],
    stroke: LIMB_W * U,
    ringW: RING_W * U,
    faceDy: b('faceDy'),
    handK: b('handK'),
    // Large-head proportions draw the head first (behind) so the hands can be in front of the face (layers.ts)
    headFirst: headFirst(body),
    curve: body.curve,
  };
}

/* ---------- Skeleton ---------- */
export interface Skeleton {
  tilt: number;
  hip: Pt;
  shoulder: Pt;
  /** Control point of the torso curve (midway between hip and shoulder when straight) */
  torsoCtrl: Pt;
  head: Pt;
  arms: [Pt, Pt, Pt][];
  legs: [Pt, Pt, Pt][];
}

/** Compute each point from the joint angles. Placed so that hip x = 0 and the lowest point is y = 0 (ground) */
export function skeleton(spec: Spec, p: Pose): Skeleton {
  const hip: Pt = [0, 0];
  const shoulder = add(hip, dir(180 - p.torso, spec.torso));
  const head = add(shoulder, dir(180 - p.torso - p.head, spec.stroke / 2 + spec.gap + spec.r));
  const limb = (root: Pt, [a1, a2]: [number, number], [l1, l2]: [number, number]): [Pt, Pt, Pt] => {
    const j = add(root, dir(a1, l1));
    return [root, j, add(j, dir(a1 + a2, l2))];
  };
  const arms = p.arms.map(a => limb(shoulder, a, spec.arm));
  const legs = p.legs.map(a => limb(hip, a, spec.leg));
  const lowest = Math.max(...legs.flatMap(l => [l[1][1], l[2][1]]), ...arms.map(l => l[2][1])) + spec.stroke / 2;
  const dy = -lowest - p.lift * U;
  const sh = (q: Pt): Pt => [q[0], q[1] + dy];
  // Torso bend: shift the control point perpendicular to the hip -> shoulder line (the bulge peak is at half the control point offset)
  const bend = spec.curve ? (p.bend ?? 0) / 100 : 0;
  const [vx, vy] = [shoulder[0] - hip[0], shoulder[1] - hip[1]];
  const ctrl: Pt = [(hip[0] + shoulder[0]) / 2 - vy * bend, (hip[1] + shoulder[1]) / 2 + vx * bend];
  return {
    tilt: p.torso + p.head,
    hip: sh(hip),
    shoulder: sh(shoulder),
    torsoCtrl: sh(ctrl),
    head: sh(head),
    arms: arms.map(l => l.map(sh) as [Pt, Pt, Pt]),
    legs: legs.map(l => l.map(sh) as [Pt, Pt, Pt]),
  };
}

/** Height of the attention (standing) pose (px). Reference for fitting to the screen */
export function nominalHeight(spec: Spec) {
  return 2 * spec.r + spec.gap + spec.torso + spec.leg[0] + spec.leg[1] + spec.stroke;
}

/* ---------- Canvas shapes ----------
   rw:rh = aspect ratio. w x h = size of the drawing coordinates (the short side is normalized to 400; scaled to any px when saving) */
export interface Shape { rw: number; rh: number; label: string; w: number; h: number }
const shape = (rw: number, rh: number, label: string, short = 400): Shape => {
  const k = short / Math.min(rw, rh);
  return { rw, rh, label, w: rw * k, h: rh * k };
};
export const SHAPES: Record<string, Shape> = {
  '1:1': shape(1, 1, 'Square 1:1'),
  '4:3': shape(4, 3, 'Landscape 4:3'),
  '3:4': shape(3, 4, 'Portrait 3:4'),
  '3:2': shape(3, 2, 'Landscape 3:2'),
  '2:3': shape(2, 3, 'Portrait 2:3'),
  '16:9': shape(16, 9, 'Wide 16:9'),
  '9:16': shape(9, 16, 'Tall 9:16'),
};
export const shapeOf = (key: string) => SHAPES[key] ?? SHAPES['1:1'];

/** Placement of one stick figure */
export interface FigLayout {
  ox: number; // hip x (screen coordinates)
  oy: number; // ground y (screen coordinates)
  k: number; // scale factor
  skel: Skeleton;
  spec: Spec;
  /** Visible range (top of the head to the toes, in figure coordinates). Reference for effects that cover the whole body */
  box: { left: number; top: number; right: number; bottom: number };
}
/** Size of the whole picture and the placement of each figure (ox, oy, k, skel and spec are those of the first figure) */
export interface Layout extends FigLayout {
  w: number;
  h: number;
  figs: FigLayout[];
}

/** Measure the visible range (head, joints, limb ends) from the figure's skeleton */
function figureBox(spec: Spec, sk: Skeleton) {
  const pts = [sk.hip, sk.shoulder, ...sk.arms.flat(), ...sk.legs.flat()];
  const pad = spec.stroke / 2;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return {
    left: Math.min(sk.head[0] - spec.r, ...xs.map(x => x - pad)),
    right: Math.max(sk.head[0] + spec.r, ...xs.map(x => x + pad)),
    top: Math.min(sk.head[1] - spec.r, ...ys.map(y => y - pad)),
    bottom: Math.max(sk.head[1] + spec.r, ...ys.map(y => y + pad)),
  };
}

/** Decide where and how large to place a figure on screen (per figure) */
export function layout(s: State): Layout {
  const size = shapeOf(s.scene.size);
  const figs = Array.from({ length: figCount(s) }, (_, i) => figLayout(size, figureOf(s, i)));
  return { w: size.w, h: size.h, ...figs[0], figs };
}
function figLayout(size: Shape, f: FigureState): FigLayout {
  const spec = makeSpec(f.body);
  // Text is placed relative to the canvas, separately from the figures (they may overlap). Adding text does not change figure position or size
  const bottom = size.h;
  const region = size.h;
  // Standing height = 62% of the usable height. On tall canvases, limit to 85% of the width so it does not overflow sideways
  const k = (Math.min(region * 0.62, size.w * 0.85) / nominalHeight(spec)) * f.scene.zoom;
  const skel = skeleton(spec, f.pose);
  return {
    ox: size.w / 2 + (f.scene.x / 100) * size.w,
    oy: bottom - region * 0.08 + (f.scene.y / 100) * size.h,
    k,
    skel,
    spec,
    box: figureBox(spec, skel),
  };
}

/* ---------- Drawing ---------- */
export interface RenderOpts {
  /** Draw only the head (face, head items, effects). For thumbnails */
  headOnly?: boolean;
}

/** Fonts. Tries typefaces installed on PCs and phones in order (nothing is downloaded).
 *  Image export (PNG etc.) rasterizes this same SVG, so the same font is used */
export const TEXT_FONTS: Record<TextFont, { label: string; family: string; weight: number }> = {
  gothic: { label: 'Sans', family: "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'YuGothic', 'Meiryo', 'Noto Sans JP', 'Noto Sans CJK JP', system-ui, sans-serif", weight: 900 },
  maru: { label: 'Rounded', family: "'Hiragino Maru Gothic ProN', 'Hiragino Sans', 'Yu Gothic', 'Meiryo', system-ui, sans-serif", weight: 900 },
  mincho: { label: 'Serif', family: "'Hiragino Mincho ProN', 'Yu Mincho', 'YuMincho', 'Noto Serif JP', 'Noto Serif CJK JP', 'MS PMincho', serif", weight: 700 },
  hand: { label: 'Handwritten', family: "'Klee', 'Klee One', 'UD Digi Kyokasho N-B', 'UD デジタル 教科書体 N-B', 'YuKyokasho', 'Hiragino Maru Gothic ProN', 'Yu Gothic', cursive", weight: 600 },
};
const fontOf = (t: TextItem) => TEXT_FONTS[t.font] ?? TEXT_FONTS.maru;
let measureCtx: CanvasRenderingContext2D | null = null;
/** Width of one line (px). Used to align text and to size the bubble */
function lineWidth(line: string, fs: number, t: TextItem): number {
  measureCtx ??= document.createElement('canvas').getContext('2d');
  if (!measureCtx) return line.length * fs;
  const ft = fontOf(t);
  measureCtx.font = `${ft.weight} ${fs}px ${ft.family}`;
  return measureCtx.measureText(line).width;
}

/** Position of the text block (screen coordinates). Reference when moving the text layer.
 *  Initial placement: 1st = bottom, 2nd = top, 3rd and later = in between, top to bottom (all freely draggable).
 *  The block is always horizontally centered on the canvas. Alignment decides how lines are aligned within the block after a line break.
 *  With a speech bubble, the whole bubble is placed so that it fits in the canvas */
function textBlock(L: { w: number; h: number }, t: TextItem, i: number) {
  const lines = t.text.split('\n');
  const fs = t.size, lh = fs * 1.15, blockH = lh * lines.length;
  const pad = fs * 0.3;
  const textW = Math.max(1, ...lines.map(ln => lineWidth(ln, fs, t)));
  const cx = L.w / 2;
  // Build the bubble shape first with the center of the text block at 0,0, and measure how far it sticks out
  const bubble = t.bubble === 'none' ? null : bubbleShape(t.bubble, t.tail, 0, 0, textW, blockH, fs);
  const top = i === 0 ? L.h - pad - blockH - (bubble?.bottom ?? 0)
    : i === 1 ? pad + (bubble?.top ?? 0)
    : L.h * (0.2 + ((i - 2) * 0.6) / Math.max(1, TEXT_SLOTS - 3)) - blockH / 2;
  const y0 = top + lh / 2;
  const half = textW / 2;
  const x = t.align === 'left' ? cx - half : t.align === 'right' ? cx + half : cx;
  const anchor = t.align === 'left' ? 'start' : t.align === 'right' ? 'end' : 'middle';
  return { lines, fs, lh, y0, x, anchor, textW, blockH, center: [cx, top + blockH / 2] as Pt };
}

interface LayerDef {
  /** 'fig' = figure coordinates (inside scale and offset), 'canvas' = screen coordinates */
  space: 'fig' | 'canvas';
  /** Which figure's layer it is (-1 for text) */
  fig: number;
  /** Center of scale and rotation */
  anchor: Pt;
  draw: (g: SVGGElement) => void;
}

export function render(svg: SVGSVGElement, s: State, opts: RenderOpts = {}): Layout {
  const L = layout(s);
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
  svg.setAttribute('width', String(L.w));
  svg.setAttribute('height', String(L.h));
  drawBackground(svg, L, s);

  // Shadows (at each figure's feet; drawn behind every figure)
  if (!opts.headOnly) L.figs.forEach((F, i) => {
    const f = figureOf(s, i);
    if (!f.scene.shadow) return;
    const shrink = 1 / (1 + f.pose.lift * 0.12);
    el('ellipse', { cx: F.ox + F.skel.hip[0] * F.k, cy: F.oy, rx: 5 * U * F.k * shrink, ry: 0.9 * U * F.k * shrink, fill: '#000', opacity: 0.12 }, svg);
  });

  const defs = layerDefs(L, s);
  const order = opts.headOnly
    ? defaultOrder(s).filter(id => id === 'fig:head' || id.startsWith('fx:') || (id.startsWith('acc:') && ['back', 'front'].includes(ACCESSORIES[id.slice(4)]?.parts[0]?.layer)))
    : layerOrder(s);
  const wrap = el('g', { color: s.body.line }, svg);
  for (const id of order) {
    const def = defs.get(id);
    if (!def) continue;
    const F = L.figs[Math.max(0, def.fig)];
    const figT = `translate(${F.ox},${F.oy}) scale(${F.k})`;
    const o = opts.headOnly ? NO_OFFSET : s.offsets[id] ?? NO_OFFSET;
    const [ax, ay] = def.anchor;
    const move = o === NO_OFFSET || (o.x === 0 && o.y === 0 && o.s === 1 && o.r === 0)
      ? ''
      : ` translate(${o.x},${o.y}) translate(${ax},${ay}) rotate(${o.r}) scale(${o.s}) translate(${-ax},${-ay})`;
    const g = el('g', {
      'data-layer': id,
      // From the second figure on, use that figure's line color (the first keeps the color of the surrounding g)
      color: def.fig > 0 ? figureOf(s, def.fig).body.line : undefined,
      transform: ((def.space === 'fig' ? figT : '') + move).trim() || undefined,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': F.spec.stroke,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, wrap);
    def.draw(g);
  }
  return L;
}

/** Return the reference point of a text layer, item, etc. in screen coordinates (used for move operations) */
export function layerAnchor(L: Layout, s: State, id: string): Pt | null {
  const def = layerDefs(L, s).get(id);
  if (!def) return null;
  const F = L.figs[Math.max(0, def.fig)];
  return def.space === 'canvas' ? def.anchor : [F.ox + def.anchor[0] * F.k, F.oy + def.anchor[1] * F.k];
}
/** How many screen px one unit of the layer's coordinates is */
export const layerUnit = (L: Layout, id: string) => {
  const { fig } = splitId(id);
  return fig < 0 ? 1 : (L.figs[fig] ?? L).k;
};

function drawBackground(svg: SVGSVGElement, L: Layout, s: State) {
  if (s.scene.bg === 'color') el('rect', { width: L.w, height: L.h, fill: s.scene.bgColor }, svg);
  if (s.scene.bg === 'dots') {
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'bgdots', width: 24, height: 24, patternUnits: 'userSpaceOnUse' }, defs);
    el('rect', { width: 24, height: 24, fill: s.scene.bgColor }, pat);
    el('circle', { cx: 6, cy: 6, r: 3, fill: shade(s.scene.bgColor, -0.1) }, pat);
    el('circle', { cx: 18, cy: 18, r: 3, fill: shade(s.scene.bgColor, -0.1) }, pat);
    el('rect', { width: L.w, height: L.h, fill: 'url(#bgdots)' }, svg);
  }
  if (s.scene.bg === 'rays') {
    el('rect', { width: L.w, height: L.h, fill: s.scene.bgColor }, svg);
    const cx = L.w / 2, cy = L.h / 2, R = Math.hypot(L.w, L.h);
    const g = el('g', { fill: shade(s.scene.bgColor, -0.08) }, svg);
    for (let i = 0; i < 16; i++) {
      const a1 = (i * 2 * Math.PI) / 16, a2 = ((i * 2 + 1) * Math.PI) / 16;
      el('path', { d: `M${cx},${cy} L${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R} L${cx + Math.cos(a2) * R},${cy + Math.sin(a2) * R}Z` }, g);
    }
  }
}

/** List of layers that can be drawn in the current state (ID -> how to draw) */
function layerDefs(L: Layout, s: State): Map<string, LayerDef> {
  const m = new Map<string, LayerDef>();
  L.figs.forEach((F, i) => figureDefs(m, F, figureOf(s, i), i));
  s.scene.texts.forEach(t => {
    if (!t.text.trim()) return;
    m.set(`text:${t.id}`, { space: 'canvas', fig: -1, anchor: textBlock(L, t, t.id).center, draw: g => drawText(g, L, t, t.id) });
  });
  return m;
}

/** Layers of one figure (IDs carry the index; the first figure has none) */
function figureDefs(m: Map<string, LayerDef>, F: FigLayout, f: FigureState, i: number) {
  const { spec, skel: sk } = F;
  const put = (local: string, anchor: Pt, draw: (g: SVGGElement) => void) => m.set(fid(i, local), { space: 'fig', fig: i, anchor, draw });
  put('fig:body', sk.hip, g => drawBody(g, spec, sk, f));
  put('fig:head', sk.head, g => drawHead(g, spec, sk, f));
  put('fig:arms', sk.shoulder, g => drawArms(g, spec, sk, f));
  f.acc.forEach(name => {
    const def = ACCESSORIES[name];
    if (!def) return;
    const layer = def.parts[0].layer;
    const anchor = layer === 'hip' ? sk.hip : layer === 'neck' || layer === 'behind' ? sk.shoulder : sk.head;
    put(`acc:${name}`, anchor, g => drawAccessory(g, spec, sk, f, name));
  });
  ([0, 1] as const).forEach(h => {
    if (!HELD[f.held[h]] || f.held[h] === 'None') return;
    put(`held:${h}`, sk.arms[h][2], g => drawHeld(g, spec, sk.arms[h], f.held[h], figColor(f, `held:${h}`)));
  });
  // Coordinates of whole-body effects: origin = center of the visible range, unit = 1/5 of the standing height (effects.ts)
  const { box } = F;
  const bc: Pt = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
  const bu = nominalHeight(spec) / 5;
  const toBody = (p: Pt): Pt => [(p[0] - bc[0]) / bu, (p[1] - bc[1]) / bu];
  const fxBody: FxBody = {
    left: (box.left - bc[0]) / bu, right: (box.right - bc[0]) / bu, top: (box.top - bc[1]) / bu, bottom: (box.bottom - bc[1]) / bu,
    hands: [toBody(sk.arms[0][2]), toBody(sk.arms[1][2])],
    feet: [toBody(sk.legs[0][2]), toBody(sk.legs[1][2])],
  };
  f.effects.forEach(name => {
    const fx = EFFECTS[name];
    if (!fx) return;
    const color = figColor(f, `fx:${name}`);
    if (BODY_FX.has(name)) put(`fx:${name}`, bc, g => fx(helpers(g, `translate(${bc[0]},${bc[1]}) scale(${bu})`, itemW(spec) / bu, color), fxBody));
    else put(`fx:${name}`, sk.head, g => fx(helpers(g, `translate(${sk.head[0]},${sk.head[1]}) scale(${spec.r})`, itemW(spec) / spec.r, color)));
  });
}

function drawText(g: SVGGElement, L: Layout, tx: TextItem, i: number) {
  const { lines, fs, lh, y0, x, anchor, textW, blockH, center } = textBlock(L, tx, i);
  // The bubble is drawn behind the text, inside the same layer (moves with the text)
  if (tx.bubble !== 'none') {
    const b = bubbleShape(tx.bubble, tx.tail, center[0], center[1], textW, blockH, fs);
    const bg = el('g', {
      fill: tx.bubbleFill, stroke: tx.bubbleLine, 'stroke-width': b.sw,
      'stroke-linejoin': tx.bubble === 'shout' ? 'miter' : 'round', 'stroke-miterlimit': 8,
    }, g);
    el('path', { d: b.d }, bg);
    b.dots.forEach(([cx, cy, r]) => el('circle', { cx, cy, r }, bg));
  }
  const ft = fontOf(tx);
  const t = el('text', {
    x,
    'text-anchor': anchor,
    'dominant-baseline': 'central',
    'font-size': fs,
    'font-weight': ft.weight,
    'font-family': ft.family,
    fill: tx.color,
    stroke: tx.outlineW > 0 ? tx.outline : 'none',
    'stroke-width': tx.outlineW > 0 ? (fs * tx.outlineW) / 100 : undefined,
    'stroke-linejoin': 'round',
    'paint-order': 'stroke',
  }, g);
  lines.forEach((ln, k) => {
    const sp = el('tspan', { x, y: y0 + k * lh }, t);
    sp.textContent = ln;
  });
}

/** Control point of a limb curve. A quadratic curve passing through the joint (midpoint) */
const limbCtrl = ([a, j, b]: [Pt, Pt, Pt]): Pt => [2 * j[0] - (a[0] + b[0]) / 2, 2 * j[1] - (a[1] + b[1]) / 2];
const P = (p: Pt) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;

/** Line of one limb (straight: bends at the joint / curve: smooth curve through the joint) */
function limbPath(spec: Spec, l: [Pt, Pt, Pt]) {
  return spec.curve ? `M${P(l[0])} Q${P(limbCtrl(l))} ${P(l[2])}` : `M${P(l[0])} L${P(l[1])} L${P(l[2])}`;
}

type Part = 'legs' | 'torso' | 'arms' | 'hands';
/** Draw the body lines (line color = currentColor) */
function strokeParts(g: Element, spec: Spec, sk: Skeleton, s: FigureState, parts: Part[]) {
  const layer = el('g', { stroke: 'currentColor', 'stroke-width': spec.stroke }, g);
  const limb = (l: [Pt, Pt, Pt]) => el('path', { d: limbPath(spec, l) }, layer);
  parts.forEach(p => {
    if (p === 'legs') sk.legs.forEach(limb);
    if (p === 'torso') el('path', { d: `M${P(sk.hip)} Q${P(sk.torsoCtrl)} ${P(sk.shoulder)}` }, layer);
    if (p === 'arms') sk.arms.forEach(limb);
    // The hand holding a held item is not drawn at all, so no black hand dot shows on or through the item
    if (p === 'hands') sk.arms.forEach((arm, i) => { if (!HELD[s.held[i]] || s.held[i] === 'None') drawHand(layer, spec, arm, s.hands[i]); });
  });
}

function drawBody(g: Element, spec: Spec, sk: Skeleton, s: FigureState) {
  strokeParts(g, spec, sk, s, ['legs', 'torso']);
}

function drawArms(g: Element, spec: Spec, sk: Skeleton, s: FigureState) {
  strokeParts(g, spec, sk, s, ['arms', 'hands']);
}

function drawHead(g: Element, spec: Spec, sk: Skeleton, s: FigureState) {
  const c = sk.head, rw = spec.ringW, ring = s.body.head === 'ring';
  if (ring) el('circle', { cx: c[0], cy: c[1], r: spec.r - rw / 2, fill: s.body.fill, stroke: 'currentColor', 'stroke-width': rw }, g);
  else el('circle', { cx: c[0], cy: c[1], r: spec.r, fill: 'currentColor', stroke: 'none' }, g);
  // Face parts are designed for a head of radius 2 -> scale to fit inside the head
  const k = (ring ? spec.r - rw * 0.6 : spec.r) / 2;
  drawFace(g, ring ? 'currentColor' : s.body.fill, `translate(${c[0]},${c[1]}) rotate(${sk.tilt}) scale(${k}) translate(0,${spec.faceDy})`, s.face.expr, s.face.cheek ? s.face.cheekColor : undefined);
}

/** Item color (id = layer ID; later figures carry the index) */
export function colorOf(s: State, id: string): string {
  const { fig, local } = splitId(id);
  return figColor(figureOf(s, fig), local);
}
/** Item color of figure f (id = ID within the figure). Without a per-item color, the per-kind color */
export function figColor(s: FigureState, id: string): string {
  const own = s.colors[id];
  if (own) return own;
  const [kind, name] = id.split(':');
  if (kind === 'acc') return s.accColors[ACCESSORIES[name]?.cat] ?? '#888';
  if (kind === 'held') return s.heldColor;
  return s.effectColor;
}

const colorUse = new Map<string, boolean>();
/** Whether changing the color changes the look (false for things with fixed colors, such as sweat and sparkles).
 *  Draw with two colors to compare. kind = acc / held / fx, name = item name */
export function usesColor(kind: string, name: string): boolean {
  const key = `${kind}:${name}`;
  let v = colorUse.get(key);
  if (v === undefined) {
    const draw = (c: string) => {
      const g = document.createElementNS(NS, 'g');
      const hp = helpers(g, '', 1, c);
      if (kind === 'acc') ACCESSORIES[name]?.parts.forEach(p => p.draw(hp));
      else if (kind === 'held') HELD[name]?.(hp);
      else EFFECTS[name]?.(hp, STD_BODY);
      return g.innerHTML.replace(/id="[^"]*"|url\(#[^)]*\)/g, '');
    };
    v = draw('#ff0000') !== draw('#0000ff');
    colorUse.set(key, v);
  }
  return v;
}

/** Outline thickness of small items. Thinner than the figure's line (ITEM_LINE times), with an upper limit so fine details do not get crushed even on thick-line proportions */
const ITEM_LINE = 0.6;
// Item lines are set separately from body lines (the previous standard thickness 0.35u x ITEM_LINE)
const itemW = (_spec: Spec) => 0.35 * U * ITEM_LINE;

/** One item. Head-area items (back / front) use head coordinates; torso items (neck / behind: origin at the shoulder, hip: origin at the hip) follow the torso direction */
function drawAccessory(g: Element, spec: Spec, sk: Skeleton, s: FigureState, name: string) {
  const def = ACCESSORIES[name];
  const color = figColor(s, `acc:${name}`);
  def.parts.forEach(p => {
    let t: string, unit: number;
    if (p.layer === 'back' || p.layer === 'front') {
      t = `translate(${sk.head[0]},${sk.head[1]}) rotate(${sk.tilt}) scale(${spec.r})`;
      unit = spec.r;
    } else {
      // When the torso is bent, use the direction of the tangent at the root
      const ang = p.layer === 'hip' ? angleOf(sk.torsoCtrl, sk.hip) : angleOf(sk.shoulder, sk.torsoCtrl);
      const [ox, oy] = p.layer === 'hip' ? sk.hip : sk.shoulder;
      t = `translate(${ox},${oy}) rotate(${-ang}) scale(${U})`;
      unit = U;
    }
    p.draw(helpers(g, t, itemW(spec) / unit, color));
  });
}

function drawHeld(g: Element, spec: Spec, arm: [Pt, Pt, Pt], name: string, color: string) {
  const fn = HELD[name];
  if (!fn || name === 'None') return;
  const w = arm[2];
  const unit = (spec.r / (3 * U)) * U; // match the head size
  fn(helpers(g, `translate(${w[0]},${w[1]}) scale(${unit})`, itemW(spec) / unit, color));
}

function drawHand(g: Element, spec: Spec, arm: [Pt, Pt, Pt], type: string) {
  const fn = HANDS[type];
  if (!fn) return;
  // Match the hand to the forearm direction (for curves, the tangent direction at the wrist)
  const w = arm[2];
  const a = angleOf(spec.curve ? limbCtrl(arm) : arm[1], w);
  const side = Math.sin((a * Math.PI) / 180) >= -0.01 ? 1 : -1;
  const sc = U * spec.handK;
  const hg = el('g', { transform: `translate(${w[0]},${w[1]}) rotate(${-a}) scale(${sc})`, fill: 'currentColor', stroke: 'currentColor' }, g);
  fn(makeHandHelpers(hg), side);
}
