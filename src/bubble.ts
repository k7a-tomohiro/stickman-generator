// Speech bubble shapes. Surround a text block (center cx, cy, width w, height h) with some margin
//   round = ellipse, rect = rounded rectangle, think = cloud-like (small circles instead of a tail), shout = jagged
//   The tail traces the outside in a single line (so there is no seam between fill and stroke)
import type { Bubble, Tail } from './state';
import type { Pt } from './svg';

export interface BubbleShape {
  /** Outer shape (one path) */
  d: string;
  /** Small circles of the think bubble [x, y, radius] */
  dots: [number, number, number][];
  /** Line thickness (px) */
  sw: number;
  /** How far it sticks out above and below the text block (used to decide the initial placement) */
  top: number;
  bottom: number;
}

/** Tail direction (screen direction; down = +y). Angle of the root on the top of the ellipse and the direction of the tip */
const TAIL_DIR: Record<Exclude<Tail, 'none'>, { ang: number; v: Pt }> = {
  bl: { ang: 118, v: [-0.55, 1] },
  b: { ang: 90, v: [0, 1] },
  br: { ang: 62, v: [0.55, 1] },
  l: { ang: 172, v: [-1, 0.28] },
  r: { ang: 8, v: [1, 0.28] },
  tl: { ang: 242, v: [-0.55, -1] },
  t: { ang: 270, v: [0, -1] },
  tr: { ang: 298, v: [0.55, -1] },
};
const unit = ([x, y]: Pt): Pt => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const f = (n: number) => n.toFixed(2);
const P = (p: Pt) => `${f(p[0])},${f(p[1])}`;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Choose the ellipse radii so the four corners of the text box fit inside the ellipse (vertical radius is k times the box height) */
function fitEllipse(a: number, b: number, k: number): [number, number] {
  const ry = b * k;
  return [a / Math.sqrt(1 - 1 / (k * k)), ry];
}

/** Tail: root b1 -> tip -> root b2. Bend both sides slightly inward to make the tip look thin */
function tailSeg(b1: Pt, tip: Pt, b2: Pt): string {
  const mid = lerp(b1, b2, 0.5);
  const axis = lerp(mid, tip, 0.5);
  const c1 = lerp(lerp(b1, tip, 0.5), axis, 0.35);
  const c2 = lerp(lerp(b2, tip, 0.5), axis, 0.35);
  return ` L${P(b1)} Q${P(c1)} ${P(tip)} Q${P(c2)} ${P(b2)}`;
}

/** Take n points on the ellipse so that arc lengths are roughly equal (angle = parameter) */
function evenAngles(rx: number, ry: number, n: number, start: number, step: (i: number) => number): number[] {
  const N = 720, len: number[] = [0];
  let prev: Pt = [rx * Math.cos(start), ry * Math.sin(start)];
  for (let i = 1; i <= N; i++) {
    const t = start + (i / N) * Math.PI * 2;
    const p: Pt = [rx * Math.cos(t), ry * Math.sin(t)];
    len.push(len[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]));
    prev = p;
  }
  const weights = Array.from({ length: n }, (_, i) => step(i));
  const total = weights.reduce((x, y) => x + y, 0);
  const out: number[] = [];
  let acc = 0, j = 0;
  for (let i = 0; i < n; i++) {
    const target = (acc / total) * len[N];
    while (j < N && len[j + 1] < target) j++;
    const seg = len[j + 1] - len[j] || 1;
    out.push(start + ((j + (target - len[j]) / seg) / N) * Math.PI * 2);
    acc += weights[i];
  }
  return out;
}

