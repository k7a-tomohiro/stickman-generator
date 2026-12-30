// Dress-up state (all plain JSON, used as-is for saving, undo and sharing)

export type Joint = [number, number]; // [root angle, bend] in degrees

export interface Pose {
  torso: number;
  head: number;
  arms: [Joint, Joint]; // [left, right]
  legs: [Joint, Joint];
  lift: number; // u
  bend: number; // torso bend (%); used only for curves. Positive bulges to the right
}

/** Ranges for body proportions (heads tall) and line thickness (u) */
export const HEADS_RANGE = [2.5, 5] as const;
// Convert old saved data (3-step choice) to numbers
const OLD_PRESETS: Record<string, number> = { compact: 2.5, three: 3, standard: 5 };
export type HeadStyle = 'ring' | 'solid';

/** How far an item etc. was moved. x / y = offset (stick figure coordinates, px), s = scale factor, r = rotation (degrees) */
export interface Offset {
  x: number;
  y: number;
  s: number;
  r: number;
}
export const NO_OFFSET: Offset = { x: 0, y: 0, s: 1, r: 0 };
export const OFFSET_LIMITS = { x: 400, y: 400, s: [0.3, 3], r: 180 } as const;

/** One stick figure (pose, body, face, hands, items, held items, effects, plus their colors, size and position) */
export interface FigureState {
  body: {
    heads: number; // heads tall (2.5-5)
    head: HeadStyle;
    line: string; // line color
    fill: string; // fill color inside the head
    curve: boolean; // draw limbs and torso as curves
  };
  pose: Pose;
  face: { expr: string; cheek: boolean; cheekColor: string };
  hands: [string, string];
  acc: string[];
  /** Color per kind. Used when there is no per-item color (colors) and when a new item is picked */
  accColors: Record<string, string>;
  held: [string, string];
  heldColor: string;
  effects: string[];
  effectColor: string;
  /** Per-item colors (key = ID within that figure: acc:name / held:0|1 / fx:name; no figure index) */
  colors: Record<string, string>;
  /** Shadow at the feet, size and position (the first figure uses the matching fields of State.scene) */
  scene: { shadow: boolean; zoom: number; x: number; y: number };
}

/**
 * State of the whole picture. The first stickman lives in the top-level fields (body, pose, ...),
 * and the second and later ones in figures (so that old single-stickman saves load as the first stickman)
 */
export interface State extends FigureState {
  /** Second and later figures (up to MAX_FIGURES - 1) */
  figures: FigureState[];
  /** Moved amount per layer (key = layer ID; see layers.ts) */
  offsets: Record<string, Offset>;
  /** Layer order rearranged by the user (back -> front). null = default order */
  layerOrder: string[] | null;
  scene: {
    size: string; // canvas shape (key of SHAPES in figure.ts)
    bg: 'none' | 'color' | 'dots' | 'rays';
    bgColor: string;
    shadow: boolean;
    zoom: number; // 1 = actual size
    x: number; // horizontal position (% of canvas width)
    y: number; // vertical position (% of canvas height; positive = down)
    /** Text to place (up to TEXT_SLOTS; can be added or removed; empty text is not drawn) */
    texts: TextItem[];
  };
}
export type TextAlign = 'left' | 'center' | 'right';
/** Fonts (TEXT_FONTS in figure.ts). Uses typefaces installed on the computer (nothing is downloaded) */
export const TEXT_FONT_IDS = ['gothic', 'maru', 'mincho', 'hand'] as const;
export type TextFont = (typeof TEXT_FONT_IDS)[number];
/** Bubble shape: none, round, rect, think (cloud-like), shout (jagged) */
export const BUBBLE_IDS = ['none', 'round', 'rect', 'think', 'shout'] as const;
export type Bubble = (typeof BUBBLE_IDS)[number];
/** Bubble tail direction (as seen on screen). For the think bubble, small circles line up in this direction */
export const TAIL_IDS = ['none', 'bl', 'b', 'br', 'l', 'r', 'tl', 't', 'tr'] as const;
export type Tail = (typeof TAIL_IDS)[number];
export interface TextItem {
  /** Index 0 to TEXT_SLOTS-1. Used for the layer ID (text:index) and the initial placement. Does not change when other texts are deleted */
  id: number;
  text: string;
  color: string;
  size: number; // px
  align: TextAlign; // left / center / right alignment
  font: TextFont;
  /** Outline color and width (% of text size; 0 = no outline) */
  outline: string;
  outlineW: number;
  bubble: Bubble;
  tail: Tail;
  bubbleFill: string;
  bubbleLine: string;
}
export const TEXT_SLOTS = 10;
export const TEXT_SIZE_RANGE = [16, 160] as const;
export const OUTLINE_RANGE = [0, 40] as const;
/** Number of stick figures that can be drawn together */
export const MAX_FIGURES = 4;

