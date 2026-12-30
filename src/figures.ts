// Second and later figures: add, duplicate, delete, flip horizontally
//   The first figure is the top-level fields of State; later ones are in State.figures (state.ts).
//   Layer IDs: no index for the first figure; later ones are prefixed with "index/" (fid / splitId).
//   When a figure is deleted, later figures' indexes shift forward by one, so the IDs in offsets and
//   layerOrder are renamed together
import { layout } from './figure';
import { layerOrder } from './layers';
import { DEFAULT_STATE, MAX_FIGURES, POS_LIMIT, STAND, ZOOM_RANGE, fid, figCount, figureOf, splitId, type FigureState, type State } from './state';

const FIG_KEYS = ['body', 'pose', 'face', 'hands', 'acc', 'accColors', 'held', 'heldColor', 'effects', 'effectColor', 'colors'] as const;

/** Take figure i out as a copy that excludes the other fields */
export function getFigure(s: State, i: number): FigureState {
  const f = figureOf(s, i);
  const out = Object.fromEntries(FIG_KEYS.map(k => [k, structuredClone(f[k])])) as unknown as FigureState;
  out.scene = { shadow: f.scene.shadow, zoom: f.scene.zoom, x: f.scene.x, y: f.scene.y };
  return out;
}
/** Put a figure at slot i (the first figure is written to the top-level fields) */
function putFigure(s: State, i: number, f: FigureState) {
  if (i > 0) { s.figures[i - 1] = f; return; }
  FIG_KEYS.forEach(k => { (s as unknown as Record<string, unknown>)[k] = f[k]; });
  Object.assign(s.scene, f.scene);
}

/** Rename layer IDs (IDs for which null is returned are removed) */
function remapIds(s: State, fn: (fig: number, local: string, id: string) => string | null) {
  const map = (id: string) => {
    const { fig, local } = splitId(id);
    return fig < 0 ? id : fn(fig, local, id);
  };
  s.offsets = Object.fromEntries(Object.entries(s.offsets).flatMap(([id, o]) => {
    const n = map(id);
    return n ? [[n, o]] : [];
  }));
  if (s.layerOrder) s.layerOrder = s.layerOrder.flatMap(id => map(id) ?? []);
}

export type AddKind = 'copy' | 'partner' | 'child';
export const ADD_LABEL: Record<AddKind, string> = {
  copy: 'Duplicate current stickman',
  partner: 'Faceless partner',
  child: 'Child (0.8×)',
};

/** Offset when placing side by side, and the position range that fits without overflowing (both as % of canvas width). Matches the figure width */
function sideGap(s: State, from: number): { gap: number; bound: number } {
  const L = layout(s), F = L.figs[from];
  const w = (F.box.right - F.box.left) * F.k;
  return {
    gap: Math.max(16, Math.min(45, ((w * 1.35 + 20) / L.w) * 100)),
    bound: Math.max(0, Math.min(45, 50 - ((w / 2 + 8) / L.w) * 100)),
  };
}

/**
 * Add one stickman and return its index (null if already full).
 * copy = duplicate the stickman at index `from` as is (items, colors and offsets too),
 * partner = same body look, but no face, attention pose and no props; child = same body look and face, at 0.8x.
 * The new stickman is placed beside the source one (where it does not overlap)
 */