export function bubbleShape(kind: Exclude<Bubble, 'none'>, tail: Tail, cx: number, cy: number, w: number, h: number, fs: number): BubbleShape {
  const sw = Math.max(2, Math.min(7, fs * 0.075));
  const a0 = w / 2, b0 = h / 2;
  const tl = Math.max(16, fs * 0.85); // tail length
  const td = tail === 'none' ? null : TAIL_DIR[tail];
  const ell = (rx: number, ry: number, t: number): Pt => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  let d = '';
  const dots: [number, number, number][] = [];
  let top = 0, bottom = 0;

  if (kind === 'round' || kind === 'think') {
    const padX = fs * (kind === 'think' ? 0.45 : 0.3), padY = fs * (kind === 'think' ? 0.32 : 0.28);
    // The wider the text, the more it bulges vertically so it does not look too flat
    const [rx, ry] = fitEllipse(a0 + padX, b0 + padY, Math.min(1.75, 1.4 + 0.06 * (a0 + padX) / (b0 + padY)));
    top = bottom = ry - b0;
    if (kind === 'round') {
      if (td) {
        const th = (td.ang * Math.PI) / 180;
        // Match the root width to the text size (convert the length along the ellipse to an angle)
        const speed = Math.hypot(rx * Math.sin(th), ry * Math.cos(th));
        const dl = Math.min(0.5, (fs * 0.36) / speed);
        const b1 = ell(rx, ry, th + dl), b2 = ell(rx, ry, th - dl);
        const base = ell(rx, ry, th), v = unit(td.v);
        const tip: Pt = [base[0] + v[0] * tl, base[1] + v[1] * tl];
        d = `M${P(b1)} A${f(rx)} ${f(ry)} 0 1 1 ${P(b2)}` + tailSeg(b2, tip, b1) + 'Z';
        if (v[1] > 0) bottom += tl * v[1]; else top += tl * -v[1];
      } else {
        d = `M${f(cx - rx)},${f(cy)} A${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)},${f(cy)} A${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)},${f(cy)}Z`;
      }
    } else {
      // Cloud: join outward-bulging arcs along the ellipse. Vary the bulge size slightly so it looks hand-drawn
      const per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
      const n = Math.max(9, Math.min(30, Math.round(per / (fs * 0.95))));
      const pattern = [1, 0.82, 1.12, 0.9, 1.05, 0.86];
      const ts = evenAngles(rx, ry, n, -Math.PI / 2 + 0.2, i => pattern[i % pattern.length]);
      const pts = ts.map(t => ell(rx, ry, t));
      d = `M${P(pts[0])}`;
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const r = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.6;
        d += ` A${f(r)} ${f(r)} 0 0 1 ${P(q)}`;
      });
      d += 'Z';
      const bump = fs * 0.25;
      top += bump; bottom += bump;
      if (td) {
        // Instead of a tail, three circles that get smaller
        const th = (td.ang * Math.PI) / 180;
        const edge = ell(rx, ry, th), v = unit(td.v);
        const sizes = [0.2, 0.14, 0.09].map(k => Math.max(2.5, fs * k));
        let dist = bump + fs * 0.12;
        sizes.forEach(r => {
          dist += r;
          dots.push([edge[0] + v[0] * dist, edge[1] + v[1] * dist, r]);
          dist += r + fs * 0.1;
        });
        if (v[1] > 0) bottom = Math.max(bottom, ry - b0 + dist * v[1]); else top = Math.max(top, ry - b0 + dist * -v[1]);
      }
    }
  } else if (kind === 'rect') {
    const a = a0 + fs * 0.45, b = b0 + fs * 0.3;
    const L = cx - a, R = cx + a, T = cy - b, B = cy + b;
    const r = Math.min(fs * 0.45, b * 0.9, a * 0.5);
    top = bottom = b - b0;
    const bw = Math.min(fs * 0.28, a - r - 1, b - r - 1);
    let tip: Pt | null = null, side = '', bx = cx, by = cy;
    if (td) {
      const v = unit(td.v);
      side = tail === 'l' ? 'L' : tail === 'r' ? 'R' : tail.startsWith('t') ? 'T' : 'B';
      const room = Math.max(0, a - r - bw);
      if (side === 'B' || side === 'T') {
        bx = cx + (tail.endsWith('l') ? -1 : tail.endsWith('r') ? 1 : 0) * Math.min(a * 0.5, room);
        by = side === 'B' ? B : T;
      } else {
        bx = side === 'L' ? L : R;
        by = cy + Math.min(b * 0.25, Math.max(0, b - r - bw));
      }
      tip = [bx + v[0] * tl, by + v[1] * tl];
      if (v[1] > 0) bottom += tl * v[1]; else top += tl * -v[1];
    }
    const arc = (x: number, y: number) => ` A${f(r)} ${f(r)} 0 0 1 ${f(x)},${f(y)}`;
    d = `M${f(L + r)},${f(T)}`;
    if (tip && side === 'T') d += tailSeg([bx - bw, T], tip, [bx + bw, T]);
    d += ` L${f(R - r)},${f(T)}` + arc(R, T + r);
    if (tip && side === 'R') d += tailSeg([R, by - bw], tip, [R, by + bw]);
    d += ` L${f(R)},${f(B - r)}` + arc(R - r, B);
    if (tip && side === 'B') d += tailSeg([bx + bw, B], tip, [bx - bw, B]);
    d += ` L${f(L + r)},${f(B)}` + arc(L, B - r);
    if (tip && side === 'L') d += tailSeg([L, by + bw], tip, [L, by - bw]);
    d += ` L${f(L)},${f(T + r)}` + arc(L + r, T) + 'Z';
  } else {
    // Jagged: alternate valleys on the ellipse and peaks going outward. Vary peak heights slightly in a fixed sequence
    const [rx, ry] = fitEllipse(a0 + fs * 0.3, b0 + fs * 0.25, 1.4);
    const per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const n = Math.max(10, Math.min(34, Math.round(per / (fs * 0.62))));
    const ts = evenAngles(rx, ry, n * 2, -Math.PI / 2, () => 1);
    const heights = [0.5, 0.34, 0.6, 0.4, 0.55, 0.3, 0.46];
    const th = td ? (td.ang * Math.PI) / 180 : NaN;
    // Extend the peak closest to the tail direction
    let tailIdx = -1;
    if (td) {
      let best = Infinity;
      ts.forEach((t, i) => {
        if (i % 2 === 0) return;
        const diff = Math.abs(Math.atan2(Math.sin(t - th), Math.cos(t - th)));
        if (diff < best) { best = diff; tailIdx = i; }
      });
    }
    let maxTop = 0, maxBottom = 0;
    const pts = ts.map((t, i): Pt => {
      const p = ell(rx, ry, t);
      if (i % 2 === 0) return p;
      // Peaks point outward (along the ellipse normal)
      const nrm = unit([Math.cos(t) / rx, Math.sin(t) / ry]);
      if (i === tailIdx && td) {
        const v = unit(td.v);
        return [p[0] + v[0] * tl * 1.25, p[1] + v[1] * tl * 1.25];
      }
      const k = fs * heights[((i - 1) / 2) % heights.length];
      return [p[0] + nrm[0] * k, p[1] + nrm[1] * k];
    });
    pts.forEach(p => { maxTop = Math.max(maxTop, cy - b0 - p[1]); maxBottom = Math.max(maxBottom, p[1] - cy - b0); });
    top = maxTop; bottom = maxBottom;
    d = `M${pts.map(P).join(' L')}Z`;
  }
  return { d, dots, sw, top: top + sw / 2, bottom: bottom + sw / 2 };
}