/* ---------- Figure index and layer IDs ----------
   The layer IDs of the first figure (index 0) are unchanged from before (fig:body, acc:name, etc.).
   Later figures get the index prefix (1/fig:body, 2/acc:name, etc.). Text (text:index) belongs to the whole picture */
export const figCount = (s: State) => 1 + s.figures.length;
/** Figure at index i (the first figure if the index does not exist) */
export const figureOf = (s: State, i: number): FigureState => (i > 0 && s.figures[i - 1]) || s;
/** ID within a figure -> layer ID */
export const fid = (i: number, local: string) => (i > 0 ? `${i}/${local}` : local);
/** Layer ID -> figure index (-1 for text) and ID within the figure */
export function splitId(id: string): { fig: number; local: string } {
  const m = /^(\d)\/(.+)$/.exec(id);
  if (m) return { fig: Number(m[1]), local: m[2] };
  return { fig: id.startsWith('text:') ? -1 : 0, local: id };
}
/** Large-head proportions (2.5 and 3 heads tall) draw the head first (behind) so the hands can be in front of the face */
export const headFirst = (body: FigureState['body']) => body.heads < 4;

export const BLANK_TEXT: Omit<TextItem, 'id'> = {
  text: '', color: '#1a1a1a', size: 40, align: 'center',
  // Use the previous look (round gothic, white outline 18%) as the initial value
  font: 'maru', outline: '#ffffff', outlineW: 18,
  bubble: 'none', tail: 'bl', bubbleFill: '#ffffff', bubbleLine: '#1a1a1a',
};
/** Smallest free index (null if none is free = no more can be added) */
export function freeTextId(texts: TextItem[]): number | null {
  for (let i = 0; i < TEXT_SLOTS; i++) if (!texts.some(t => t.id === i)) return i;
  return null;
}

export const STAND: Pose = { torso: 0, head: 0, arms: [[-22, 0], [22, 0]], legs: [[-8, 0], [8, 0]], lift: 0, bend: 0 };