export function addFigure(s: State, kind: AddKind, from: number): number | null {
  const n = figCount(s);
  if (n >= MAX_FIGURES) return null;
  const src = getFigure(s, from);
  const { gap, bound } = sideGap(s, from);
  let f: FigureState;
  if (kind === 'copy') f = src;
  else {
    const d = structuredClone(DEFAULT_STATE);
    f = {
      ...getFigure(d, 0),
      body: { ...src.body },
      accColors: { ...src.accColors }, heldColor: src.heldColor, effectColor: src.effectColor,
      pose: structuredClone(STAND),
      face: kind === 'partner' ? { ...src.face, expr: 'None', cheek: false } : { ...src.face },
      scene: { ...src.scene },
    };
    if (kind === 'child') f.scene.zoom = Math.max(ZOOM_RANGE[0], Math.round(src.scene.zoom * 0.8 * 100) / 100);
  }
  const clampX = (v: number) => Math.max(-POS_LIMIT, Math.min(POS_LIMIT, Math.round(v * 10) / 10));
  // If a single figure is in the middle, split left and right for two
  if (n === 1 && Math.abs(src.scene.x) < 5) {
    figureOf(s, from).scene.x = clampX(src.scene.x - gap / 2);
    f.scene.x = clampX(src.scene.x + gap / 2);
  } else {
    // Right if free, otherwise left. Look for a spot that does not overlap other figures
    // (if everything overlaps, the spot farthest from the other figures)
    const xs = Array.from({ length: n }, (_, i) => figureOf(s, i).scene.x);
    // Search within the range that stays inside the canvas (for the 3rd and 4th figures with no room, overlap slightly)
    const grid = Array.from({ length: 19 }, (_, k) => -45 + k * 5);
    const tries = [src.scene.x + gap, src.scene.x - gap, src.scene.x + 2 * gap, src.scene.x - 2 * gap, ...grid, 0].filter(x => Math.abs(x) <= bound);
    const room = (x: number) => Math.min(...xs.map(o => Math.abs(o - x)));
    f.scene.x = clampX(tries.find(x => room(x) >= gap * 0.8) ?? tries.reduce((a, b) => (room(b) > room(a) ? b : a)));
  }
  // When duplicating, also copy the moved amounts and layer order (order within that figure)
  const order = s.layerOrder ? layerOrder(s) : null;
  s.figures.push(f);
  if (kind === 'copy') {
    Object.entries(s.offsets).forEach(([id, o]) => {
      const { fig, local } = splitId(id);
      if (fig === from) s.offsets[fid(n, local)] = { ...o };
    });
    if (order) {
      const mine = order.filter(id => splitId(id).fig === from).map(id => fid(n, splitId(id).local));
      const firstText = order.findIndex(id => splitId(id).fig < 0);
      const at = firstText < 0 ? order.length : firstText;
      s.layerOrder = [...order.slice(0, at), ...mine, ...order.slice(at)];
    }
  }
  return n;
}

/** Delete figure i (not when only one remains). Shift later figures' indexes forward by one */
export function removeFigure(s: State, i: number) {
  const n = figCount(s);
  if (n <= 1 || i < 0 || i >= n) return;
  const list = Array.from({ length: n }, (_, k) => getFigure(s, k)).filter((_, k) => k !== i);
  putFigure(s, 0, list[0]);
  s.figures = list.slice(1);
  remapIds(s, (fig, local) => (fig === i ? null : fig > i ? fid(fig - 1, local) : fid(fig, local)));
}

/** Flip figure i horizontally (pose, hands, held items, position, and that figure's moved items) */
export function mirrorFigure(s: State, i: number) {
  const f = figureOf(s, i);
  const flip = (j: [number, number]): [number, number] => [-j[0], -j[1]];
  f.pose.torso = -f.pose.torso;
  f.pose.head = -f.pose.head;
  f.pose.bend = -(f.pose.bend ?? 0);
  f.pose.arms = [flip(f.pose.arms[1]), flip(f.pose.arms[0])];
  f.pose.legs = [flip(f.pose.legs[1]), flip(f.pose.legs[0])];
  f.hands = [f.hands[1], f.hands[0]];
  f.held = [f.held[1], f.held[0]];
  f.scene.x = -f.scene.x;
  // Flip moved items horizontally too. Swap the left and right held items
  const swap = (local: string) => (local === 'held:0' ? 'held:1' : local === 'held:1' ? 'held:0' : local);
  f.colors = Object.fromEntries(Object.entries(f.colors).map(([id, c]) => [swap(id), c]));
  const offs = s.offsets;
  s.offsets = Object.fromEntries(Object.entries(offs).map(([id, o]) => {
    const { fig, local } = splitId(id);
    return fig === i ? [fid(i, swap(local)), { ...o, x: -o.x, r: -o.r }] : [id, o];
  }));
  if (s.layerOrder) s.layerOrder = s.layerOrder.map(id => {
    const { fig, local } = splitId(id);
    return fig === i ? fid(i, swap(local)) : id;
  });
}

/** Clear the moved amounts and rearranged order of figure i (for automatic mode) */
export function clearFigureLayers(s: State, i: number) {
  remapIds(s, (fig, _local, id) => (fig === i ? null : id));
}
