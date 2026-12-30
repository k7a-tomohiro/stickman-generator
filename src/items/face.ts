import type { Helpers } from '../svg';
import { DARK, DARK_D, E, GOLD, GOLD_D, GOLD_DD, RR, WHITE_D, WHITE_DD, f2, heart, mx, star, type Accessory } from './shapes';

/* ---------- Small helpers for face accessories ---------- */
/** Outlined line (a colored line over a black line) */
const line2 = (h: Helpers, d: string, w: number, col = 'c', parent?: Element) => {
  h.path(d, { stroke: 'k', w: w + 1.1 }, parent);
  h.path(d, { stroke: col, w }, parent);
};
/** Lens reflection: two diagonal glints running from upper left to lower right (clipped to the lens shape) */
const glare = (h: Helpers, g: Element, cx: number, cy: number, r: number, op = 0.75) => {
  const band = (a: number, b: number) => {
    const p = (t: number, s: number) => `${f2(cx + t)},${f2(cy + s - t)}`;
    return `M${p(-2 * r, a * r)} L${p(2 * r, a * r)} L${p(2 * r, b * r)} L${p(-2 * r, b * r)}Z`;
  };
  h.path(band(-0.78, -0.42) + band(-0.26, -0.12), { fill: '#fff', stroke: 'n', opacity: op }, g);
};
/** Make a dotted line (stitches, etc.) */
const dash = (e: Element, a: number, b: number) => { e.setAttribute('stroke-dasharray', `${a} ${b}`); return e; };