export const POSES: Record<string, { pose: Partial<Pose>; hands?: [string, string] }> = {
  Attention: { pose: {}, hands: ['Round', 'Round'] },
  Wave: { pose: { head: -8, arms: [[-22, 0], [100, 35]] }, hands: ['Round', 'Open hand'] },
  Hooray: { pose: { arms: [[-115, -15], [115, 15]], legs: [[-12, 0], [12, 0]] }, hands: ['Open hand', 'Open hand'] },
  Point: { pose: { head: 6, arms: [[-22, 0], [90, 0]] }, hands: ['Round', 'Pointing finger'] },
  Walk: { pose: { arms: [[20, 0], [-20, 0]], legs: [[-22, 0], [22, 0]] }, hands: ['Round', 'Round'] },
  Run: { pose: { torso: 12, arms: [[-50, -60], [60, 80]], legs: [[-30, -60], [55, -55]], lift: 1 }, hands: ['Round', 'Round'] },
  Thinking: { pose: { head: 10, arms: [[-22, 0], [25, 140]] }, hands: ['Round', 'Round'] },
  Jump: { pose: { arms: [[-115, -15], [115, 15]], legs: [[-25, -40], [25, 40]], lift: 3 }, hands: ['Open hand', 'Open hand'] },
  Victory: { pose: { head: -6, arms: [[-30, 20], [60, 120]], legs: [[-14, 0], [14, 0]] }, hands: ['Round', 'Fist'] },
  'Thumbs up': { pose: { arms: [[-22, 0], [60, 60]] }, hands: ['Round', 'Thumbs up'] },
  Peace: { pose: { head: 8, arms: [[-22, 0], [120, 20]] }, hands: ['Round', 'Peace'] },
  Bow: { pose: { torso: 35, head: 10, arms: [[10, 0], [30, 0]], legs: [[-4, 0], [4, 0]] }, hands: ['Round', 'Round'] },
  Sit: { pose: { arms: [[-30, -40], [30, 40]], legs: [[-80, 80], [80, -80]] }, hands: ['Round', 'Round'] },
  'Hands on hips': { pose: { arms: [[-60, 110], [60, -110]], legs: [[-14, 0], [14, 0]] }, hands: ['Round', 'Round'] },
  // ── Additional poses (those bringing a hand near the face place the hand beside the head. Arms do not cross in front of the body)
  Salute: { pose: { head: -4, arms: [[-18, 0], [110, 65]], legs: [[-4, 0], [4, 0]] }, hands: ['Round', 'Flat hand'] },
  'On the phone': { pose: { head: 8, arms: [[-22, 0], [95, 76]] }, hands: ['Round', 'Round'] },
  'Scratch head': { pose: { head: 14, arms: [[-22, 0], [118, 50]], legs: [[-10, 0], [8, 0]] }, hands: ['Round', 'Round'] },
  Shh: { pose: { head: -4, arms: [[-22, 0], [35, 140]] }, hands: ['Round', 'Pointing finger'] },
  'Arms wide': { pose: { head: 0, arms: [[-88, -25], [88, 25]], legs: [[-12, 0], [12, 0]] }, hands: ['Open hand', 'Open hand'] },
  Clap: { pose: { arms: [[-35, -125], [35, 125]], legs: [[-10, 0], [10, 0]] }, hands: ['Open hand', 'Open hand'] },
  Cry: { pose: { head: 6, arms: [[-70, -95], [70, 95]], legs: [[-6, 0], [6, 0]] }, hands: ['Round', 'Round'] },
  Slump: { pose: { torso: 0, head: 30, bend: 20, arms: [[-28, 10], [30, -10]], legs: [[-9, 6], [9, -6]] }, hands: ['Round', 'Round'] },
  'Lie down': { pose: { torso: 90, head: -12, bend: -10, arms: [[-135, 75], [-70, -10]], legs: [[-88, 0], [-100, 6]], lift: 1.2 }, hands: ['Round', 'Round'] },
};

export const DEFAULT_STATE: State = {
  body: { heads: 2.5, head: 'ring', line: '#1a1a1a', fill: '#ffffff', curve: false },
  pose: structuredClone(STAND),
  face: { expr: 'Happy', cheek: true, cheekColor: '#ffb8c8' },
  hands: ['Round', 'Round'],
  acc: [],
  accColors: { hat: '#ff7a59', hair: '#ff5c8a', face: '#4a7bd0', body: '#3fb27f' },
  held: ['None', 'None'],
  heldColor: '#ff5c8a',
  effects: [],
  effectColor: '#ff5c5c',
  colors: {},
  figures: [],
  offsets: {},
  layerOrder: null,
  scene: {
    size: '1:1',
    bg: 'none',
    bgColor: '#fff6d8',
    shadow: true,
    zoom: 1,
    x: 0,
    y: 0,
    texts: [{ id: 0, ...BLANK_TEXT }],
  },
};

/** Range of figure position (%). A figure may stick out of the canvas a little */
export const POS_LIMIT = 60;
/** Range of figure scale (x). The lower limit is 0.3 so a child role (0.8x) can be made even in a small picture */
export const ZOOM_RANGE = [0.3, 1.6] as const;

/** Old "image size" names -> canvas shape */
const OLD_SIZES: Record<string, string> = { square: '1:1', icon: '1:1', portrait: '3:4', wide: '16:9', stamp: '1:1', 'line-tab': '4:3' };

/** Adapt saved data to the current shape.
 *  Never trust loaded files, share links or browser storage: check every type and range.
 *  Wrong or missing values fall back to defaults (so old data still loads when fields are added) */
