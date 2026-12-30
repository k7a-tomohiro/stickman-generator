import type { Helpers } from '../svg';
import { DARK, E, GOLD, GOLD_D, GOLD_DD, RR, SILVER, SILVER_D, WHITE_D, WHITE_DD, f2, heart, sparkle, star, type Accessory } from './shapes';

/* ---------- Helpers used by body items ---------- */
type P = [number, number];
/** Dotted line (stitches, etc.) */
const dash = (e: Element, a: number, b: number) => { e.setAttribute('stroke-dasharray', `${a} ${b}`); return e; };
/** Symmetric part: call the right-side drawing function for each of the left and right groups (the left is mirrored) */
const both = (h: Helpers, f: (g: SVGGElement, sx: number) => void) =>
  [-1, 1].forEach(sx => f(h.group(sx < 0 ? 'scale(-1,1)' : ''), sx));
/** Point on a cubic Bezier curve */
const cub = (a: P, b: P, c: P, d: P, t: number): P => {
  const s = 1 - t;
  return [0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]) as P;
};
/** Band along a line whose width changes from w0 to w1 (tails, etc.) */
const taper = (pts: P[], w0: number, w1: number) => {
  const L: string[] = [], R: string[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const w = (w0 + ((w1 - w0) * i) / (pts.length - 1)) / 2;
    L.push(`${f2(p[0] - (dy / len) * w)},${f2(p[1] + (dx / len) * w)}`);
    R.unshift(`${f2(p[0] + (dy / len) * w)},${f2(p[1] - (dx / len) * w)}`);
  });
  return `M${L.join(' L')} L${R.join(' L')}Z`;
};
/** Connect a series of points with waves bulging to the right of the travel direction (continues a path; frill and feather edges) */
const scallop = (pts: P[], bulge: number) => {
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    d += ` Q${f2((ax + bx) / 2 + (dy / L) * bulge)},${f2((ay + by) / 2 - (dx / L) * bulge)} ${f2(bx)},${f2(by)}`;
  }
  return d;
};
/** n equally spaced points from a to b */
const steps = (a: P, b: P, n: number): P[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);

/** Gold bell (center 0,0, radius about .42) */
function bell(h: Helpers, g?: Element) {
  h.blob(E(0, -.5, .13, .11), { fill: 'n', w: 1.1 }, g);
  h.blob(E(0, 0, .44), { fill: GOLD, rim: [0.07, 0.1], shadeColor: GOLD_D, hi: 'M-.3,-.12 Q-.28,-.34 -.06,-.38 Q-.2,-.26 -.22,-.1Z', hiOpacity: 0.9 }, g);
  h.path('M-.42,-.06 Q0,.1 .42,-.06', { stroke: GOLD_DD, w: 0.7 }, g);
  h.path('M-.4,.04 Q0,.2 .4,.04', { stroke: '#fff3b8', w: 0.45, opacity: 0.8 }, g);
  h.circ(0, .2, .08, { fill: DARK, w: 0.5 }, g);
  h.path('M0,.26 L0,.42', { stroke: DARK, w: 0.7 }, g);
}