// Face accessories
export const FACE_ITEMS: Record<string, Accessory> = {
  glasses: { label: 'Round glasses', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // Temple arms (to the ears) and hinges
    [-1, 1].forEach(sx => line2(h, mx(sx, 'M.69,-.02 L.98,-.13'), 0.7));
    [-1, 1].forEach(sx => {
      const cx = sx * 0.4, cy = 0.05, r = 0.3;
      const lens = E(cx, cy, r);
      h.path(lens, { fill: 'l', stroke: 'n', opacity: 0.32 });
      const g = h.clip(lens);
      // Faint shadow under the lens
      h.path(`M${cx - 0.4},${cy + 0.16} Q${cx},${cy + 0.26} ${cx + 0.4},${cy + 0.16} V${cy + 0.4} H${cx - 0.4}Z`, { fill: 'c', stroke: 'n', opacity: 0.14 }, g);
      glare(h, g, cx, cy, r);
      h.circ(cx, cy, r, { stroke: 'k', w: 2.1 });
      h.circ(cx, cy, r, { stroke: 'c', w: 0.95 });
      // Frame highlight (upper left)
      h.path(`M${f2(cx - r * 0.82)},${f2(cy - r * 0.57)} A${r},${r} 0 0 1 ${f2(cx - r * 0.2)},${f2(cy - r * 0.98)}`, { stroke: '#fff', w: 0.32, opacity: 0.7 });
      h.circ(sx * 0.7, -0.01, 0.035, { fill: 'm', w: 0.5 });
    });
    // Bridge
    line2(h, 'M-.12,-.02 Q0,-.12 .12,-.02', 0.75);
  } }] },
  sunglasses: { label: 'Sunglasses', cat: 'face', parts: [{ layer: 'front', draw: h => {
    [-1, 1].forEach(sx => line2(h, mx(sx, 'M.8,-.14 L.98,-.18'), 0.8));
    [-1, 1].forEach(sx => {
      const lens = mx(sx, 'M.1,-.15 L.8,-.15 Q.83,.36 .46,.38 Q.1,.38 .1,-.15Z');
      h.blob(lens, { fill: '#1f222a', w: 1.1 });
      const g = h.clip(lens);
      // Gets brighter toward the bottom (reflects the sky)
      h.path('M-1,.12 Q0,.06 1,.12 L1,.6 L-1,.6Z', { fill: '#3a4152', stroke: 'n' }, g);
      h.path('M-1,.27 Q0,.22 1,.27 L1,.6 L-1,.6Z', { fill: '#566079', stroke: 'n' }, g);
      // Faint rim tint (picks up the theme color)
      h.path(lens, { stroke: 'c', w: 0.5, opacity: 0.45 }, g);
      h.path(mx(sx, 'M.55,-.12 L.67,-.12 L.43,.3 L.31,.3Z M.71,-.06 L.76,-.02 L.58,.28 L.53,.26Z'), { fill: '#fff', stroke: 'n', opacity: 0.5 }, g);
      h.path(lens, { stroke: 'k', w: 1.1 });
    });
    // Upper frame (theme color)
    const bar = 'M-.86,-.21 L.86,-.21 Q.92,-.21 .92,-.15 L.92,-.1 L.12,-.1 Q0,-.01 -.12,-.1 L-.92,-.1 L-.92,-.15 Q-.92,-.21 -.86,-.21Z';
    h.blob(bar, { fill: 'c', shade: 'M-1,-.13 L1,-.13 L1,0 L-1,0Z', shadeColor: 'd', hi: 'M-.8,-.195 L-.3,-.195 L-.3,-.17 L-.8,-.17Z M.3,-.195 L.8,-.195 L.8,-.17 L.3,-.17Z', hiOpacity: 0.55, w: 0.9 });
    [-1, 1].forEach(sx => h.circ(sx * 0.84, -0.155, 0.025, { fill: '#e8edf2', w: 0.4 }));
  } }] },
  mustache: { label: 'Mustache', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const d = 'M0,.24 C-.1,.16 -.26,.13 -.4,.19 C-.52,.24 -.62,.24 -.68,.14 C-.75,.1 -.8,.16 -.76,.24 C-.72,.34 -.62,.42 -.48,.42 C-.3,.42 -.12,.36 0,.31 C.12,.36 .3,.42 .48,.42 C.62,.42 .72,.34 .76,.24 C.8,.16 .75,.1 .68,.14 C.62,.24 .52,.24 .4,.19 C.26,.13 .1,.16 0,.24Z';
    h.blob(d, { fill: 'd', shade: 'M-1,.33 Q-.5,.28 0,.33 Q.5,.28 1,.33 L1,.6 L-1,.6Z', shadeColor: 'dd', w: 0 });
    const g = h.clip(d);
    // Fur direction
    h.path('M-.12,.24 Q-.24,.3 -.3,.38 M-.26,.2 Q-.38,.27 -.44,.38 M-.42,.21 Q-.52,.28 -.6,.36 M-.56,.23 Q-.66,.26 -.7,.31 M.12,.24 Q.24,.3 .3,.38 M.26,.2 Q.38,.27 .44,.38 M.42,.21 Q.52,.28 .6,.36 M.56,.23 Q.66,.26 .7,.31', { stroke: 'dd', w: 0.35, opacity: 0.6 }, g);
    h.path('M-.42,.23 Q-.24,.18 -.1,.25 Q-.24,.22 -.4,.28Z M.42,.23 Q.24,.18 .1,.25 Q.24,.22 .4,.28Z', { fill: '#fff', stroke: 'n', opacity: 0.45 }, g);
    h.path(d, { stroke: 'k', w: 1 });
    // Center parting
    h.path('M0,.25 L0,.3', { stroke: 'k', w: 0.6 });
  } }] },
  mask: { label: 'Face mask', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // Ear loops (white line inside a black edge)
    const loops = [-1, 1].map(sx => mx(sx, 'M.6,.24 Q.88,.18 .96,-.02 M.58,.64 Q.86,.62 .98,.24')).join(' ');
    h.path(loops, { stroke: 'k', w: 1.1 });
    h.path(loops, { stroke: '#fff', w: 0.45 });
    const m = 'M-.62,.18 Q0,.06 .62,.18 Q.68,.45 .58,.72 Q0,.88 -.58,.72 Q-.68,.45 -.62,.18Z';
    h.blob(m, { fill: '#fff', w: 0 });
    const g = h.clip(m);
    // Pleats: shadow under each fold, highlight on top
    [0.32, 0.46, 0.6].forEach(y => {
      h.path(`M-.7,${y} Q0,${f2(y - 0.09)} .7,${y} L.7,${f2(y + 0.045)} Q0,${f2(y - 0.045)} -.7,${f2(y + 0.045)}Z`, { fill: WHITE_D, stroke: 'n' }, g);
      h.path(`M-.7,${y} Q0,${f2(y - 0.09)} .7,${y}`, { stroke: WHITE_DD, w: 0.5 }, g);
    });
    // Shadow on the right edge and bottom
    h.path('M.44,0 Q.6,.4 .48,1 L1,1 L1,0Z', { fill: WHITE_D, stroke: 'n', opacity: 0.8 }, g);
    // Nose wire
    h.path('M-.36,.17 Q0,.1 .36,.17', { stroke: WHITE_DD, w: 1.3 }, g);
    h.path('M-.32,.15 Q0,.09 .32,.15', { stroke: '#fff', w: 0.4 }, g);
    // Stitches on the left and right edges
    [-1, 1].forEach(sx => h.path(mx(sx, 'M.55,.22 Q.6,.45 .52,.68'), { stroke: WHITE_DD, w: 0.4 }, g));
    h.path(m, { stroke: 'k', w: 0.95 });
  } }] },
  headphones: { label: 'Headphones', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const band = 'M-.98,-.1 C-1.06,-1.48 1.06,-1.48 .98,-.1';
    h.path(band, { stroke: 'k', w: 3.6 });
    h.path(band, { stroke: 'c', w: 1.9 });
    h.path('M-.84,-.5 C-.9,-.9 -.7,-1.08 -.5,-1.16', { stroke: '#fff', w: 0.7, opacity: 0.5 });
    // Cushion that touches the head
    const pad = 'M-.36,-1.2 Q0,-1.3 .36,-1.2';
    h.path(pad, { stroke: 'k', w: 4.0 });
    h.path(pad, { stroke: 'dd', w: 2.4 });
    dash(h.path('M-.3,-1.215 Q0,-1.3 .3,-1.215', { stroke: 'd', w: 0.4 }), 0.05, 0.05);
    [-1, 1].forEach(sx => {
      // Slider for adjusting length
      h.blob(RR(sx > 0 ? 0.9 : -1.0, -0.52, 0.1, 0.24, 0.04), { fill: '#c9d1da', rim: [0.02, 0.03], shadeColor: '#9aa5b1', w: 0.7 });
      // Ear cups (cushions that touch the ears)
      h.blob(RR(sx > 0 ? 0.72 : -0.92, -0.27, 0.2, 0.58, 0.09), { fill: '#3a3f4a', rim: [0.03, 0.03], shadeColor: '#262a32', w: 0.9 });
      const cup = RR(sx > 0 ? 0.86 : -1.24, -0.37, 0.38, 0.74, 0.18);
      h.blob(cup, { rim: [0.05, 0.06], hi: RR(sx > 0 ? 0.94 : -1.16, -0.27, 0.07, 0.34, 0.035), hiOpacity: 0.6 });
      // Outer cover
      h.path(RR(sx > 0 ? 0.98 : -1.12, -0.2, 0.14, 0.4, 0.07), { fill: 'd', stroke: 'dd', w: 0.45 });
      h.circ(sx * 1.05, 0, 0.035, { fill: 'm', stroke: 'n' });
    });
  } }] },
  eyepatch: { label: 'Eye patch', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const strap = 'M.16,-.16 L-.97,-.5 M.64,-.12 L.99,-.25';
    h.path(strap, { stroke: 'k', w: 1.7 });
    h.path(strap, { stroke: DARK, w: 0.75 });
    h.path('M.1,-.2 L-.9,-.5', { stroke: '#fff', w: 0.2, opacity: 0.25 });
    const p = 'M.12,-.16 Q.38,-.27 .66,-.14 Q.73,.18 .4,.31 Q.09,.2 .12,-.16Z';
    h.blob(p, { fill: DARK, shade: 'M.1,.1 Q.4,.2 .8,.06 L.8,.4 L.1,.4Z', shadeColor: DARK_D, hi: 'M.2,-.12 Q.36,-.19 .52,-.15 Q.36,-.13 .24,-.06Z', hiOpacity: 0.32, w: 1.05 });
    // Edge stitches (theme color)
    dash(h.path('M.18,-.12 Q.38,-.21 .61,-.11 Q.66,.14 .4,.25 Q.15,.17 .18,-.12Z', { stroke: 'm', w: 0.35 }), 0.04, 0.035);
    // Strap clasp
    [[0.16, -0.16], [0.64, -0.12]].forEach(([x, y]) => h.circ(x, y, 0.03, { fill: '#c9d1da', w: 0.45 }));
  } }] },
  heartglasses: { label: 'Heart glasses', cat: 'face', parts: [{ layer: 'front', draw: h => {
    [-1, 1].forEach(sx => line2(h, mx(sx, 'M.78,-.06 L.98,-.13'), 0.7));
    [-1, 1].forEach(sx => {
      const lens = heart(sx * 0.42, 0.1, 0.62);
      h.path(lens, { fill: 'm', stroke: 'n', opacity: 0.5 });
      const g = h.clip(lens);
      h.path(`M-1,.2 Q0,.14 1,.2 L1,.5 L-1,.5Z`, { fill: 'c', stroke: 'n', opacity: 0.25 }, g);
      glare(h, g, sx * 0.42 - 0.04, -0.02, 0.3, 0.8);
      h.path(lens, { stroke: 'k', w: 2.1 });
      h.path(lens, { stroke: 'c', w: 0.95 });
      // Frame highlight (left lobe of the heart)
      h.path(`M${f2(sx * 0.42 - 0.33)},${f2(-0.06)} Q${f2(sx * 0.42 - 0.34)},${f2(-0.28)} ${f2(sx * 0.42 - 0.18)},${f2(-0.29)}`, { stroke: '#fff', w: 0.3, opacity: 0.7 });
    });
    line2(h, 'M-.12,-.02 Q0,-.1 .12,-.02', 0.75);
  } }] },
  bandage: { label: 'Bandage', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const g = h.group('translate(.64,.46) rotate(-24)');
    const strip = RR(-.32, -.1, .64, .2, .1);
    h.blob(strip, { fill: '#f6cfa4', shade: 'M-1,.04 L1,.04 L1,1 L-1,1Z', shadeColor: '#e9b98b', hi: 'M-.24,-.07 L-.12,-.07 L-.12,-.05 L-.24,-.05Z M.12,-.07 L.24,-.07 L.24,-.05 L.12,-.05Z', hiOpacity: 0.6, w: 0.85 }, g);
    // Gauze in the middle
    h.blob(RR(-.1, -.085, .2, .17, .03), { fill: '#fbe6cf', rim: [0, 0.025], shadeColor: '#efcda9', w: 0.45 }, g);
    // Air vents
    [[-.23, -.035], [-.23, .035], [-.17, 0], [.23, -.035], [.23, .035], [.17, 0]].forEach(([x, y]) => h.circ(x, y, 0.013, { fill: '#c99566', stroke: 'n' }, g));
  } }] },

  // ---------- New face accessories below ----------
  sqglasses: { label: 'Square glasses', cat: 'face', parts: [{ layer: 'front', draw: h => {
    [-1, 1].forEach(sx => line2(h, mx(sx, 'M.72,-.12 L.98,-.18'), 0.75));
    [-1, 1].forEach(sx => {
      const x0 = sx > 0 ? 0.1 : -0.72;
      const lens = RR(x0, -0.2, 0.62, 0.46, 0.11);
      h.path(lens, { fill: 'l', stroke: 'n', opacity: 0.32 });
      const g = h.clip(lens);
      h.path('M-1,.14 L1,.14 L1,.4 L-1,.4Z', { fill: 'c', stroke: 'n', opacity: 0.14 }, g);
      glare(h, g, x0 + 0.31, 0.03, 0.3);
      h.path(lens, { stroke: 'k', w: 2.3 });
      h.path(lens, { stroke: 'c', w: 1.1 });
      // Thick top edge (frame like an eyebrow)
      const top = `M${f2(x0 + 0.02)},-.14 Q${f2(x0 + 0.02)},-.2 ${f2(x0 + 0.12)},-.2 H${f2(x0 + 0.5)} Q${f2(x0 + 0.6)},-.2 ${f2(x0 + 0.6)},-.14`;
      h.path(top, { stroke: 'k', w: 3.0 });
      h.path(top, { stroke: 'd', w: 1.8 });
      h.path(`M${f2(x0 + 0.12)},-.215 H${f2(x0 + 0.34)}`, { stroke: '#fff', w: 0.35, opacity: 0.55 });
      h.circ(sx * 0.72, -0.12, 0.035, { fill: '#e8edf2', w: 0.45 });
    });
    line2(h, 'M-.12,-.08 Q0,-.16 .12,-.08', 0.8);
  } }] },
  monocle: { label: 'Monocle', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const cx = 0.4, cy = 0.04, r = 0.3;
    // Chain: small links hanging from the cheek to under the ear
    const P = (t: number): [number, number] => {
      const a: [number, number] = [0.62, 0.26], b: [number, number] = [0.92, 0.66], c: [number, number] = [0.84, 1.08];
      const u = 1 - t;
      return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
    };
    for (let i = 0; i <= 11; i++) {
      const [x, y] = P(i / 11);
      h.ellipse(f2(x), f2(y), 0.034, 0.024, { fill: i % 2 ? GOLD_D : GOLD, w: 0.45, rot: 60 });
    }
    // Fastener at the end of the chain
    h.blob(RR(0.77, 1.08, 0.14, 0.09, 0.03), { fill: GOLD, rim: [0, 0.025], shadeColor: GOLD_D, w: 0.6 });
    const lens = E(cx, cy, r);
    h.path(lens, { fill: '#e9f3fb', stroke: 'n', opacity: 0.4 });
    const g = h.clip(lens);
    glare(h, g, cx, cy, r);
    h.circ(cx, cy, r, { stroke: 'k', w: 2.4 });
    h.circ(cx, cy, r, { stroke: GOLD_D, w: 1.25 });
    h.path(`M${f2(cx - r * 0.86)},${f2(cy - r * 0.5)} A${r},${r} 0 0 1 ${f2(cx + r * 0.3)},${f2(cy - r * 0.95)}`, { stroke: GOLD, w: 0.6 });
    h.path(`M${f2(cx - r * 0.7)},${f2(cy - r * 0.72)} A${r},${r} 0 0 1 ${f2(cx - r * 0.25)},${f2(cy - r * 0.97)}`, { stroke: '#fff', w: 0.28, opacity: 0.8 });
    h.path(`M${f2(cx + r * 0.5)},${f2(cy + r * 0.86)} A${r},${r} 0 0 0 ${f2(cx + r * 0.95)},${f2(cy + r * 0.3)}`, { stroke: GOLD_DD, w: 0.5 });
    // Small ring that connects the chain
    h.circ(0.62, 0.26, 0.04, { fill: GOLD, w: 0.5 });
  } }] },
  goggles: { label: 'Goggles', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // Belt (theme color)
    const belt = 'M-1,-.04 Q-.9,-.06 -.72,-.06 M.72,-.06 Q.9,-.06 1,-.04';
    h.path(belt, { stroke: 'k', w: 3.6 });
    h.path(belt, { stroke: 'c', w: 2.5 });
    h.path('M-.98,-.09 L-.76,-.1 M.76,-.1 L.98,-.09', { stroke: 'l', w: 0.5, opacity: 0.8 });
    // Bridge over the nose
    h.blob(RR(-.16, -.04, .32, .14, .05), { fill: 'dd', rim: [0, 0.03], shadeColor: '#1b1e25', w: 0.8 });
    [-1, 1].forEach(sx => {
      const cx = sx * 0.43, cy = 0.04;
      // Rubber edge
      h.path(E(cx, cy, 0.34, 0.32), { fill: 'dd', stroke: 'k', w: 1 });
      h.path(E(cx, cy + 0.02, 0.3, 0.27), { fill: 'd', stroke: 'n', opacity: 0.6 });
      // Metal ring
      h.circ(cx, cy, 0.26, { fill: '#c9d1da', w: 0.9 });
      const lens = E(cx, cy, 0.2);
      h.path(lens, { fill: 'l', stroke: 'n', opacity: 0.85 });
      const g = h.clip(lens);
      h.path(`M${cx - 0.3},${cy + 0.06} Q${cx},${cy + 0.14} ${cx + 0.3},${cy + 0.06} V${cy + 0.3} H${cx - 0.3}Z`, { fill: 'm', stroke: 'n', opacity: 0.7 }, g);
      glare(h, g, cx, cy, 0.2, 0.85);
      h.path(lens, { stroke: 'k', w: 0.8 });
      // Ring highlight and screw
      h.path(`M${f2(cx - 0.21)},${f2(cy - 0.12)} A.24,.24 0 0 1 ${f2(cx - 0.06)},${f2(cy - 0.23)}`, { stroke: '#fff', w: 0.4, opacity: 0.85 });
      [[-0.17, 0.17], [0.17, -0.17], [0.17, 0.17]].forEach(([x, y]) => h.circ(f2(cx + x * 1.3), f2(cy + y * 1.3), 0.016, { fill: '#8d97a3', stroke: 'n' }));
    });
  } }] },
  beard: { label: 'Beard', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const d = 'M-.82,.46 Q-.72,.8 -.34,.79 Q0,.9 .34,.79 Q.72,.8 .82,.46 C.88,.86 .56,1.12 .2,1.17 L.1,1.25 L0,1.19 L-.1,1.25 L-.2,1.17 C-.56,1.12 -.88,.86 -.82,.46Z';
    h.blob(d, { fill: 'd', shade: 'M-1,1.02 Q0,1.1 1,1.02 L1,1.4 L-1,1.4Z M.56,.7 Q.62,.96 .3,1.3 L1,1.3 L1,.7Z', shadeColor: 'dd', w: 0 });
    const g = h.clip(d);
    h.path('M-.66,.76 Q-.62,.9 -.5,1.0 M-.46,.84 Q-.42,.98 -.3,1.08 M-.2,.88 Q-.18,1.02 -.1,1.12 M.04,.9 Q.06,1.02 .06,1.12 M.24,.88 Q.24,1.0 .18,1.1 M.46,.84 Q.42,.98 .34,1.06 M.66,.76 Q.62,.9 .52,.98', { stroke: 'dd', w: 0.4, opacity: 0.85 }, g);
    h.path('M-.74,.62 Q-.7,.76 -.58,.82 Q-.7,.82 -.78,.7Z M-.3,.86 Q-.16,.9 -.04,.9 Q-.16,.94 -.28,.93Z', { fill: '#fff', stroke: 'n', opacity: 0.4 }, g);
    h.path(d, { stroke: 'k', w: 1 });
  } }] },
  clownnose: { label: 'Clown nose', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const n = E(0, 0.29, 0.17);
    h.blob(n, { fill: '#ee3b3b', rim: [0.04, 0.05], shadeColor: '#b81f2a', hi: E(-0.06, 0.22, 0.055, 0.04), hiOpacity: 0.85 });
    h.circ(0.05, 0.36, 0.018, { fill: '#fff', stroke: 'n', opacity: 0.6 });
  } }] },
  starglasses: { label: 'Star sunglasses', cat: 'face', parts: [{ layer: 'front', draw: h => {
    [-1, 1].forEach(sx => line2(h, mx(sx, 'M.74,-.08 L.98,-.14'), 0.75));
    [-1, 1].forEach(sx => {
      const cx = sx * 0.43, cy = 0.06;
      const lens = star(cx, cy, 0.38);
      h.path(lens, { fill: '#23262e', stroke: 'n' });
      const g = h.clip(lens);
      h.path(lens, { fill: 'dd', stroke: 'n', opacity: 0.55 }, g);
      h.path(`M-1,${cy + 0.06} Q0,${cy} 1,${cy + 0.06} L1,.6 L-1,.6Z`, { fill: '#4a5368', stroke: 'n', opacity: 0.8 }, g);
      glare(h, g, cx, cy, 0.24, 0.6);
      h.path(lens, { stroke: 'k', w: 2.1 });
      h.path(lens, { stroke: 'c', w: 0.95 });
      // Highlight on the top of the star
      h.path(`M${f2(cx - 0.08)},${f2(cy - 0.2)} L${f2(cx - 0.02)},${f2(cy - 0.33)}`, { stroke: '#fff', w: 0.3, opacity: 0.75 });
    });
    line2(h, 'M-.16,-.0 Q0,-.1 .16,-.0', 0.75);
  } }] },
  freckles: { label: 'Freckles', cat: 'face', parts: [{ layer: 'front', draw: h => {
    const dots: [number, number, number][] = [[0.52, 0.32, 0.03], [0.63, 0.29, 0.025], [0.73, 0.33, 0.029], [0.57, 0.41, 0.025], [0.68, 0.41, 0.03], [0.78, 0.43, 0.021], [0.63, 0.49, 0.022]];
    [-1, 1].forEach(sx => dots.forEach(([x, y, r], i) => h.circ(f2(sx * (x + (sx < 0 && i % 2 ? 0.02 : 0))), y, f2(r * 1.3), { fill: '#9c5a2e', stroke: 'n', opacity: 0.9 })));
  } }] },
  stickers: { label: 'Cheek sticker', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // White outline (die-cut sticker) -> colored shape
    const sticker = (d: string, hi: string) => {
      h.path(d, { stroke: 'k', w: 3.2 });
      h.path(d, { stroke: '#fff', w: 2.2, fill: '#fff' });
      h.blob(d, { fill: 'c', rim: [0.02, 0.03], hi, hiOpacity: 0.6, w: 0 });
    };
    const g1 = h.group('translate(.58,.4) rotate(14)');
    const s = star(0, 0, 0.19);
    h.path(s, { stroke: 'k', w: 3.2 }, g1);
    h.path(s, { stroke: '#fff', w: 2.2, fill: '#fff' }, g1);
    h.blob(s, { fill: 'c', rim: [0.02, 0.03], hi: 'M-.05,-.1 L-.02,-.16 L.0,-.1Z M-.13,-.04 L-.06,-.05 L-.1,-.0Z', hiOpacity: 0.7, w: 0 }, g1);
    sticker(heart(-0.58, 0.42, 0.28), E(-0.65, 0.35, 0.033, 0.024));
  } }] },

  /* ---------- Face accessories for hospital visits, babies, and seniors ---------- */
  coolpad: { label: 'Cooling pad', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // Jiggly gel sheet stuck on the forehead (slightly tilted)
    const g = h.group('rotate(-4 0 -.56)');
    const sheet = RR(-.46, -.8, .92, .46, .12);
    // White nonwoven backing sticks out a little
    h.path(RR(-.48, -.81, .96, .49, .13), { fill: '#fff', stroke: 'k', w: 0.9 }, g);
    h.blob(sheet, { fill: 'l', rim: [0.03, 0.04], shadeColor: 'm', hi: RR(-.38, -.75, .5, .06, .03), hiOpacity: 0.75, w: 0 }, g);
    const c = h.clip(sheet, g);
    // Small bubbles in the gel
    [[-.3, -.6, .03], [-.12, -.5, .022], [.06, -.64, .026], [.24, -.52, .03], [.34, -.68, .02], [-.22, -.44, .018], [.14, -.42, .02]].forEach(([x, y, r]) =>
      h.circ(x, y, r, { fill: '#fff', stroke: 'm', w: 0.3, opacity: 0.9 }, c));
    // Gloss on the lower-right edge (plump look)
    h.path('M.2,-.39 Q.38,-.4 .42,-.52', { stroke: '#fff', w: 0.5, opacity: 0.8 }, c);
    h.path(sheet, { stroke: 'm', w: 0.6 }, g);
    // Cooling lines (small, left and right)
    [-1, 1].forEach(sx => h.path(mx(sx, 'M.58,-.86 L.66,-.94 M.62,-.74 L.74,-.76'), { stroke: 'm', w: 0.6 }));
  } }] },
  pacifier: { label: 'Pacifier', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // Feather-like plate covering the mouth -> center button -> ring hanging below
    const cy = .46;
    const shield = `M0,${f2(cy - .1)} C.16,${f2(cy - .2)} .4,${f2(cy - .2)} .42,${f2(cy - .02)} C.44,${f2(cy + .14)} .22,${f2(cy + .2)} 0,${f2(cy + .12)} C-.22,${f2(cy + .2)} -.44,${f2(cy + .14)} -.42,${f2(cy - .02)} C-.4,${f2(cy - .2)} -.16,${f2(cy - .2)} 0,${f2(cy - .1)}Z`;
    h.blob(shield, { fill: 'c', rim: [0.03, 0.04], hi: `M-.34,${f2(cy - .06)} Q-.3,${f2(cy - .15)} -.16,${f2(cy - .14)} Q-.28,${f2(cy - .1)} -.3,${f2(cy - .02)}Z`, hiOpacity: 0.7 });
    // Air vents
    [-1, 1].forEach(sx => {
      h.path(E(sx * .27, cy + .02, .055, .04), { fill: 'dd', stroke: 'k', w: 0.5 });
      h.path(`M${f2(sx * .27 - .03)},${f2(cy + .0)} Q${f2(sx * .27)},${f2(cy - .02)} ${f2(sx * .27 + .03)},${f2(cy + .0)}`, { stroke: 'd', w: 0.3 });
    });
    // Ring (outlined)
    const ring = E(0, cy + .23, .14, .13);
    h.path(ring, { stroke: 'k', w: 2.7 });
    h.path(ring, { stroke: 'l', w: 1.5 });
    h.path(`M-.11,${f2(cy + .17)} A.14,.13 0 0 1 -.02,${f2(cy + .1)}`, { stroke: '#fff', w: 0.5, opacity: 0.9 });
    // Center button
    h.blob(E(0, cy, .1, .09), { fill: 'l', rim: [0.02, 0.025], shadeColor: 'm', hi: E(-.03, cy - .03, .035, .025), hiOpacity: 0.9, w: 0.85 });
  } }] },
  readglasses: { label: 'Reading glasses', cat: 'face', parts: [{ layer: 'front', draw: h => {
    // Half-moon glasses perched on the tip of the nose (the eyes are seen over the lenses), with a glasses cord hanging to the neck
    const cord = [-1, 1].map(sx => mx(sx, 'M.92,.06 C1.04,.4 1.0,.74 .88,1.0')).join(' ');
    h.path(cord, { stroke: DARK, w: 0.55 });
    [-1, 1].forEach(sx => {
      for (let i = 1; i < 5; i++) {
        const t = i / 5, s = 1 - t;
        const x = s * s * s * .92 + 3 * s * s * t * 1.04 + 3 * s * t * t * 1.0 + t * t * t * .88;
        const y = s * s * s * .06 + 3 * s * s * t * .4 + 3 * s * t * t * .74 + t * t * t * 1.0;
        h.circ(f2(sx * x), f2(y), .026, { fill: i % 2 ? GOLD : 'c', stroke: 'k', w: 0.35 });
      }
    });
    [-1, 1].forEach(sx => line2(h, mx(sx, 'M.58,.13 L.94,.04'), 0.6));
    [-1, 1].forEach(sx => {
      const cx = sx * .34, top = .13;
      const lens = `M${f2(cx - .23)},${top} L${f2(cx + .23)},${top} Q${f2(cx + .23)},${f2(top + .2)} ${f2(cx)},${f2(top + .2)} Q${f2(cx - .23)},${f2(top + .2)} ${f2(cx - .23)},${top}Z`;
      h.path(lens, { fill: 'l', stroke: 'n', opacity: 0.32 });
      const g = h.clip(lens);
      glare(h, g, cx, top + .1, .2, 0.7);
      h.path(lens, { stroke: 'k', w: 1.9 });
      h.path(lens, { stroke: 'c', w: 0.85 });
      // Highlight on the top edge
      h.path(`M${f2(cx - .17)},${f2(top - .012)} L${f2(cx + .02)},${f2(top - .012)}`, { stroke: '#fff', w: 0.3, opacity: 0.7 });
      h.circ(sx * .58, top, .03, { fill: GOLD, w: 0.45 });
    });
    // Low bridge and nose pads
    line2(h, 'M-.1,.16 Q0,.08 .1,.16', 0.7);
    [-1, 1].forEach(sx => h.path(E(sx * .1, .24, .03, .04), { fill: '#fff', stroke: 'k', w: 0.45, opacity: 0.9 }));
  } }] },
};