export function normalize(raw: unknown): State {
  const b = structuredClone(DEFAULT_STATE);
  const r = obj(raw);
  const scene = obj(r.scene);
  const size = str(scene.size, b.scene.size, 20);
  // Keep the field order the same as DEFAULT_STATE (some places compare JSON strings)
  const { scene: fs, ...first } = figure(r);
  return {
    ...first,
    figures: (Array.isArray(r.figures) ? r.figures : []).slice(0, MAX_FIGURES - 1).map(f => figure(obj(f))),
    offsets: offsets(r.offsets),
    // Convert the old single text layer ID 'text' to the first text 'text:0'
    layerOrder: Array.isArray(r.layerOrder) ? list(r.layerOrder, 400).map(id => (id === 'text' ? 'text:0' : id)) : null,
    scene: {
      size: OLD_SIZES[size] ?? size,
      bg: oneOf(scene.bg, ['none', 'color', 'dots', 'rays'] as const, b.scene.bg),
      bgColor: color(scene.bgColor, b.scene.bgColor),
      ...fs,
      texts: texts(scene),
    },
  };
}

/** Validate one figure (the first is the top level of the saved data; later ones are entries in figures) */
function figure(r: Obj): FigureState {
  const b = DEFAULT_STATE;
  const body = obj(r.body), pose = obj(r.pose), face = obj(r.face), scene = obj(r.scene), accColors = obj(r.accColors);
  return {
    body: {
      heads: num(body.heads, OLD_PRESETS[String(body.preset)] ?? b.body.heads, ...HEADS_RANGE),
      head: oneOf(body.head, ['ring', 'solid'] as const, b.body.head),
      line: color(body.line, b.body.line),
      fill: color(body.fill, b.body.fill),
      curve: bool(body.curve, b.body.curve),
    },
    pose: {
      torso: num(pose.torso, b.pose.torso, -180, 180),
      head: num(pose.head, b.pose.head, -180, 180),
      arms: pair(pose.arms, b.pose.arms, joint),
      legs: pair(pose.legs, b.pose.legs, joint),
      lift: num(pose.lift, b.pose.lift, 0, 8),
      bend: num(pose.bend, b.pose.bend, -60, 60),
    },
    face: {
      expr: str(face.expr, b.face.expr, 20),
      cheek: bool(face.cheek, b.face.cheek),
      cheekColor: color(face.cheekColor, b.face.cheekColor),
    },
    hands: pair(r.hands, b.hands, (v, d) => str(v, d, 20)),
    acc: list(r.acc, 40),
    accColors: Object.fromEntries(Object.keys(b.accColors).map(k => [k, color(accColors[k], b.accColors[k])])),
    held: pair(r.held, b.held, (v, d) => str(v, d, 20)),
    heldColor: color(r.heldColor, b.heldColor),
    effects: list(r.effects, 40),
    effectColor: color(r.effectColor, b.effectColor),
    colors: itemColors(r.colors),
    scene: {
      shadow: bool(scene.shadow, b.scene.shadow),
      zoom: num(scene.zoom, b.scene.zoom, ZOOM_RANGE[0], ZOOM_RANGE[1]),
      x: num(scene.x, b.scene.x, -POS_LIMIT, POS_LIMIT),
      y: num(scene.y, b.scene.y, -POS_LIMIT, POS_LIMIT),
    },
  };
}