// Body
export const BODY_ITEMS: Record<string, Accessory> = {
  bowtie: { label: 'Bow tie', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Pinched pleats in the middle; the outer edge is slightly dented to give a bow-tie shape
    both(h, g => {
      const wing = 'M.24,.52 C.62,.26 1.06,.02 1.4,.08 Q1.54,.12 1.52,.32 Q1.38,.68 1.52,1.06 Q1.54,1.28 1.4,1.3 C1.06,1.36 .62,1.12 .24,.88Z';
      h.blob(wing, {
        rim: [0.06, 0.1],
        shade: 'M.24,.76 C.7,.92 1.1,1.08 1.7,1.0 L1.7,1.6 L.2,1.6Z',
        hi: 'M1.34,.2 Q1.0,.14 .66,.34 Q1.0,.28 1.28,.34Z', hiOpacity: 0.6,
      }, g);
      const c = h.clip(wing, g);
      [[.78, .42], [1.14, .66], [.72, 1.0], [1.24, 1.08]].forEach(([x, y]) => h.circ(x, y, .075, { fill: 'l', stroke: 'n', opacity: 0.85 }, c));
      h.path('M.3,.6 Q.7,.48 1.04,.3 M.3,.7 Q.82,.68 1.26,.68 M.3,.8 Q.72,.94 1.06,1.1', { stroke: 'd', w: 0.5 }, g);
    });
    h.blob(RR(-.3, .44, .6, .54, .18), { fill: 'd', rim: [0.04, 0.07], shadeColor: 'dd', hi: 'M-.2,.52 L-.1,.52 L-.1,.9 L-.2,.9Z', hiOpacity: 0.3 });
    h.path('M-.1,.5 Q-.04,.72 -.1,.94 M.1,.5 Q.16,.72 .1,.94', { stroke: 'dd', w: 0.45 });
  } }] },
  necktie: { label: 'Necktie', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Shirt collar (white)
    both(h, g => h.blob('M.06,.04 L.96,-.08 Q.86,.36 .6,.74 L.1,.46Z', { fill: '#fff', rim: [0.04, 0.07], shadeColor: WHITE_D, w: 0.85 }, g));
    const blade = 'M-.22,.84 L.22,.84 L.6,2.72 Q.63,2.84 .54,2.92 L.07,3.33 Q0,3.38 -.07,3.33 L-.54,2.92 Q-.63,2.84 -.6,2.72Z';
    h.path(blade, { fill: 'c', stroke: 'n' });
    const g = h.clip(blade);
    // Diagonal stripes (thick dark lines and thin pale lines)
    [1.1, 1.75, 2.4, 3.05].forEach(y => {
      h.path(`M-1,${f2(y + 0.22)} L1,${f2(y - 0.3)} L1,${f2(y - 0.1)} L-1,${f2(y + 0.42)}Z`, { fill: 'd', stroke: 'n' }, g);
      h.path(`M-1,${f2(y + 0.56)} L1,${f2(y + 0.04)}`, { stroke: 'l', w: 0.45 }, g);
    });
    h.path('M.04,.8 L.68,2.8 L.06,3.42Z', { fill: '#000', opacity: 0.13, stroke: 'n' }, g);
    h.path('M-.36,1.2 L-.48,2.6', { stroke: '#fff', w: 0.6, opacity: 0.35 }, g);
    h.path(blade, {});
    dash(h.path('M-.44,2.86 L0,3.22 L.44,2.86', { stroke: 'dd', w: 0.35, opacity: 0.8 }), .08, .1);
    // Tie pin
    h.blob(RR(-.52, 1.92, 1.04, .15, .06), { fill: SILVER, rim: [0, 0.05], shadeColor: SILVER_D, hi: RR(-.44, 1.94, .7, .04, .02), hiOpacity: 0.9, w: 0.7 });
    // Knot: wide at the top, narrowing downward. One fold
    const knot = 'M-.42,.2 L.42,.2 Q.38,.52 .24,.88 L-.24,.88 Q-.38,.52 -.42,.2Z';
    h.blob(knot, { rim: [0.06, 0.08], shade: 'M.08,.2 Q.18,.56 .1,.9 L.6,.9 L.6,.2Z', hi: 'M-.32,.28 L-.16,.28 L-.14,.78 L-.22,.78Z', hiOpacity: 0.35 });
    h.path('M-.06,.26 Q.02,.56 -.06,.84', { stroke: 'dd', w: 0.45 });
  } }] },
  scarf: { label: 'Scarf', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Part wrapped around the neck
    const wrap = 'M-1.38,-.3 Q0,.1 1.38,-.3 Q1.62,.16 1.4,.68 Q0,1.04 -1.4,.68 Q-1.62,.16 -1.38,-.3Z';
    h.blob(wrap, { rim: [0, 0.12], shade: 'M-1.7,.5 Q0,.86 1.7,.5 L1.7,1.2 L-1.7,1.2Z' });
    const g = h.clip(wrap);
    h.path('M-1.7,.08 Q0,.48 1.7,.08 L1.7,.24 Q0,.64 -1.7,.24Z', { fill: 'l', stroke: 'n' }, g);
    // Knit texture (vertical ridges)
    for (let x = -1.3; x <= 1.31; x += 0.22) h.path(`M${f2(x)},-.3 Q${f2(x * 1.05)},.34 ${f2(x)},1.1`, { stroke: 'd', w: 0.4, opacity: 0.8 }, g);
    h.path('M-1.2,-.12 Q0,.24 1.2,-.12', { stroke: '#fff', w: 0.7, opacity: 0.35 }, g);
    h.path(wrap, {});
    // Hanging ends: fall from the knot to the outside of the arms
    const end = 'M.74,.44 Q1.2,.34 1.52,.5 Q1.88,1.5 2.4,2.64 Q1.92,2.9 1.42,2.84 Q1.24,1.7 .74,.8Z';
    h.blob(end, { rim: [0.08, 0.06], shade: 'M.74,.8 Q1.24,1.7 1.42,2.84 L1.78,2.9 Q1.5,1.6 1.0,.62Z' });
    const eg = h.clip(end);
    h.path('M.6,2.0 Q1.6,1.92 2.6,1.7 L2.6,1.9 Q1.6,2.12 .6,2.2Z M.6,2.36 Q1.6,2.28 2.6,2.06 L2.6,2.2 Q1.6,2.42 .6,2.5Z', { fill: 'l', stroke: 'n' }, eg);
    [0.2, 0.4, 0.6, 0.8].forEach(t => {
      const [x0, y0] = cub([1.0, .5], [1.4, 1.2], [1.6, 2.0], [1.62, 2.86], t);
      const [x1, y1] = cub([1.3, .45], [1.7, 1.2], [2.0, 2.0], [2.2, 2.72], t);
      h.path(`M${f2(x0)},${f2(y0)} L${f2(x1)},${f2(y1)}`, { stroke: 'd', w: 0.35, opacity: 0.7 }, eg);
    });
    h.path(end, {});
    // Tassels
    for (let i = 0; i <= 5; i++) {
      const t = i / 5, s = 1 - t;
      const x = s * s * 1.42 + 2 * s * t * 1.92 + t * t * 2.4, y = s * s * 2.84 + 2 * s * t * 2.9 + t * t * 2.64;
      h.path(`M${f2(x)},${f2(y)} l${f2(0.06 + t * 0.08)},.34`, { stroke: 'k', w: 1.5 });
      h.path(`M${f2(x)},${f2(y)} l${f2(0.06 + t * 0.08)},.34`, { stroke: 'd', w: 0.6 });
    }
    // Knot
    h.blob('M.6,.3 Q.92,.08 1.24,.3 Q1.36,.6 1.18,.84 Q.9,.98 .64,.82 Q.48,.56 .6,.3Z', { rim: [0.05, 0.08], hi: E(.84, .36, .14, .07), hiOpacity: 0.45 });
    h.path('M.78,.32 Q.84,.6 .76,.86 M1.0,.3 Q1.08,.58 1.02,.88', { stroke: 'd', w: 0.4 });
  } }] },
  cape: { label: 'Cape', cat: 'body', parts: [{ layer: 'behind', draw: h => {
    // Standing collar (peeks out left and right from behind the head)
    const collar = 'M-1.36,-.2 Q-1.96,-.86 -1.62,-1.56 Q-.86,-.72 0,-.62 Q.86,-.72 1.62,-1.56 Q1.96,-.86 1.36,-.2 Q0,.14 -1.36,-.2Z';
    h.blob(collar, { fill: 'dd', shade: 'M-1.7,-1.6 Q-1.3,-.8 -.6,-.5 L-1.6,-.1Z M1.7,-1.6 Q1.3,-.8 .6,-.5 L1.6,-.1Z', shadeColor: 'd' });
    // Wavy hem
    const hem = 'Q-2.6,5.92 -1.9,5.66 Q-1.28,6.02 -.64,5.74 Q0,6.06 .64,5.74 Q1.28,6.02 1.9,5.66 Q2.6,5.92 3.24,5.5';
    const body = `M-1.12,-.24 Q-2.3,1.6 -3.24,5.5 ${hem} Q2.3,1.6 1.12,-.24 Q0,.1 -1.12,-.24Z`;
    h.blob(body, {
      shade: 'M1.4,.3 Q2.4,2.4 2.9,6.2 L3.6,6.2 L3.6,0Z',
      hi: 'M-1.5,.9 Q-2.1,2.6 -2.5,4.8 L-2.3,4.8 Q-1.9,2.6 -1.35,.9Z', hiOpacity: 0.3,
    });
    const g = h.clip(body);
    // Around the body, the inside of the cape (lining) is visible
    h.path('M-.86,0 Q-1.5,2.6 -1.96,6.2 L1.96,6.2 Q1.5,2.6 .86,0Z', { fill: 'dd', stroke: 'n' }, g);
    h.path('M-.86,0 Q-1.5,2.6 -1.96,6.2 M.86,0 Q1.5,2.6 1.96,6.2', { stroke: 'k', w: 0.7 }, g);
    // Folds heading toward the dips in the hem
    [-2.6, -1.28, 1.28, 2.6].forEach(x => {
      const t = x * 0.32;
      h.path(`M${f2(t)},1.4 Q${f2(x * 0.92 - 0.12)},4.2 ${f2(x - 0.16)},6.2 L${f2(x + 0.2)},6.2 Q${f2(x * 0.92 + 0.06)},4.2 ${f2(t)},1.4Z`, { fill: 'd', stroke: 'n', opacity: 0.85 }, g);
    });
    h.path(body, {});
    // Clasp: gold buttons joined by a chain
    dash(h.path('M-.9,-.04 Q0,.34 .9,-.04', { stroke: GOLD_DD, w: 0.9 }), .1, .1);
    [-1, 1].forEach(sx => {
      h.blob(E(sx * 0.9, -.06, .22), { fill: GOLD, rim: [0.03, 0.05], shadeColor: GOLD_D, hi: E(sx * 0.9 - 0.07, -.13, .07), hiOpacity: 0.85, w: 0.9 });
      h.circ(sx * 0.9, -.06, .1, { stroke: GOLD_DD, w: 0.4 });
    });
  } }] },
  tail: { label: 'Tail', cat: 'body', parts: [{ layer: 'hip', draw: h => {
    // S-curve thick at the base and tapering toward the tip. The tip is a heart-shaped point
    const A: P = [0, .1], B: P = [.5, 2.6], C: P = [3.3, 2.4], D: P = [3.18, -.1];
    const pts = Array.from({ length: 25 }, (_, i) => cub(A, B, C, D, i / 24));
    const body = taper(pts, .42, .16);
    h.blob(body, { rim: [0.04, 0.07], hi: taper(pts.slice(3, 18).map(([x, y]) => [x - 0.06, y - 0.06] as P), .1, .04), hiOpacity: 0.45 });
    const g = h.group('translate(3.16,-.5) rotate(-3)');
    const tip = 'M0,-.64 C.2,-.38 .54,-.2 .5,.14 Q.44,.34 .22,.28 Q.06,.24 0,.08 Q-.06,.24 -.22,.28 Q-.44,.34 -.5,.14 C-.54,-.2 -.2,-.38 0,-.64Z';
    h.blob(tip, { rim: [0.07, 0.09], shade: 'M0,-.7 L.7,.4 L0,.4Z', hi: 'M-.36,.06 C-.36,-.16 -.18,-.32 -.06,-.44 C-.12,-.28 -.22,-.12 -.24,.06Z', hiOpacity: 0.6 }, g);
    h.path('M0,-.5 L0,.02', { stroke: 'dd', w: 0.45 }, g);
  } }] },
  wings: { label: 'Wings', cat: 'body', parts: [{ layer: 'behind', draw: h => both(h, g0 => {
    // Tilt the wing tips slightly upward
    const g = h.group('translate(0,.2) rotate(-6 .3 .5)', g0);
    // Long feathers: wave the edge with the roundness of each feather, and separate them with lines
    const outer: P[] = [[4.86, -1.0], [4.84, -.3], [4.5, .38], [3.96, .98], [3.3, 1.48], [2.6, 1.84], [1.84, 2.02], [1.1, 1.9]];
    const quill = `M.36,.6 C1.1,-.7 2.9,-1.7 4.4,-1.5 Q4.8,-1.4 4.86,-1.0${scallop(outer, .3)} Q.5,1.7 .36,.6Z`;
    h.blob(quill, { fill: '#fff', rim: [0.12, 0.12], shadeColor: WHITE_D, shade: 'M.3,1.2 Q2.6,1.4 4.9,-.2 L5.4,2.4 L.3,2.4Z' }, g);
    const qg = h.clip(quill, g);
    outer.slice(1, -1).forEach(([x, y]) => h.path(`M${f2(x)},${f2(y)} Q${f2(x * 0.7)},${f2(y * 0.6 - 0.2)} ${f2(x * 0.45 + 0.2)},${f2(y * 0.3 - 0.1)}`, { stroke: WHITE_DD, w: 0.55 }, qg));
    h.path(quill, {}, g);
    // Short feathers at the base (two rows)
    const edge: P[] = [[4.3, -.66], [3.66, -.2], [2.98, .2], [2.28, .54], [1.56, .84], [.8, 1.1]];
    const covert = `M.3,.5 C.9,-.9 2.8,-1.94 4.1,-1.4 C4.5,-1.2 4.5,-.86 4.3,-.66${scallop(edge, .22)} Q.36,1.1 .3,.5Z`;
    h.blob(covert, { fill: '#fff', rim: [0.1, 0.12], shadeColor: WHITE_D, hi: 'M1.0,-.1 C1.6,-1.0 2.8,-1.6 3.8,-1.36 C2.8,-1.4 1.7,-.8 1.16,0Z', hiOpacity: 0.9 }, g);
    const cg = h.clip(covert, g);
    const edge2: P[] = [[3.8, -1.3], [3.2, -.9], [2.6, -.52], [1.96, -.18], [1.3, .14], [.7, .44]];
    h.path(`M${edge2[0].join(',')}${scallop(edge2, .18)}`, { stroke: WHITE_DD, w: 0.5 }, cg);
  }) }] },
  necklace: { label: 'Necklace', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Alternate color-changeable beads and small gold beads on a gold chain
    const P2 = (t: number): P => [(1 - t) * (1 - t) * -1.62 + t * t * 1.62, (1 - t) * (1 - t) * -0.36 + 2 * (1 - t) * t * 3.6 + t * t * -0.36];
    h.path('M-1.62,-.36 Q0,3.6 1.62,-.36', { stroke: GOLD_DD, w: 1.25 });
    h.path('M-1.62,-.36 Q0,3.6 1.62,-.36', { stroke: GOLD, w: 0.6 });
    for (let i = 1; i < 20; i++) {
      if (i >= 9 && i <= 11) continue;
      const [x, y] = P2(i / 20);
      if (i % 2) h.blob(E(x, y, .22), { rim: [0.04, 0.05], shadeColor: 'dd', hi: E(x - 0.07, y - 0.08, .07), hiOpacity: 0.9, w: 0.8 });
      else h.blob(E(x, y, .1), { fill: GOLD, shadeColor: GOLD_D, rim: [0.02, 0.03], w: 0.6 });
    }
    // Pendant: a gem heart inside a gold rim
    h.path(E(0, 1.66, .12, .1), { stroke: GOLD_DD, w: 1.6 });
    h.path(E(0, 1.66, .12, .1), { stroke: GOLD, w: 0.6 });
    h.blob(heart(0, 2.22, 1.0), { fill: GOLD, rim: [0.06, 0.09], shadeColor: GOLD_D });
    h.blob(heart(0, 2.2, .66), { rim: [0.05, 0.07], shadeColor: 'dd', shade: 'M0,1.76 L.8,1.76 L.8,2.66 L0,2.66Z', hi: 'M-.34,1.98 Q-.3,1.78 -.12,1.82 Q-.26,1.88 -.26,2.06Z', hiOpacity: 0.85, w: 0.7 });
    h.path(sparkle(.2, 1.98, .1), { fill: '#fff', stroke: 'n' });
  } }] },
  medal: { label: 'Gold medal', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Ribbon: crosses behind the neck and gathers at the fitting (white line in the middle)
    both(h, (g, sx) => {
      const rib = 'M.42,-.16 L.78,-.12 L.22,1.86 L-.06,1.78Z';
      h.blob(rib, { fill: sx < 0 ? 'c' : 'd', rim: [0, 0.04], w: 0.85 }, g);
      const c = h.clip(rib, g);
      h.path('M.6,-.2 L.08,1.86', { stroke: '#fff', w: 0.75, opacity: 0.85 }, c);
    });
    h.blob(RR(-.26, 1.62, .52, .28, .08), { fill: GOLD_D, rim: [0, 0.05], shadeColor: GOLD_DD, hi: RR(-.18, 1.66, .3, .06, .03), hiOpacity: 0.7, w: 0.8 });
    h.path('M0,1.9 L0,1.82', { stroke: GOLD_DD, w: 1.4 });
    // Medal: stepped rim, raised star, laurel wreath
    const cy = 2.46;
    h.blob(E(0, cy, .68), { fill: GOLD, rim: [0.07, 0.1], shadeColor: GOLD_D, hi: `M-.48,${f2(cy - .2)} Q-.34,${f2(cy - .58)} 0,${f2(cy - .62)} Q-.28,${f2(cy - .48)} -.38,${f2(cy - .18)}Z`, hiOpacity: 0.85 });
    h.blob(E(0, cy, .48), { fill: GOLD_D, rim: [-0.04, -0.05], shadeColor: GOLD, w: 0.55 });
    both(h, g => [0, 1, 2].forEach(i => {
      const deg = 125 + i * 26, a = (deg * Math.PI) / 180;
      h.ellipse(f2(Math.sin(a) * .36), f2(cy - Math.cos(a) * .36), .09, .045, { fill: GOLD, stroke: GOLD_DD, w: 0.35, rot: 90 - deg }, g);
    }));
    h.blob(star(0, cy + .02, .26), { fill: GOLD, rim: [0.03, 0.04], shadeColor: GOLD_DD, w: 0.5 });
  } }] },
  backpack: { label: 'Backpack', cat: 'body', parts: [
    { layer: 'behind', draw: h => {
      // Side pockets (peek out left and right from behind the body)
      both(h, g => h.blob('M1.36,1.9 Q1.96,1.86 1.96,2.4 L1.94,3.2 Q1.92,3.44 1.6,3.44 L1.36,3.44Z', { fill: 'd', rim: [0.06, 0.08], shadeColor: 'dd' }, g));
      const bag = 'M-1.5,.5 Q-1.6,-.36 -.8,-.42 L.8,-.42 Q1.6,-.36 1.5,.5 L1.56,3.0 Q1.56,3.56 1.0,3.56 L-1.0,3.56 Q-1.56,3.56 -1.56,3.0Z';
      h.blob(bag, { rim: [0.1, 0.12], shade: 'M-2,3.1 Q0,3.24 2,3.1 L2,4 L-2,4Z', hi: 'M-1.26,.4 Q-1.28,-.1 -.9,-.2 Q-1.1,.04 -1.1,.4 L-1.12,2.8 L-1.26,2.8Z', hiOpacity: 0.35 });
      dash(h.path('M-1.32,.5 Q-1.4,-.18 -.78,-.24 L.78,-.24 Q1.4,-.18 1.32,.5 L1.38,2.96 Q1.38,3.38 .96,3.38 L-.96,3.38 Q-1.38,3.38 -1.38,2.96Z', { stroke: 'dd', w: 0.4, opacity: 0.7 }), .1, .12);
      // Flap (lid)
      h.blob('M-1.5,.5 Q-1.6,-.36 -.8,-.42 L.8,-.42 Q1.6,-.36 1.5,.5 Q1.5,1.36 1.0,1.46 L-1.0,1.46 Q-1.5,1.36 -1.5,.5Z', { fill: 'd', rim: [0.05, 0.08], shadeColor: 'dd' });
      dash(h.path('M-1.32,.5 Q-1.32,1.28 -.92,1.3 L.92,1.3 Q1.32,1.28 1.32,.5', { stroke: 'l', w: 0.4, opacity: 0.8 }), .1, .12);
    } },
    { layer: 'neck', draw: h => both(h, g => {
      // Shoulder strap: thick padded band and a length-adjusting buckle
      const strap = 'M.36,-.26 Q.86,-.28 .9,.1 Q.84,1.3 .78,2.6 L.46,2.6 Q.5,1.3 .52,.14 Q.5,0 .36,-.26Z';
      h.blob(strap, { fill: 'd', rim: [0.05, 0.05], shadeColor: 'dd', hi: 'M.5,-.18 Q.7,-.16 .72,.1 L.66,1.0 L.6,1.0 L.62,.1Z', hiOpacity: 0.35 }, g);
      dash(h.path('M.71,.12 Q.66,1.3 .62,2.5', { stroke: 'l', w: 0.35, opacity: 0.8 }, g), .1, .1);
      h.blob(RR(.4, 1.5, .44, .24, .06), { fill: SILVER, shadeColor: SILVER_D, rim: [0, 0.05], w: 0.75 }, g);
      h.path('M.5,1.62 L.74,1.62', { stroke: SILVER_D, w: 0.45 }, g);
    }) },
  ] },

  /* ---------- Added below ---------- */
  pochette: { label: 'Shoulder bag', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Sash strap: from the left shoulder to the right hip
    const strap = 'M-.62,-.22 Q.5,.9 1.56,2.56';
    h.path(strap, { stroke: 'k', w: 1.9 });
    h.path(strap, { stroke: 'dd', w: 0.95 });
    // From the buckle on the opposite side, the strap goes around to the back
    h.path('M2.74,2.56 Q2.92,2.2 2.86,1.9', { stroke: 'k', w: 1.9 });
    h.path('M2.74,2.56 Q2.92,2.2 2.86,1.9', { stroke: 'dd', w: 0.95 });
    const bag = 'M1.5,2.54 L2.82,2.54 Q3.0,2.54 2.98,2.74 L2.88,3.44 Q2.82,3.72 2.52,3.72 L1.8,3.72 Q1.5,3.72 1.44,3.44 L1.34,2.74 Q1.32,2.54 1.5,2.54Z';
    h.blob(bag, { rim: [0.08, 0.1], hi: 'M1.5,2.86 L1.6,2.86 L1.66,3.5 L1.56,3.5Z', hiOpacity: 0.4 });
    dash(h.path('M1.5,2.72 L1.58,3.42 Q1.62,3.58 1.82,3.58 L2.5,3.58 Q2.7,3.58 2.74,3.42 L2.82,2.72', { stroke: 'd', w: 0.35 }), .08, .1);
    // Flap: round curve
    const flap = 'M1.36,2.5 L2.96,2.5 Q3.0,2.92 2.56,3.14 Q2.16,3.32 1.76,3.14 Q1.32,2.92 1.36,2.5Z';
    h.blob(flap, { fill: 'd', rim: [0.05, 0.07], shadeColor: 'dd', hi: 'M1.5,2.58 L2.8,2.58 L2.78,2.66 L1.5,2.66Z', hiOpacity: 0.3 });
    dash(h.path('M1.5,2.62 Q1.5,2.9 1.86,3.04 Q2.16,3.16 2.46,3.04 Q2.82,2.9 2.82,2.62', { stroke: 'l', w: 0.35, opacity: 0.85 }), .08, .1);
    // Clasp and strap buckle
    h.blob(E(2.16, 3.18, .15), { fill: GOLD, rim: [0.02, 0.04], shadeColor: GOLD_D, hi: E(2.12, 3.13, .05), hiOpacity: 0.9, w: 0.8 });
    [1.5, 2.8].forEach(x => { h.circ(x, 2.48, .1, { stroke: 'k', w: 1.5 }); h.circ(x, 2.48, .1, { stroke: GOLD, w: 0.6 }); });
  } }] },
  bellcollar: { label: 'Bell collar', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    const band = 'M-1.16,-.4 Q0,-.02 1.16,-.4 L1.22,.06 Q0,.5 -1.22,.06Z';
    h.blob(band, { rim: [0, 0.08], hi: 'M-1.1,-.3 Q0,.06 1.1,-.3 L1.1,-.22 Q0,.14 -1.1,-.22Z', hiOpacity: 0.4 });
    dash(h.path('M-1.12,-.26 Q0,.12 1.12,-.26 M-1.16,-.04 Q0,.36 1.16,-.04', { stroke: 'l', w: 0.35, opacity: 0.85 }), .08, .1);
    // Bell is shifted sideways a little so the arms do not hide it
    h.circ(.86, .14, .1, { stroke: 'k', w: 1.6 });
    h.circ(.86, .14, .1, { stroke: GOLD_D, w: 0.7 });
    bell(h, h.group('translate(.9,.76)'));
  } }] },
  batwings: { label: 'Bat wings', cat: 'body', parts: [{ layer: 'behind', draw: h => both(h, g => {
    const W: P = [2.0, -1.66];
    const tips: P[] = [[4.6, -1.4], [4.3, .44], [3.1, 1.44], [1.7, 1.72]];
    const wing = 'M.3,.24 Q1.0,-1.0 2.0,-1.66 Q3.3,-2.0 4.6,-1.4 Q3.86,-.56 4.3,.44 Q3.44,.24 3.1,1.44 Q2.4,.9 1.7,1.72 Q1.16,1.0 .36,1.24Z';
    h.blob(wing, { rim: [0.1, 0.12], hi: 'M.7,.1 Q1.2,-.9 2.0,-1.4 Q1.3,-.8 .9,.2Z', hiOpacity: 0.3 }, g);
    const c = h.clip(wing, g);
    // Make every other membrane darker
    [[0, 1], [2, 3]].forEach(([a, b]) => h.path(`M${W.join(',')} L${tips[a].join(',')} L${tips[b].join(',')}Z`, { fill: 'd', stroke: 'n', opacity: 0.7 }, c));
    h.path('M.3,.3 L2.0,-1.66 L1.7,1.72Z', { fill: 'd', stroke: 'n', opacity: 0.35 }, c);
    // Finger bones
    tips.forEach(([x, y]) => h.path(`M${W.join(',')} Q${f2((W[0] + x) / 2 + 0.1)},${f2((W[1] + y) / 2 - 0.12)} ${x},${y}`, { stroke: 'dd', w: 0.75 }, c));
    h.path(wing, {}, g);
    // Wrist claws
    h.blob('M1.9,-1.62 Q1.86,-2.02 2.12,-2.2 Q2.08,-1.92 2.2,-1.7Z', { fill: 'dd', w: 0.8 }, g);
  }) }] },
  butterfly: { label: 'Butterfly wings', cat: 'body', parts: [{ layer: 'behind', draw: h => both(h, g => {
    const wingPart = (d: string, spots: [number, number, number][], eye?: [number, number, number]) => {
      h.blob(d, { rim: [0.08, 0.1], shade: E(.2, .5, 1.5, 1.1), hi: 'M.6,0 Q1.6,-1.2 2.8,-1.7 Q1.6,-.9 .8,.2Z', hiOpacity: 0.3 }, g);
      const c = h.clip(d, g);
      // Edging (white dots on a dark band)
      h.path(d, { stroke: 'dd', w: 3.6 }, c);
      spots.forEach(([x, y, r]) => h.circ(x, y, r, { fill: '#fff', stroke: 'n' }, c));
      if (eye) {
        h.circ(eye[0], eye[1], eye[2], { fill: 'l', stroke: 'dd', w: 0.5 }, c);
        h.circ(eye[0], eye[1], eye[2] * 0.5, { fill: 'dd', stroke: 'n' }, c);
      }
      h.path(d, {}, g);
    };
    // Back wing (lower) -> front wing (upper)
    const lower = 'M.24,.5 C1.2,.46 2.66,.76 2.84,1.8 C2.94,2.64 2.02,3.04 1.42,2.62 C.82,2.2 .4,1.4 .24,.6Z';
    wingPart(lower, [[2.6, 1.6, .08], [2.5, 2.3, .07], [1.9, 2.66, .07]], [1.7, 1.6, .3]);
    h.path('M.3,.6 Q1.4,1.0 2.2,1.4 M.3,.6 Q1.0,1.4 1.5,2.2', { stroke: 'dd', w: 0.45, opacity: 0.6 }, g);
    const upper = 'M.2,.36 C.8,-1.36 2.6,-2.64 3.66,-2.04 C4.36,-1.52 3.86,-.3 3.02,.2 C2.2,.62 1.0,.62 .2,.5Z';
    wingPart(upper, [[3.56, -1.7, .1], [3.86, -1.2, .08], [3.6, -.56, .08], [2.9, -2.12, .08]], [2.4, -.7, .4]);
    h.path('M.3,.4 Q1.6,-.7 3.0,-1.6 M.3,.44 Q1.6,.0 3.2,-.2', { stroke: 'dd', w: 0.45, opacity: 0.6 }, g);
  }) }] },
  apron: { label: 'Apron', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Neck strap
    both(h, g => {
      h.path('M.5,.9 Q.66,.2 .34,-.4', { stroke: 'k', w: 1.6 }, g);
      h.path('M.5,.9 Q.66,.2 .34,-.4', { stroke: 'd', w: 0.75 }, g);
    });
    // Waist strap extends past the arms, with the ends of the bow hanging down
    both(h, g => {
      h.path('M.9,2.0 L1.5,2.02', { stroke: 'k', w: 1.6 }, g);
      h.path('M.9,2.0 L1.5,2.02', { stroke: 'd', w: 0.75 }, g);
      h.blob('M1.46,2.0 Q1.62,2.4 1.56,2.9 L1.74,2.92 Q1.76,2.4 1.54,1.98Z', { fill: 'd', shadeColor: 'dd', rim: [0.03, 0.04], w: 0.8 }, g);
      h.blob('M1.5,2.02 Q1.86,2.3 1.98,2.74 L2.14,2.66 Q1.96,2.2 1.56,1.96Z', { fill: 'd', shadeColor: 'dd', rim: [0.03, 0.04], w: 0.8 }, g);
      h.blob(E(1.5, 2.02, .13, .11), { fill: 'd', shadeColor: 'dd', w: 0.8 }, g);
    });
    // Frill (white)
    const pts = steps([1.22, 3.92], [-1.22, 3.92], 7);
    const frill = `M-1.3,3.66 L1.3,3.66 L1.22,3.92${scallop(pts, .14)}Z`;
    h.blob(frill, { fill: '#fff', rim: [0, 0.06], shadeColor: WHITE_D });
    // Bib and skirt
    const apron = 'M-.6,.82 L.6,.82 L.68,1.96 Q1.0,2.0 1.06,2.2 L1.32,3.7 L-1.32,3.7 L-1.06,2.2 Q-1.0,2.0 -.68,1.96Z';
    h.blob(apron, { rim: [0.08, 0.1], shade: 'M.3,2.0 Q.8,2.9 .9,3.8 L1.5,3.8 L1.1,2.0Z', hi: 'M-.5,.92 L-.4,.92 L-.44,1.86 L-.54,1.86Z', hiOpacity: 0.4 });
    const g = h.clip(apron);
    // Pocket and stitches
    h.blob(RR(-.5, 2.5, 1.0, .66, .12), { fill: 'd', shadeColor: 'dd', shade: 'M-.6,2.5 L.6,2.5 L.6,2.62 L-.6,2.62Z', w: 0.75 }, g);
    h.path('M0,2.5 L0,3.16', { stroke: 'dd', w: 0.45 }, g);
    dash(h.path('M-.48,.94 L.48,.94 M-1.2,3.56 L1.2,3.56 M-.92,2.16 L.92,2.16', { stroke: 'l', w: 0.35, opacity: 0.85 }, g), .08, .1);
    h.path('M-.66,1.98 Q0,2.08 .66,1.98', { stroke: 'd', w: 0.55 }, g);
    h.path(apron, {});
  } }] },
  sash: { label: 'Sash', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Sash worn diagonally from the left shoulder to the right hip
    const band = 'M-.66,-.56 Q.3,1.2 1.86,2.66 L1.34,3.3 Q-.24,2.0 -1.22,.24 Q-1.14,-.32 -.66,-.56Z';
    h.blob(band, { rim: [0.06, 0.1], hi: 'M-.84,-.3 Q.1,1.4 1.5,2.7 L1.44,2.78 Q.0,1.5 -.96,-.2Z', hiOpacity: 0.3 });
    const g = h.clip(band);
    // Gold line along the edge
    h.path('M-.54,-.42 Q.4,1.26 1.8,2.56 M-1.08,.2 Q-.18,1.86 1.3,3.16', { stroke: GOLD_D, w: 0.9 }, g);
    h.path('M-.54,-.42 Q.4,1.26 1.8,2.56 M-1.08,.2 Q-.18,1.86 1.3,3.16', { stroke: GOLD, w: 0.4 }, g);
    h.path(band, {});
    // Knot and hanging ends (with tassels)
    both(h, (gg, sx) => {
      if (sx < 0) return;
      const tails = [['M1.5,3.0 L1.32,3.9 L1.6,3.82 L1.76,3.96 L1.84,3.04Z', 'c'], ['M1.7,2.98 L2.06,3.84 L2.26,3.66 L2.48,3.72 L2.0,2.88Z', 'd']] as const;
      tails.forEach(([d, f]) => h.blob(d, { fill: f, rim: [0.04, 0.06], shadeColor: 'dd', w: 0.85 }, gg));
      h.blob(E(1.7, 2.92, .32, .28), { rim: [0.05, 0.08], hi: E(1.6, 2.82, .12, .07), hiOpacity: 0.5 }, gg);
      h.path('M1.58,2.7 Q1.7,2.92 1.6,3.14 M1.8,2.68 Q1.9,2.92 1.82,3.16', { stroke: 'd', w: 0.45 }, gg);
    });
  } }] },
  foxtail: { label: 'Fluffy tail', cat: 'body', parts: [{ layer: 'hip', draw: h => {
    // Puffy tuft of fur. White tip, with a few fur-direction lines
    const tail = 'M-.16,.24 C.3,1.7 2.3,2.06 3.06,.84 Q3.24,.5 3.12,.3 Q3.5,-.3 3.3,-1.0 Q3.36,-1.4 3.0,-1.9 Q2.9,-2.4 2.46,-2.66 Q2.66,-2.1 2.4,-1.56 Q2.5,-.9 2.06,-.42 Q1.8,.1 1.3,.32 Q.7,.56 .2,0Z';
    h.blob(tail, { rim: [0.1, 0.12], shade: 'M-.4,.3 C.4,1.9 2.4,2.3 3.3,.9 L3.4,2.4 L-.4,2.4Z', hi: 'M2.7,-1.2 Q2.9,-.4 2.6,.2 Q2.7,-.5 2.5,-1.2Z', hiOpacity: 0.45 });
    const g = h.clip(tail);
    h.path('M2.0,-1.6 Q2.6,-1.3 3.6,-1.5 L3.6,-3 L2,-3Z', { fill: '#fff', stroke: 'n' }, g);
    h.path('M2.0,-1.6 Q2.6,-1.3 3.6,-1.5', { stroke: WHITE_DD, w: 0.5 }, g);
    h.path('M.6,.7 Q1.2,1.1 1.8,1.0 M1.6,.5 Q2.2,.5 2.6,.0 M2.4,.9 Q2.9,.5 3.0,-.2 M2.7,-.9 Q3.1,-1.2 3.04,-1.7', { stroke: 'd', w: 0.5 }, g);
    h.path(tail, {});
  } }] },

  /* ---------- Accessories for work, babies, and after-bath ---------- */
  stethoscope: { label: 'Stethoscope', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Tube (theme color) around the neck. The left end is the part pressed to the chest, the right end is the earpiece (both hang low enough to be visible between the arms)
    const tube2 = 'M1.5,-.36 Q.9,.4 .52,1.5 Q.36,2.0 .36,2.36';
    const tube = 'M-1.5,-.36 Q-.86,.5 -.42,1.7 Q-.2,2.36 -.18,2.76';
    [tube2, tube].forEach(d => { h.path(d, { stroke: 'k', w: 2.5 }); h.path(d, { stroke: 'c', w: 1.35 }); });
    h.path('M-1.36,-.26 Q-.9,.36 -.56,1.1 M1.36,-.26 Q.94,.3 .66,.9', { stroke: '#fff', w: 0.4, opacity: 0.45 });
    // Forked fitting and the tips that go in the ears
    h.blob(RR(.28, 2.26, .16, .22, .05), { fill: SILVER, shadeColor: SILVER_D, rim: [0.01, 0.03], w: 0.7 });
    ['M.32,2.46 Q.2,2.68 .16,2.9', 'M.4,2.46 Q.56,2.66 .62,2.86'].forEach(d => {
      h.path(d, { stroke: 'k', w: 1.7 });
      h.path(d, { stroke: SILVER, w: 0.75 });
    });
    [[.15, 2.96], [.63, 2.92]].forEach(([x, y]) => h.blob(E(x, y, .085, .075), { fill: DARK, hi: E(x - .025, y - .03, .03, .02), hiOpacity: 0.6, w: 0.75 }));
    // Part pressed to the chest: connecting stem, silver rim, white diaphragm
    h.blob(RR(-.24, 2.7, .14, .2, .04), { fill: SILVER, shadeColor: SILVER_D, rim: [0.01, 0.03], w: 0.7 });
    const cy = 3.3, cx = -.16;
    h.blob(E(cx, cy, .5, .45), { fill: SILVER, rim: [0.05, 0.07], shadeColor: SILVER_D, hi: `M${f2(cx - .38)},${f2(cy - .04)} Q${f2(cx - .36)},${f2(cy - .3)} ${f2(cx - .1)},${f2(cy - .36)} Q${f2(cx - .3)},${f2(cy - .22)} ${f2(cx - .3)},${f2(cy)}Z`, hiOpacity: 0.95, w: 0.85 });
    h.blob(E(cx + .02, cy + .03, .32, .28), { fill: '#f7f9fb', rim: [-0.02, -0.03], shadeColor: WHITE_DD, hi: E(cx - .06, cy - .06, .1, .06), hiOpacity: 0.9, w: 0.5 });
  } }] },
  idcard: { label: 'ID badge', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Neck strap (theme color) gathers from the neck to a clip, holding a card in a case
    both(h, g => {
      const strap = 'M.5,-.3 L.82,-.26 L.12,1.92 L-.04,1.9Z';
      h.blob(strap, { rim: [0, 0.04], w: 0.85 }, g);
      const c = h.clip(strap, g);
      dash(h.path('M.68,-.3 L.06,1.86', { stroke: 'l', w: 0.4, opacity: 0.9 }, c), .08, .08);
    });
    h.blob(RR(-.12, 1.8, .24, .26, .06), { fill: SILVER, shadeColor: SILVER_D, rim: [0.01, 0.03], w: 0.75 });
    h.circ(0, 2.1, .07, { stroke: 'k', w: 1.5 });
    h.circ(0, 2.1, .07, { stroke: SILVER, w: 0.6 });
    // Transparent case
    const x = -.62, y = 2.16, W = 1.24, H = .9;
    h.blob(RR(x, y, W, H, .08), { fill: '#eef3f7', rim: [0.03, 0.04], shadeColor: WHITE_DD, w: 0.9 });
    h.path(RR(x + .1, y + .02, W - .2, .07, .03), { fill: WHITE_DD, stroke: 'k', w: 0.5 });
    // Card: theme-color band on top, face photo on the left, text lines on the right
    const card = RR(x + .07, y + .12, W - .14, H - .19, .04);
    h.path(card, { fill: '#fff', stroke: 'k', w: 0.55 });
    const c = h.clip(card);
    h.path(`M${x},${f2(y + .12)} H${f2(x + W)} V${f2(y + .26)} H${x}Z`, { fill: 'c', stroke: 'n' }, c);
    h.blob(RR(x + .14, y + .32, .3, .34, .03), { fill: '#d9e2ea', rim: [0, 0.02], shadeColor: WHITE_DD, w: 0.45 }, c);
    h.circ(x + .29, y + .44, .065, { fill: '#9aa5b1', stroke: 'n' }, c);
    h.path(`M${f2(x + .17)},${f2(y + .66)} Q${f2(x + .29)},${f2(y + .5)} ${f2(x + .41)},${f2(y + .66)}Z`, { fill: '#9aa5b1', stroke: 'n' }, c);
    h.path(`M${f2(x + .52)},${f2(y + .38)} H${f2(x + .94)} M${f2(x + .52)},${f2(y + .5)} H${f2(x + .86)} M${f2(x + .52)},${f2(y + .62)} H${f2(x + .76)}`, { stroke: '#9aa5b1', w: 0.6 }, c);
    // Case highlight
    h.path(`M${f2(x + .66)},${f2(y + .14)} L${f2(x + .44)},${f2(y + H - .06)} L${f2(x + .54)},${f2(y + H - .06)} L${f2(x + .76)},${f2(y + .14)}Z`, { fill: '#fff', stroke: 'n', opacity: 0.45 });
  } }] },
  bib: { label: 'Bib', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Round bib. White piping around the edge, with a bear appliqué in the middle
    const bib = 'M-.44,-.2 Q0,.08 .44,-.2 Q1.0,-.5 1.24,.2 Q1.4,1.1 .78,1.64 Q0,2.12 -.78,1.64 Q-1.4,1.1 -1.24,.2 Q-1.0,-.5 -.44,-.2Z';
    h.path(bib, { stroke: 'k', w: 2.8 });
    h.path(bib, { stroke: '#fff', w: 1.7 });
    h.blob(bib, { rim: [0.08, 0.1], hi: 'M-1.06,.2 Q-.96,-.24 -.6,-.18 Q-.9,-.06 -.94,.3Z', hiOpacity: 0.5, w: 0 });
    const g = h.clip(bib);
    // Polka dots
    [[-.84, .36], [-.5, 1.18], [.86, .5], [.6, 1.3], [-.1, 1.62], [.98, 1.0], [-1.0, .86]].forEach(([x, y]) => h.circ(x, y, .08, { fill: 'l', stroke: 'n', opacity: 0.85 }, g));
    dash(h.path('M-.42,-.08 Q0,.2 .42,-.08 Q.92,-.36 1.12,.22 Q1.26,1.04 .72,1.52 Q0,1.96 -.72,1.52 Q-1.26,1.04 -1.12,.22 Q-.92,-.36 -.42,-.08Z', { stroke: 'd', w: 0.35, opacity: 0.8 }, g), .08, .08);
    // Bear appliqué (the part visible between the arms)
    const by = 1.42;
    const bg = h.group(`translate(0,${by}) scale(1.15) translate(0,${-by})`);
    [-1, 1].forEach(sx => h.blob(E(sx * .2, by - .2, .1), { fill: '#fff', rim: [0.01, 0.02], shadeColor: WHITE_D, w: 0.6 }, bg));
    h.blob(E(0, by, .26, .23), { fill: '#fff', rim: [0.02, 0.03], shadeColor: WHITE_D, w: 0.7 }, bg);
    [-1, 1].forEach(sx => h.circ(sx * .09, by - .03, .028, { fill: DARK, stroke: 'n' }, bg));
    h.path(E(0, by + .09, .07, .05), { fill: 'l', stroke: 'k', w: 0.4 }, bg);
    h.circ(0, by + .07, .02, { fill: DARK, stroke: 'n' }, bg);
    dash(h.path(E(0, by, .2, .17), { stroke: 'm', w: 0.3 }, bg), .05, .05);
    // Fastening button behind the neck (peeks out above the left shoulder)
    h.blob(E(-.66, -.26, .1, .09), { fill: 'l', rim: [0.01, 0.02], shadeColor: 'm', w: 0.7 });
  } }] },
  towel: { label: 'Neck towel', cat: 'body', parts: [{ layer: 'neck', draw: h => {
    // Towel that goes around the back of the neck and hangs in two strips in front of the chest. Theme-color stripes and tassels at the ends
    const roll = 'M-1.38,-.4 Q0,.1 1.38,-.4 Q1.5,-.06 1.2,.24 Q0,.62 -1.2,.24 Q-1.5,-.06 -1.38,-.4Z';
    h.blob(roll, { fill: '#fff', rim: [0, 0.1], shadeColor: WHITE_D, w: 0 });
    const rg = h.clip(roll);
    for (let x = -1.3; x <= 1.31; x += .16) h.path(`M${f2(x)},-.4 Q${f2(x * 1.04)},.0 ${f2(x * .96)},.4`, { stroke: WHITE_D, w: 0.4 }, rg);
    h.path(roll, {});
    both(h, g => {
      // Hanging ends: straight down, slightly outward
      const end = 'M.04,.14 L.6,.08 Q.6,1.6 .66,3.04 L.08,3.08 Q.06,1.6 .04,.14Z';
      h.blob(end, { fill: '#fff', rim: [0.06, 0.06], shadeColor: WHITE_D, w: 0 }, g);
      const c = h.clip(end, g);
      // Terry-cloth loops
      for (let y = .4; y < 2.5; y += .18) for (let x = .14; x < .62; x += .14) h.circ(f2(x + ((y * 10) % 2 ? .05 : 0)), f2(y), .018, { fill: WHITE_DD, stroke: 'n' }, c);
      // Theme-color stripes (thick band and thin line)
      h.path('M0,2.54 L1,2.52 L1,2.78 L0,2.8Z', { fill: 'c', stroke: 'n' }, c);
      h.path('M0,2.44 L1,2.42 M0,2.88 L1,2.86', { stroke: 'c', w: 0.55 }, c);
      h.path('M.12,.2 Q.14,1.4 .16,2.4', { stroke: '#fff', w: 0.9, opacity: 0.8 }, c);
      h.path(end, {}, g);
      // Tassels
      for (let x = .14; x <= .62; x += .1) h.path(`M${f2(x)},${f2(3.06 - (x - .08) * .07)} l.01,.14`, { stroke: 'k', w: 1.3 }, g);
      for (let x = .14; x <= .62; x += .1) h.path(`M${f2(x)},${f2(3.06 - (x - .08) * .07)} l.01,.14`, { stroke: '#fff', w: 0.5 }, g);
    });
  } }] },
};