/* ---------- How values are validated ---------- */
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});
const num = (v: unknown, d: number, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
const str = (v: unknown, d: string, maxLen: number) => (typeof v === 'string' ? v.slice(0, maxLen) : d);
const color = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d);
const oneOf = <T extends string>(v: unknown, opts: readonly T[], d: T): T => (opts.includes(v as T) ? (v as T) : d);
const list = (v: unknown, max: number) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.length <= 32))].slice(0, max) : [];
function itemColors(v: unknown): Record<string, string> {
  return Object.fromEntries(Object.entries(obj(v))
    .filter(([k, c]) => /^(acc|held|fx):/.test(k) && k.length <= 40 && color(c, '') !== '')
    .slice(0, 200)
    .map(([k, c]) => [k, color(c, '')]));
}
function texts(scene: Obj): TextItem[] {
  const raw = Array.isArray(scene.texts) ? scene.texts : [];
  // Old shape (only one text: text / textColor / textSize)
  const list = Array.isArray(scene.texts) ? raw : [{ text: scene.text, color: scene.textColor, size: scene.textSize }];
  const out: TextItem[] = [];
  list.slice(0, TEXT_SLOTS).forEach((v, i) => {
    const t = obj(v);
    const text = str(t.text, BLANK_TEXT.text, 60);
    // Old data without indexes (10 slots): skip empty slots. Indexes stay in slot order
    if (!('id' in t) && !text.trim() && list.length > 1) return;
    let id = Number.isInteger(t.id) && (t.id as number) >= 0 && (t.id as number) < TEXT_SLOTS ? (t.id as number) : i;
    if (out.some(o => o.id === id)) id = freeTextId(out) ?? -1;
    if (id < 0) return;
    out.push({
      id,
      text,
      color: color(t.color, BLANK_TEXT.color),
      size: num(t.size, BLANK_TEXT.size, ...TEXT_SIZE_RANGE),
      align: oneOf(t.align, ['left', 'center', 'right'] as const, BLANK_TEXT.align),
      font: oneOf(t.font, TEXT_FONT_IDS, BLANK_TEXT.font),
      outline: color(t.outline, BLANK_TEXT.outline),
      outlineW: num(t.outlineW, BLANK_TEXT.outlineW, ...OUTLINE_RANGE),
      bubble: oneOf(t.bubble, BUBBLE_IDS, BLANK_TEXT.bubble),
      tail: oneOf(t.tail, TAIL_IDS, BLANK_TEXT.tail),
      bubbleFill: color(t.bubbleFill, BLANK_TEXT.bubbleFill),
      bubbleLine: color(t.bubbleLine, BLANK_TEXT.bubbleLine),
    });
  });
  return out;
}
function offsets(v: unknown): Record<string, Offset> {
  const out: Record<string, Offset> = {};
  Object.entries(obj(v)).slice(0, 400).forEach(([k, raw]) => {
    if (k.length > 32) return;
    if (k === 'text') k = 'text:0';
    const o = obj(raw), L = OFFSET_LIMITS;
    out[k] = { x: num(o.x, 0, -L.x, L.x), y: num(o.y, 0, -L.y, L.y), s: num(o.s, 1, L.s[0], L.s[1]), r: num(o.r, 0, -L.r, L.r) };
  });
  return out;
}
const joint = (v: unknown, d: Joint): Joint =>
  Array.isArray(v) && v.length === 2 ? [num(v[0], d[0], -180, 180), num(v[1], d[1], -180, 180)] : [...d];
function pair<T>(v: unknown, d: [T, T], each: (x: unknown, d: T) => T): [T, T] {
  return Array.isArray(v) && v.length === 2 ? [each(v[0], d[0]), each(v[1], d[1])] : [each(undefined, d[0]), each(undefined, d[1])];
}

/** State store with undo / redo */
export class Store {
  state: State;
  private past: string[] = [];
  private future: string[] = [];
  private listeners: (() => void)[] = [];
  private lastCommit = 0;

  constructor(initial: State) {
    this.state = initial;
  }

  subscribe(fn: () => void) {
    this.listeners.push(fn);
  }

  /** Change the state. With merge = true, consecutive operations (slider, drag) are combined into one undo step */
  /**
   * merge = 'start' first creates an undo boundary, then groups the following merge = true changes (for the start of a drag)
   */
  update(fn: (s: State) => void, merge: boolean | 'start' = false) {
    const now = Date.now();
    if (merge !== true || now - this.lastCommit > 600) {
      this.past.push(JSON.stringify(this.state));
      if (this.past.length > 100) this.past.shift();
      this.future = [];
    }
    this.lastCommit = merge ? now : 0; // both 'start' and true merge changes within 0.6 seconds from here
    fn(this.state);
    this.emit();
  }

  replace(s: State) {
    this.update(st => Object.assign(st, structuredClone(s)));
  }

  undo() {
    const prev = this.past.pop();
    if (!prev) return;
    this.future.push(JSON.stringify(this.state));
    this.state = JSON.parse(prev);
    this.lastCommit = 0;
    this.emit();
  }

  redo() {
    const next = this.future.pop();
    if (!next) return;
    this.past.push(JSON.stringify(this.state));
    this.state = JSON.parse(next);
    this.lastCommit = 0;
    this.emit();
  }

  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }

  private emit() {
    this.listeners.forEach(f => f());
  }
}
