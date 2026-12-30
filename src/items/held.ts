import type { Helpers } from '../svg';
import { DARK, DARK_D, E, fluffy, GOLD, GOLD_D, GOLD_DD, GREEN, GREEN_D, RR, SILVER, SILVER_D, STRAW, STRAW_D, STRAW_DD, WHITE_D, WHITE_DD, WOOD, WOOD_D, evenodd, f2, heart, mx, sparkle, star, type ItemDraw } from './shapes';

/* =====================================================================
   Held items: wrist-local coordinates (unit u, drawn pointing up)
   ===================================================================== */

/** Thick outlined stroke (sticks, handles, strings). Draw a thick black line first, then overlay the inner color */
const bar = (h: Helpers, d: string, col: string, w: number, p?: Element, k = 1.4) => {
  h.path(d, { stroke: 'k', w: w + k }, p);
  h.path(d, { stroke: col, w }, p);
};
/** Small five-petal flower (for bouquets) */
const flower5 = (h: Helpers, x: number, y: number, r: number, fill: string, shadeColor: string, core: string, rot = 0) => {
  const g = h.group(`translate(${x},${y}) rotate(${rot})`);
  const pr = r * 0.55;
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72) * Math.PI) / 180;
    const cx = f2(Math.sin(a) * r * 0.55), cy = f2(-Math.cos(a) * r * 0.55);
    h.blob(E(cx, cy, pr), { fill, rim: [f2(-cx * 0.12), f2(-cy * 0.12 + 0.05)], shadeColor, w: 0.85 }, g);
  }
  h.blob(E(0, 0, r * 0.38), { fill: core, rim: [0.04, 0.06], shadeColor: GOLD_DD, hi: E(-r * 0.1, -r * 0.12, r * 0.12), hiOpacity: 0.6, w: 0.85 }, g);
};

const BUN = '#eaa552', BUN_D = '#c47f2e', CREAM = '#fffaf0', SPONGE = '#f7d68f', SPONGE_D = '#e2b462', BERRY = '#e8364f', BERRY_D = '#b51f35';

const BEAR = '#c08a55', BEAR_D = '#97663a', BEAR_L = '#ecd2ab';
const RED = '#e8364f', RED_D = '#b51f35', BLUE = '#3f74d6', BLUE_D = '#2a55a8';
const TEA = '#a7c35a', TEA_D = '#86a03e';

/** Steam wisp line */
const steam = (h: Helpers, x: number, y: number, s = 1) => {
  h.path(`M${f2(x - .45 * s)},${y} q${f2(.4 * s)},${f2(-.55 * s)} 0,${f2(-1.1 * s)} q${f2(-.4 * s)},${f2(-.5 * s)} 0,${f2(-1.05 * s)} M${f2(x + .45 * s)},${f2(y - .15 * s)} q${f2(.4 * s)},${f2(-.5 * s)} 0,${f2(-.95 * s)} q${f2(-.4 * s)},${f2(-.45 * s)} 0,${f2(-.9 * s)}`, { stroke: '#c4ccd6', w: 1.0, opacity: 0.85 });
};
/** O/X quiz card (round board with a handle). The rim color is customizable */
const quizCard = (h: Helpers, mark: 'o' | 'x') => {
  const g = h.group('rotate(22)');
  // handle
  h.blob(RR(-.42, -2.6, .84, 4.0, .25), { fill: WOOD, shade: 'M.08,-2.7 L.5,-2.7 L.5,1.6 L.08,1.6Z', shadeColor: WOOD_D, hi: RR(-.28, -2.3, .14, 3.3, .07), hiOpacity: 0.35 }, g);
  h.blob(RR(-.5, 1.05, 1.0, .45, .18), { fill: DARK, w: 0.8 }, g);
  // board (rim color is customizable)
  h.blob(E(0, -5.3, 2.75), { rim: [0.22, 0.26], hi: 'M-2.3,-6.2 Q-1.9,-7.6 -.6,-7.95 Q-1.6,-7.4 -2.0,-6.1Z', hiOpacity: 0.55 }, g);
  h.blob(E(0, -5.3, 2.2), { fill: '#fff', shade: 'M-2.4,-4.4 Q0,-2.6 2.4,-4.4 L2.4,-2.8 L-2.4,-2.8Z', shadeColor: '#eef1f5', w: 0.85 }, g);
  if (mark === 'o') {
    const ring = `${E(0, -5.3, 1.6)} ${E(0, -5.3, 1.0)}`;
    evenodd(h.path(ring, { fill: RED, stroke: 'n' }, g));
    const rg = h.clip(E(0, -5.3, 1.6), g);
    h.path('M.2,-6.9 C1.6,-6.6 1.9,-4.4 .6,-3.7 L1.8,-3.6 L1.8,-7Z', { fill: RED_D, stroke: 'n' }, rg);
    h.path('M-1.25,-5.6 Q-1.1,-6.4 -.5,-6.7', { stroke: '#fff', w: 0.5, opacity: 0.7 }, rg);
    evenodd(h.path(ring, { stroke: 'k', w: 0.85 }, g));
  } else {
    const x = 'M-1.35,-6.25 L-.95,-6.65 L0,-5.7 L.95,-6.65 L1.35,-6.25 L.4,-5.3 L1.35,-4.35 L.95,-3.95 L0,-4.9 L-.95,-3.95 L-1.35,-4.35 L-.4,-5.3Z';
    h.blob(x, { fill: BLUE, rim: [0.1, 0.12], shadeColor: BLUE_D, w: 0.85 }, g);
  }
  // rim studs
  h.circ(0, -2.9, 0.18, { fill: SILVER, w: 0.5 }, g);
};
export const HELD: Record<string, ItemDraw> = {
  None: () => {},
  Balloon: h => {
    // float higher than the head and slightly outward so it does not cover the face
    h.path('M0,0 C1.3,-2 1.0,-3.8 1.8,-5.6 S2.6,-9.4 2.2,-10.6', { stroke: 'k', w: 0.7 });
    const b = 'M2.2,-10.9 C.4,-11.3 -.1,-13.6 .3,-14.9 C.8,-16.4 3.6,-16.4 4.1,-14.9 C4.5,-13.6 4.0,-11.3 2.2,-10.9Z';
    h.blob(b, {
      rim: [0.4, 0.45],
      hi: 'M.9,-14.2 C.9,-15.2 1.5,-15.7 2.1,-15.7 C1.6,-15.4 1.2,-15 1.15,-14.1Z', hiOpacity: 0.8,
    });
    const g = h.clip(b);
    // highlight on the lower rim
    h.path('M3.7,-12.6 Q3.4,-11.6 2.6,-11.3', { stroke: 'l', w: 0.9, opacity: 0.75 }, g);
    h.circ(3.25, -12.5, 0.17, { fill: '#fff', stroke: 'n', opacity: 0.55 });
    h.circ(1.55, -13.25, 0.12, { fill: '#fff', stroke: 'n', opacity: 0.6 });
    // knot
    h.blob('M1.72,-10.45 L2.68,-10.45 L2.2,-11.02Z', { fill: 'd', w: 0.8 });
    h.blob(E(2.2, -10.42, .2, .12), { fill: 'dd', w: 0.6 });
  },
  Heart: h => {
    const d = 'M0,-.5 C-2.3,-2.1 -2.9,-4.2 -1.5,-5.05 C-.6,-5.6 0,-4.9 0,-4.3 C0,-4.9 .6,-5.6 1.5,-5.05 C2.9,-4.2 2.3,-2.1 0,-.5Z';
    h.blob(d, {
      rim: [0.32, 0.36],
      hi: 'M-1.8,-3.6 C-1.9,-4.3 -1.5,-4.7 -1.0,-4.7 C-1.3,-4.5 -1.5,-4.2 -1.5,-3.6Z', hiOpacity: 0.8,
    });
    const g = h.clip(d);
    h.path('M1.9,-3.1 Q1.5,-2.0 .6,-1.3', { stroke: 'l', w: 0.8, opacity: 0.7 }, g);
    h.circ(-.75, -4.55, 0.17, { fill: '#fff', stroke: 'n', opacity: 0.8 });
    h.path(sparkle(2.4, -5.5, 0.5), { fill: GOLD, w: 0.6 });
    h.path(sparkle(3.2, -4.3, 0.3), { fill: GOLD, w: 0.5 });
    h.path(sparkle(2.8, -2.4, 0.24), { fill: GOLD, w: 0.45 });
  },
  Flower: h => {
    bar(h, 'M0,1 C-.4,-1.6 .3,-3.4 0,-5.2', GREEN, 1.0, undefined, 1.2);
    const leaf = (d: string, vein: string) => {
      h.blob(d, { fill: GREEN, rim: [0.06, 0.12], shadeColor: GREEN_D, w: 0.9 });
      h.path(vein, { stroke: GREEN_D, w: 0.5 });
    };
    leaf('M-.1,-1.9 C-.9,-1.8 -1.9,-2.3 -2.1,-3.4 C-1.0,-3.4 -.2,-2.9 -.1,-1.9Z', 'M-.2,-2.1 Q-1.0,-2.5 -1.7,-3.2');
    leaf('M.1,-3.1 C.8,-3.2 1.6,-3.8 1.7,-4.6 C.8,-4.5 .2,-4.0 .1,-3.1Z', 'M.2,-3.3 Q.9,-3.7 1.4,-4.4');
    const g = h.group('translate(0,-6.1)');
    const petal = 'M0,-.2 C-.7,-.4 -.9,-1.3 -.42,-1.6 Q0,-1.82 .42,-1.6 C.9,-1.3 .7,-.4 0,-.2Z';
    for (let i = 0; i < 6; i++) {
      const pg = h.group(`rotate(${i * 60 + 30})`, g);
      h.blob(petal, { shade: E(0, -.3, .55, .45), shadeColor: 'd', hi: 'M-.4,-1.3 Q-.2,-1.6 .1,-1.62 Q-.18,-1.5 -.3,-1.2Z', hiOpacity: 0.6, w: 0.9 }, pg);
      h.path('M0,-.7 L0,-1.25', { stroke: 'd', w: 0.45, opacity: 0.8 }, pg);
    }
    h.blob(E(0, 0, .62), { fill: GOLD, rim: [0.08, 0.1], shadeColor: GOLD_D, w: 0.9 }, g);
    h.path(E(0, 0, .4), { stroke: GOLD_D, w: 0.4 }, g);
    [[-0.2, -0.15], [0.18, -0.2], [0.02, 0.18], [-0.24, 0.16], [0.26, 0.12]].forEach(([x, y]) => h.circ(x, y, 0.07, { fill: GOLD_DD, stroke: 'n' }, g));
    h.circ(-.22, -.3, 0.09, { fill: '#fff', stroke: 'n', opacity: 0.7 }, g);
  },
  Flag: h => {
    bar(h, 'M0,1.5 L0,-8', WOOD, 1.0);
    h.path('M-.18,1.2 L-.18,-7.7', { stroke: '#c99a6a', w: 0.35 });
    const f = 'M.1,-7.9 C1.6,-8.6 2.9,-7.2 4.7,-7.8 L4.7,-4.8 C2.9,-4.2 1.6,-5.6 .1,-4.9Z';
    h.blob(f, {
      shade: 'M2.2,-9 C2.9,-7.6 3.0,-6 2.6,-4 L1.6,-4 C2.1,-6 2.0,-7.6 1.4,-9Z M4.3,-8.5 C4.5,-7 4.5,-5.8 4.3,-4.4 L5,-4.4 L5,-8.5Z',
      hi: 'M.1,-7.9 C1.6,-8.6 2.9,-7.2 4.7,-7.8 L4.7,-7.5 C2.9,-6.9 1.6,-8.3 .1,-7.6Z', hiOpacity: 0.45,
    });
    const g = h.clip(f);
    h.path('M3.2,-8.4 C3.6,-7 3.6,-5.8 3.3,-4.2', { stroke: 'l', w: 0.7, opacity: 0.55 }, g);
    h.path(star(2.4, -6.4, 0.95), { fill: '#fff', w: 0.7 });
    // string tied to the pole
    h.path('M-.35,-7.6 L.35,-7.75 M-.35,-5.1 L.35,-5.25', { stroke: '#fff', w: 0.9 });
    h.path('M-.35,-7.6 L.35,-7.75 M-.35,-5.1 L.35,-5.25', { stroke: 'k', w: 0.35 });
    h.blob(E(0, -8.35, .48), { fill: GOLD, rim: [0.06, 0.08], shadeColor: GOLD_D, hi: E(-.14, -8.5, .13, .1), hiOpacity: 0.85, w: 0.9 });
  },
  Umbrella: h => {
    const sh = 'M0,-7.6 L0,.4 Q0,1.5 -.85,1.5 Q-1.5,1.5 -1.5,.75';
    bar(h, sh, WOOD, 1.1, undefined, 1.5);
    h.path('M-.2,-6.8 L-.2,.3', { stroke: '#c99a6a', w: 0.35 });
    h.path('M-.25,.9 Q-.6,1.25 -1.0,1.25', { stroke: '#c99a6a', w: 0.35 });
    const top = 'M-5,-7 Q-5,-12.1 0,-12.1 Q5,-12.1 5,-7 Q3.75,-8 2.5,-7 Q1.25,-8 0,-7 Q-1.25,-8 -2.5,-7 Q-3.75,-8 -5,-7Z';
    h.path(top, { fill: 'c', stroke: 'n' });
    const g = h.clip(top);
    h.path('M0,-12.1 Q-1.6,-10 -2.5,-6.8 L-5.2,-6.8 L-5.2,-12.5Z', { fill: 'l', stroke: 'n', opacity: 0.55 }, g);
    h.path('M0,-12.1 Q1.6,-10 2.5,-6.8 L5.2,-6.8 L5.2,-12.5Z', { fill: 'd', stroke: 'n' }, g);
    // shadow of the sagging rim
    h.path('M-5,-7 Q-3.75,-8 -2.5,-7 Q-1.25,-8 0,-7 Q1.25,-8 2.5,-7 Q3.75,-8 5,-7 L5,-7.5 Q3.75,-8.5 2.5,-7.5 Q1.25,-8.5 0,-7.5 Q-1.25,-8.5 -2.5,-7.5 Q-3.75,-8.5 -5,-7.5Z', { fill: 'dd', stroke: 'n', opacity: 0.35 }, g);
    h.path('M-4,-8.6 Q-4.1,-10.6 -2.4,-11.5', { stroke: '#fff', w: 1.4, opacity: 0.6 }, g);
    h.path('M-1.3,-10.9 Q-1.0,-11.6 -.4,-11.8', { stroke: '#fff', w: 0.8, opacity: 0.5 }, g);
    h.path(top, {});
    h.path('M0,-12.1 Q-1.6,-10 -2.5,-7 M0,-12.1 Q1.6,-10 2.5,-7', { stroke: 'k', w: 0.8 });
    // rib tips
    [-5, -2.5, 2.5, 5].forEach(x => h.circ(x, -7, 0.2, { fill: SILVER, w: 0.6 }));
    h.path('M0,-12.1 L0,-12.9', { stroke: 'k', w: 2.2 });
    h.circ(0, -13.0, 0.3, { fill: GOLD, w: 0.8 });
  },
  Mug: h => {
    const hd = 'M1.4,-2.4 Q2.8,-2.4 2.8,-1.3 Q2.8,-.2 1.4,-.2';
    bar(h, hd, 'c', 1.2, undefined, 1.6);
    h.path('M1.6,-2.15 Q2.45,-2.1 2.5,-1.5', { stroke: 'l', w: 0.4, opacity: 0.8 });
    const cup = 'M-1.55,-3.1 L1.55,-3.1 L1.45,-.2 Q1.4,.3 .9,.3 L-.9,.3 Q-1.4,.3 -1.45,-.2Z';
    h.blob(cup, {
      shade: 'M.9,-3.4 Q1.0,-1.6 .8,.6 L2,.6 L2,-3.4Z M-2,-.2 L2,-.2 L2,.6 L-2,.6Z',
      hi: 'M-1.2,-2.7 L-.85,-2.7 L-.9,-.4 L-1.15,-.4Z', hiOpacity: 0.45,
    });
    h.path(heart(-.05, -1.45, 1.0), { fill: '#fff', w: 0.7 });
    h.blob(E(0, -3.1, 1.55, .32), { fill: 'm', w: 0.9 });
    h.blob(E(0, -3.06, 1.28, .22), { fill: '#6b4226', w: 0 });
    h.path(E(-.35, -3.1, .4, .07), { fill: '#a87850', stroke: 'n', opacity: 0.8 });
    h.path('M-.6,-3.9 Q-.2,-4.5 -.6,-5.1 Q-1.0,-5.7 -.6,-6.2 M.6,-3.9 Q1.0,-4.4 .6,-4.9 Q.2,-5.3 .55,-5.7', { stroke: '#c4ccd6', w: 1.0, opacity: 0.85 });
  },
  Smartphone: h => {
    const body = RR(-1.25, -4.25, 2.5, 4.1, 0.45);
    // side button
    h.blob(RR(1.15, -3.6, .3, .8, .1), { fill: 'd', w: 0.6 });
    h.blob(RR(-1.45, -3.7, .3, .5, .1), { fill: 'd', w: 0.6 });
    h.blob(body, { rim: [0.12, 0.14], hi: 'M-1.05,-4.0 L-.95,-4.05 L-.95,-.5 L-1.05,-.55Z', hiOpacity: 0.6 });
    const scr = RR(-1.0, -3.95, 2.0, 3.5, 0.2);
    h.path(scr, { fill: '#1f2a3d', stroke: 'n' });
    const g = h.clip(scr);
    h.path('M-1,-3.95 L1,-3.95 L1,-.45 L-1,-.45Z', { fill: '#2c3d5c', stroke: 'n' }, g);
    h.path('M-1,-1.6 Q0,-2.1 1,-1.4 L1,-.4 L-1,-.4Z', { fill: '#3a5683', stroke: 'n' }, g);
    // status bar
    h.path('M-.75,-3.68 H-.35 M.45,-3.68 H.78', { stroke: '#fff', w: 0.4, opacity: 0.7 }, g);
    [['#ff7a59', -0.55, -3.05], ['#4a7bd0', 0.05, -3.05], [GOLD, 0.55, -3.05], [GREEN, -0.55, -2.4], ['#ff5c8a', 0.05, -2.4], ['#9b6bd6', 0.55, -2.4]].forEach(([c, x, y]) => {
      h.path(RR(+x - 0.22, +y - 0.22, 0.44, 0.44, 0.12), { fill: c as string, stroke: 'n' }, g);
      h.path(RR(+x - 0.18, +y - 0.2, 0.36, 0.14, 0.07), { fill: '#fff', stroke: 'n', opacity: 0.35 }, g);
    });
    h.path(RR(-.75, -1.05, 1.5, .4, .2), { fill: '#fff', stroke: 'n', opacity: 0.18 }, g);
    h.path('M-1,-1.4 L1,-3.2 L1,-2.4 L-1,-.6Z', { fill: '#fff', stroke: 'n', opacity: 0.12 }, g);
    h.path(scr, { stroke: 'k', w: 0.6 });
    h.path('M-.3,-4.1 H.3', { stroke: 'dd', w: 0.9 });
    h.circ(.55, -4.1, 0.08, { fill: 'dd', stroke: 'n' });
    h.path('M-.4,-.28 H.4', { stroke: 'd', w: 0.9 });
  },
  Cane: h => {
    const stick = 'M-.28,1.5 L-.28,-5.0 L.28,-5.0 L.28,1.5 Q0,1.7 -.28,1.5Z';
    h.path(stick, { fill: '#fff', stroke: 'n' });
    const g = h.clip(stick);
    for (let y = 1.6; y > -5.4; y -= 0.9) h.path(`M-1,${f2(y)} L1,${f2(y - 0.6)} L1,${f2(y - 0.25)} L-1,${f2(y + 0.35)}Z`, { fill: 'c', stroke: 'n' }, g);
    h.path('M.08,-5.2 L.08,1.8 L.4,1.8 L.4,-5.2Z', { fill: '#000', opacity: 0.12, stroke: 'n' }, g);
    h.path(stick, {});
    h.blob(E(0, 1.55, .36, .24), { fill: GOLD, rim: [0.03, 0.05], shadeColor: GOLD_D, w: 0.8 });
    // ribbon under the star
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M0,-4.9 C-.4,-5.5 -1.3,-5.5 -1.25,-4.9 C-1.2,-4.4 -.4,-4.6 0,-4.9Z'), { fill: 'c', rim: [sx * 0.06, 0.08], w: 0.8 }));
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M-.05,-4.85 L-.55,-3.9 L-.3,-3.95 L-.2,-3.7 L.05,-4.8Z'), { fill: 'd', w: 0.7 }));
    const s = star(0, -6.7, 2.0);
    h.blob(s, {
      fill: GOLD, shade: 'M0,-6.7 L3,-6.7 L3,-3 L0,-3Z M0,-6.7 L-3,-3 L0,-3Z', shadeColor: GOLD_D,
      hi: 'M-.2,-8.2 L.0,-8.5 L.1,-7.8 Z', hiOpacity: 0.9,
    });
    h.path(star(0, -6.7, 0.75), { fill: '#fff4b0', stroke: 'n', opacity: 0.8 });
    h.blob(E(0, -4.85, .28), { fill: 'c', rim: [0.03, 0.04], w: 0.8 });
    h.path(sparkle(2.0, -8.8, 0.5), { fill: GOLD, w: 0.6 });
    h.path(sparkle(-2.1, -8.2, 0.32), { fill: GOLD, w: 0.5 });
    h.path(sparkle(2.4, -5.0, 0.28), { fill: GOLD, w: 0.5 });
  },
  Present: h => {
    const box = RR(-2, -3.7, 4, 3.5, 0.2);
    h.blob(box, { rim: [0.25, 0.25], shade: 'M1.0,-4 L2.2,-4 L2.2,0 L1.0,0Z' });
    const bg = h.clip(box);
    [[-1.4, -2.9], [-1.0, -1.4], [-1.5, -.6], [1.0, -2.8], [1.5, -1.8], [1.1, -.8], [-1.55, -2.1]].forEach(([x, y]) => h.circ(x, y, 0.2, { fill: 'l', stroke: 'n', opacity: 0.75 }, bg));
    h.path('M-2.1,-3.5 L2.1,-3.5 L2.1,-3.1 L-2.1,-3.1Z', { fill: 'dd', stroke: 'n', opacity: 0.35 }, bg);
    h.path(box, {});
    h.path('M-.36,-3.7 L.36,-3.7 L.36,-.2 L-.36,-.2Z', { fill: GOLD, w: 0.8 });
    h.path('M.1,-3.7 L.36,-3.7 L.36,-.2 L.1,-.2Z', { fill: GOLD_D, stroke: 'n' });
    h.blob(RR(-2.25, -4.55, 4.5, 1.05, 0.2), { rim: [0.0, 0.18], shade: 'M1.0,-4.7 L2.4,-4.7 L2.4,-3.4 L1.0,-3.4Z', hi: RR(-2.0, -4.4, 2.8, 0.18, 0.09), hiOpacity: 0.45 });
    h.path('M-.36,-4.55 L.36,-4.55 L.36,-3.5 L-.36,-3.5Z', { fill: GOLD, w: 0.8 });
    h.path('M.1,-4.55 L.36,-4.55 L.36,-3.5 L.1,-3.5Z', { fill: GOLD_D, stroke: 'n' });
    // ribbon knot and tails
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M-.1,-4.6 C-.5,-4.2 -.8,-3.8 -1.05,-3.3 L-.7,-3.45 L-.55,-3.1 C-.4,-3.6 -.2,-4.1 .05,-4.5Z'), { fill: GOLD, rim: [sx * 0.05, 0.06], shadeColor: GOLD_D, w: 0.8 }));
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M0,-4.55 C-.6,-5.9 -2.0,-6.0 -1.9,-5.1 C-1.85,-4.6 -.9,-4.5 0,-4.55Z'), {
      fill: GOLD, rim: [sx * 0.1, 0.12], shadeColor: GOLD_D, w: 0.9,
    }));
    [-1, 1].forEach(sx => h.path(mx(sx, 'M-.3,-4.75 Q-.9,-5.25 -1.45,-5.15'), { stroke: GOLD_DD, w: 0.45 }));
    h.blob(E(0, -4.6, .42, .34), { fill: GOLD, rim: [0.05, 0.08], shadeColor: GOLD_D, hi: E(-.12, -4.72, .12, .08), hiOpacity: 0.8, w: 0.9 });
  },
  'Ice cream': h => {
    const cone = 'M-1.25,-1.9 L1.25,-1.9 L.1,1.7 Q0,1.86 -.1,1.7Z';
    h.path(cone, { fill: '#e8b46a', stroke: 'n' });
    const g = h.clip(cone);
    for (let i = -3; i <= 3; i++) h.path(`M${f2(i * 0.55 - 1.5)},-2 L${f2(i * 0.55 + 1.5)},2 M${f2(i * 0.55 + 1.5)},-2 L${f2(i * 0.55 - 1.5)},2`, { stroke: '#b8823a', w: 0.6 }, g);
    h.path('M.2,-2 L1.4,-2 L.1,2Z', { fill: '#b8823a', opacity: 0.35, stroke: 'n' }, g);
    h.path('M-.9,-1.6 L-.75,-1.6 L-.1,1.2Z', { fill: '#fff', opacity: 0.35, stroke: 'n' }, g);
    h.path(cone, {});
    // cone rim
    h.blob(RR(-1.42, -2.15, 2.84, .5, .2), { fill: '#f0c47e', rim: [0, 0.1], shadeColor: '#c48f45', w: 0.85 });
    const scoop = 'M-1.45,-1.9 C-1.8,-2.4 -1.6,-4.1 0,-4.15 C1.6,-4.1 1.8,-2.4 1.45,-1.9 Q1.1,-1.6 .8,-1.95 Q.5,-1.45 .1,-1.85 Q-.3,-1.55 -.6,-1.9 Q-1.0,-1.6 -1.45,-1.9Z';
    h.blob(scoop, {
      fill: 'l', rim: [0.16, 0.18], shadeColor: 'm',
      hi: 'M-1.1,-2.8 C-1.1,-3.4 -.7,-3.75 -.2,-3.8 C-.6,-3.6 -.85,-3.3 -.85,-2.8Z', hiOpacity: 0.75,
    });
    // melted drip
    h.blob('M.75,-1.95 Q.85,-1.2 .95,-1.0 Q1.1,-.75 1.25,-1.0 Q1.3,-1.4 1.35,-1.9Z', { fill: 'l', rim: [0.06, 0.06], shadeColor: 'm', w: 0.8 });
    [[-0.6, -2.6], [0.4, -3.1], [0.8, -2.4], [-0.1, -2.3], [-.4, -3.4], [.95, -3.0]].forEach(([x, y], i) => h.path(`M${x},${y} l${i % 2 ? 0.18 : -0.1},.14`, { stroke: ['#ff7a59', '#4a7bd0', GREEN, GOLD_D, '#9b6bd6', '#fff'][i], w: 1.2 }));
    h.path('M.2,-4.1 Q.3,-4.9 .9,-5.2', { stroke: 'k', w: 0.8 });
    h.blob(E(.2, -4.3, .4), { fill: BERRY, rim: [0.05, 0.06], shadeColor: BERRY_D, hi: E(.06, -4.44, .11, .08), hiOpacity: 0.85 });
  },
  Microphone: h => {
    const grip = 'M-.5,-1.6 L.5,-1.6 L.32,1.4 Q0,1.6 -.32,1.4Z';
    h.blob(grip, { fill: DARK, shade: 'M.1,-2 L.6,-2 L.5,2 L.0,2Z', shadeColor: DARK_D, hi: 'M-.34,-1.4 L-.2,-1.4 L-.14,1.1 L-.24,1.1Z', hiOpacity: 0.3 });
    // switch
    h.blob(RR(-.16, -.9, .32, .55, .1), { fill: '#4b505c', hi: RR(-.1, -.85, .1, .2, .05), hiOpacity: 0.5, w: 0.6 });
    h.path('M-.36,1.0 H.36', { stroke: '#4b505c', w: 0.5 });
    // customizable band
    h.blob(RR(-.62, -2.1, 1.24, .6, .14), { rim: [0.04, 0.08], hi: RR(-.5, -2.0, .4, .1, .05), hiOpacity: 0.6 });
    const head = E(0, -3.1, 1.15, 1.12);
    h.path(head, { fill: SILVER, stroke: 'n' });
    const g = h.clip(head);
    for (let v = -1.2; v <= 1.2; v += 0.3) {
      h.path(`M${f2(v)},-4.4 L${f2(v + 1.6)},-1.8 M${f2(v)},-4.4 L${f2(v - 1.6)},-1.8`, { stroke: SILVER_D, w: 0.45 }, g);
    }
    h.path('M.4,-4.4 Q1.2,-3.1 .4,-1.8 L1.4,-1.8 L1.4,-4.4Z', { fill: '#000', opacity: 0.18, stroke: 'n' }, g);
    h.path(E(-.45, -3.6, .32, .22), { fill: '#fff', stroke: 'n', opacity: 0.75 }, g);
    h.path(head, {});
    h.path('M-1.1,-2.8 Q0,-2.45 1.1,-2.8', { stroke: SILVER_D, w: 0.9 });
    h.path('M-1.12,-3.2 Q0,-2.85 1.12,-3.2', { stroke: '#fff', w: 0.4, opacity: 0.7 });
  },
  Book: h => {
    // cover (slightly visible below the pages)
    h.blob('M0,-.3 L-3.35,-.95 L-3.35,-5.0 L-3.0,-5.1 L-3.0,-1.5 Q-1.4,-1.5 0,-.95 Q1.4,-1.5 3.0,-1.5 L3.0,-5.1 L3.35,-5.0 L3.35,-.95Z', { fill: 'c', shade: 'M0,-6 L3.5,-6 L3.5,0 L0,0Z', w: 0.9 });
    // page stack
    h.blob('M0,-.95 Q-1.4,-1.5 -3.0,-1.5 L-3.0,-1.25 Q-1.4,-1.25 0,-.7 Q1.4,-1.25 3.0,-1.25 L3.0,-1.5 Q1.4,-1.5 0,-.95Z', { fill: WHITE_D, w: 0.6 });
    const pageL = 'M0,-.95 Q-1.4,-1.5 -3.0,-1.5 L-3.0,-5.1 Q-1.4,-5.1 0,-4.6Z', pageR = mx(-1, pageL);
    h.blob(pageL, { fill: '#fff', shade: 'M-.6,-5 L0,-5 L0,-.8 L-.6,-.8Z', shadeColor: WHITE_D, w: 0.9 });
    h.blob(pageR, { fill: '#fff', shade: 'M.0,-5 L.5,-5 L.5,-.8 L0,-.8Z', shadeColor: WHITE_D, w: 0.9 });
    // text on the left, picture and text on the right
    [0, 1, 2, 3].forEach(i => h.path(`M-.5,${f2(-4.1 + i * 0.7)} Q-1.5,${f2(-4.45 + i * 0.66)} -2.5,${f2(-4.5 + i * 0.66)}`, { stroke: WHITE_DD, w: 0.6 }));
    h.blob('M.6,-4.05 Q1.5,-4.4 2.5,-4.4 L2.5,-2.85 Q1.5,-2.85 .6,-2.5Z', { fill: 'l', w: 0.6 });
    h.path('M.7,-2.65 L1.3,-3.3 L1.7,-2.95 L2.1,-3.4 L2.45,-3.0', { stroke: 'd', w: 0.55 });
    h.circ(2.05, -3.9, 0.18, { fill: GOLD, stroke: 'n' });
    [0, 1].forEach(i => h.path(`M.5,${f2(-2.0 + i * 0.6)} Q1.5,${f2(-2.32 + i * 0.6)} 2.5,${f2(-2.36 + i * 0.6)}`, { stroke: WHITE_DD, w: 0.6 }));
    h.path('M0,-.95 L0,-4.6', { stroke: 'k', w: 0.9 });
    h.blob('M.9,-4.8 L1.4,-4.95 L1.4,-6.0 L1.15,-5.75 L.9,-6.0Z', { fill: BERRY, shade: 'M1.15,-6.1 L1.5,-6.1 L1.5,-4.8 L1.15,-4.8Z', shadeColor: BERRY_D, w: 0.7 });
  },
  'Rice ball': h => {
    const rice = 'M0,-5 Q.7,-5 2.1,-2.3 Q2.7,-.6 0,-.6 Q-2.7,-.6 -2.1,-2.3 Q-.7,-5 0,-5Z';
    h.blob(rice, { fill: '#fff', rim: [0.22, 0.24], shadeColor: WHITE_D, hi: 'M-1.4,-2.7 Q-.9,-3.8 -.35,-4.4 Q-.7,-3.6 -1.1,-2.6Z', hiOpacity: 0.9 });
    // rice grains
    [[-0.9, -3.2, 20], [0.5, -3.9, -30], [1.0, -2.9, 60], [-1.5, -2.0, -40], [0.1, -4.4, 80], [1.6, -1.5, 10], [-.3, -3.5, -70], [1.4, -2.2, 40], [-1.8, -1.2, 70], [.4, -2.6, 0]].forEach(([x, y, r]) => h.ellipse(x, y, 0.16, 0.08, { fill: 'n', stroke: WHITE_DD, w: 0.5, rot: r }));
    // pickled plum peeking out on top
    h.blob(E(0, -3.75, .42, .34), { fill: '#d8445a', rim: [0.05, 0.06], shadeColor: '#a52c40', hi: E(-.13, -3.88, .1, .07), hiOpacity: 0.8, w: 0.8 });
    const nori = 'M-1.05,-2.3 L1.05,-2.3 L1.1,-.58 Q0,-.5 -1.1,-.58Z';
    h.blob(nori, { fill: '#26332a', shade: 'M.6,-2.4 L1.2,-2.4 L1.2,-.4 L.6,-.4Z', shadeColor: '#1b251e', hi: 'M-.85,-2.2 L-.6,-2.2 L-.66,-.75 L-.88,-.75Z', hiOpacity: 0.2 });
    const ng = h.clip(nori);
    for (let x = -1.0; x < 1.2; x += 0.42) h.path(`M${f2(x)},-2.4 L${f2(x + 0.15)},-.4`, { stroke: '#3a4c40', w: 0.4 }, ng);
  },
  'Magnifying glass': h => {
    const g = h.group('rotate(18)');
    const handle = RR(-.42, -2.6, .84, 3.6, .38);
    h.blob(handle, { fill: WOOD, rim: [0.08, 0.1], shadeColor: WOOD_D, hi: RR(-.3, -2.4, .16, 3.0, .08), hiOpacity: 0.35 }, g);
    const hg = h.clip(handle, g);
    h.path('M-.05,-2.3 Q.15,-1.2 -.05,0 Q-.2,.5 0,.9 M.22,-1.9 Q.3,-1.3 .2,-.7', { stroke: WOOD_D, w: 0.4 }, hg);
    h.blob(RR(-.5, -3.0, 1.0, .5, .12), { fill: SILVER, shadeColor: SILVER_D, rim: [0.04, 0.06], hi: RR(-.4, -2.92, .5, .1, .05), hiOpacity: 0.8, w: 0.85 }, g);
    h.path('M-.5,-2.75 H.5', { stroke: SILVER_D, w: 0.4 }, g);
    const lens = E(0, -5.0, 1.75);
    h.path(lens, { fill: '#dff1ff', stroke: 'n', opacity: 0.8 }, g);
    const lg = h.clip(lens, g);
    h.path(E(.5, -4.6, 1.5), { fill: '#b9dcf5', stroke: 'n', opacity: 0.6 }, lg);
    h.path('M-1.2,-5.4 L-.2,-6.5 L.25,-6.3 L-.8,-5.1Z M-.5,-4.4 L.8,-5.9 L1.0,-5.7 L-.3,-4.2Z', { fill: '#fff', stroke: 'n', opacity: 0.85 }, lg);
    h.circ(0, -5.0, 1.75, { stroke: 'k', w: 3.4 }, g);
    h.circ(0, -5.0, 1.75, { stroke: 'c', w: 2.0 }, g);
    h.path('M.9,-3.6 Q1.6,-4.1 1.7,-5.0', { stroke: 'd', w: 1.0 }, g);
    h.circ(0, -5.0, 1.47, { stroke: 'k', w: 0.45 }, g);
    h.path('M-1.3,-5.9 Q-.9,-6.6 -.2,-6.72', { stroke: '#fff', w: 0.7, opacity: 0.65 }, g);
  },
  Sword: h => {
    const blade = 'M-.42,-2.2 L-.42,-8.6 L0,-9.5 L.42,-8.6 L.42,-2.2Z';
    h.blob(blade, { fill: SILVER, shadeColor: SILVER_D, shade: 'M0,-9.6 L0,-2 L.6,-2 L.6,-9.6Z', hi: 'M-.28,-2.6 L-.28,-8.4 L-.16,-8.6 L-.16,-2.6Z', hiOpacity: 0.85 });
    // blood groove (fuller)
    h.path('M0,-2.5 L0,-8.3', { stroke: SILVER_D, w: 0.9 });
    h.path('M-.08,-2.5 L-.08,-8.2', { stroke: '#fff', w: 0.3, opacity: 0.8 });
    h.path(sparkle(-.2, -7.6, 0.45), { fill: '#fff', stroke: 'n' });
    // guard (ends curve slightly)
    const guard = 'M-1.75,-2.95 Q-1.5,-2.5 -1.0,-2.55 L1.0,-2.55 Q1.5,-2.5 1.75,-2.95 Q1.8,-2.1 1.2,-1.95 L-1.2,-1.95 Q-1.8,-2.1 -1.75,-2.95Z';
    h.blob(guard, { fill: GOLD, rim: [0.06, 0.12], shadeColor: GOLD_D, hi: RR(-1.1, -2.45, 2.0, .14, .07), hiOpacity: 0.65 });
    const grip = RR(-.32, -1.95, .64, 2.55, .16);
    h.blob(grip, { shade: 'M.05,-2.2 L.5,-2.2 L.5,.8 L.05,.8Z' });
    const gg = h.clip(grip);
    for (let y = -1.8; y < .6; y += 0.42) h.path(`M-.4,${f2(y + 0.18)} L.4,${f2(y - 0.1)}`, { stroke: 'dd', w: 0.6 }, gg);
    h.path(grip, {});
    h.blob(E(0, .86, .42), { fill: GOLD, rim: [0.05, 0.07], shadeColor: GOLD_D, hi: E(-.12, .74, .11, .08), hiOpacity: 0.85 });
    h.blob(E(0, -2.25, .24), { rim: [0.02, 0.04], hi: E(-.06, -2.32, .07), hiOpacity: 0.9, w: 0.8 });
  },
  'Glow stick': h => {
    // the glowing part's color is customizable
    const light = RR(-.46, -7.6, .92, 6.2, .46);
    h.path(RR(-1.35, -8.5, 2.7, 8.0, 1.35), { fill: 'l', stroke: 'n', opacity: 0.25 });
    h.path(RR(-.95, -8.1, 1.9, 7.2, .95), { fill: 'l', stroke: 'n', opacity: 0.45 });
    h.blob(light, { fill: 'm', shade: 'M.1,-8 L.6,-8 L.6,-1.3 L.1,-1.3Z', shadeColor: 'c', hi: RR(-.3, -7.3, .22, 5.4, .11), hiOpacity: 0.9 });
    const lg = h.clip(light);
    h.path('M-.5,-6.0 Q0,-5.8 .5,-6.0 M-.5,-4.3 Q0,-4.1 .5,-4.3 M-.5,-2.6 Q0,-2.4 .5,-2.6', { stroke: '#fff', w: 0.35, opacity: 0.55 }, lg);
    h.blob(RR(-.52, -1.6, 1.04, .42, .12), { fill: SILVER, shadeColor: SILVER_D, shade: 'M.15,-1.7 L.6,-1.7 L.6,-1.1 L.15,-1.1Z', w: 0.8 });
    h.blob(RR(-.44, -1.2, .88, 2.6, .2), { fill: DARK, shade: 'M.1,-1.3 L.6,-1.3 L.6,1.5 L.1,1.5Z', shadeColor: DARK_D, hi: RR(-.3, -1.0, .14, 2.1, .07), hiOpacity: 0.25 });
    h.path('M-.44,.9 H.44', { stroke: '#4b505c', w: 0.6 });
    h.blob(E(0, -.3, .2), { fill: 'c', hi: E(-.06, -.36, .06), hiOpacity: 0.8, w: 0.6 });
    [[-1.3, -8.2, .36], [1.25, -6.6, .26], [-1.05, -4.8, .2], [1.35, -9.0, .18]].forEach(([x, y, r]) => h.path(sparkle(x, y, r), { fill: 'l', w: 0.5 }));
  },
  Juice: h => {
    const cup = 'M-1.45,-4.1 L1.45,-4.1 L1.12,.36 Q1.06,.72 .74,.72 L-.74,.72 Q-1.06,.72 -1.12,.36Z';
    h.path(cup, { fill: '#f4fbff', stroke: 'n' });
    const g = h.clip(cup);
    h.path('M-2,-3.0 Q-1,-3.2 0,-3.0 Q1,-2.8 2,-3.0 L2,1 L-2,1Z', { fill: 'c', stroke: 'n' }, g);
    h.path('M-2,-3.0 Q-1,-3.2 0,-3.0 Q1,-2.8 2,-3.0 L2,-2.75 Q1,-2.55 0,-2.75 Q-1,-2.95 -2,-2.75Z', { fill: 'l', stroke: 'n', opacity: 0.7 }, g);
    h.path('M.5,-3.2 L1.0,-3.2 L.8,1 L.2,1Z', { fill: 'd', stroke: 'n', opacity: 0.5 }, g);
    // ice
    h.path('M-.95,-3.25 L-.15,-3.45 L0,-2.65 L-.8,-2.45Z', { fill: '#fff', stroke: 'l', w: 0.5, opacity: 0.75 }, g);
    h.path('M.15,-3.15 L.85,-3.0 L.75,-2.3 L.05,-2.45Z', { fill: '#fff', stroke: 'l', w: 0.5, opacity: 0.6 }, g);
    [[-.5, -1.6, .2], [.2, -.6, .14], [-.1, -2.0, .12], [.5, -1.3, .1]].forEach(([x, y, r]) => h.circ(x, y, r, { fill: '#fff', stroke: 'n', opacity: 0.55 }, g));
    h.path('M-1.12,-3.8 L-.9,.2', { stroke: '#fff', w: 1.3, opacity: 0.8 }, g);
    h.path(cup, {});
    // water droplets
    [[1.05, -1.9], [-.95, -.6]].forEach(([x, y]) => h.path(`M${x},${f2(y - 0.2)} Q${f2(x + 0.13)},${y} ${x},${f2(y + 0.1)} Q${f2(x - 0.13)},${y} ${x},${f2(y - 0.2)}Z`, { fill: '#fff', w: 0.45 }));
    bar(h, 'M.3,-4.2 L.7,-6.2 L1.7,-6.9', '#fff', 1.2);
    h.path('M.45,-4.9 L.6,-5.6 M.85,-6.3 L1.25,-6.6', { stroke: '#ff5c8a', w: 1.2 });
    h.blob(RR(-1.6, -4.45, 3.2, .45, .2), { fill: '#fff', rim: [0, 0.08], shadeColor: WHITE_D, w: 0.9 });
    // lemon on the rim
    const lem = 'M-1.95,-4.25 A1.0,1.0 0 0 1 -.15,-4.25Z';
    h.blob('M-2.05,-4.2 A1.1,1.1 0 0 1 -.05,-4.2Z', { fill: '#f2d03b', w: 0.85 });
    h.path(lem, { fill: '#fff5a8', stroke: 'n' });
    [-60, -20, 20, 60].forEach(a => { const r = (a * Math.PI) / 180; h.path(`M-1.05,-4.25 L${f2(-1.05 + Math.sin(r) * 0.8)},${f2(-4.25 - Math.cos(r) * 0.8)}`, { stroke: '#f2d03b', w: 0.4 }); });
  },
  Donut: h => {
    const ring = `${E(0, -2.7, 2.3, 2.1)} ${E(0, -2.7, .78, .7)}`;
    evenodd(h.path(ring, { fill: '#e8b46a', stroke: 'n' }));
    evenodd(h.path(`M-2.3,-2.7 A2.3,2.1 0 0 0 2.3,-2.7 A2.3,2.2 0 0 1 -2.3,-2.7Z`, { fill: '#c98a3e', stroke: 'n' }));
    h.path('M-1.6,-1.25 Q0,-.4 1.6,-1.25', { stroke: '#f6d29a', w: 0.6, opacity: 0.8 });
    const icing = `M-2.12,-2.9 C-2.2,-4.2 -1.2,-4.62 0,-4.62 C1.2,-4.62 2.2,-4.2 2.12,-2.9 C2.0,-2.4 1.7,-2.6 1.5,-2.2 C1.3,-1.86 1.0,-2.3 .7,-2.0 C.4,-1.76 .2,-2.2 0,-2.0 C-.3,-1.76 -.5,-2.2 -.8,-2.0 C-1.1,-1.8 -1.3,-2.3 -1.55,-2.16 C-1.8,-2.0 -2.06,-2.4 -2.12,-2.9Z ${E(0, -2.75, .9, .8)}`;
    evenodd(h.path(icing, { fill: 'c', stroke: 'n' }));
    evenodd(h.path(`M1.9,-3.3 C1.9,-2.7 1.6,-2.5 1.4,-2.25 C1.2,-2.0 1.0,-2.3 .7,-2.0 C.9,-2.5 1.5,-2.6 1.9,-3.3Z`, { fill: 'd', stroke: 'n', opacity: 0.6 }));
    evenodd(h.path(`M-1.8,-3.4 C-1.7,-4.1 -1.0,-4.42 -.2,-4.44 C-.9,-4.3 -1.5,-3.9 -1.6,-3.3Z`, { fill: '#fff', stroke: 'n', opacity: 0.5 }));
    h.circ(1.0, -4.1, 0.13, { fill: '#fff', stroke: 'n', opacity: 0.6 });
    evenodd(h.path(icing, { stroke: 'k', w: 0.8 }));
    evenodd(h.path(ring, { stroke: 'k' }));
    [[-1.4, -3.6, 30, '#fff'], [-.6, -4.2, -20, GOLD], [.5, -4.2, 60, '#4a7bd0'], [1.4, -3.5, -40, '#fff'], [1.6, -2.7, 20, GREEN], [-1.7, -2.6, -60, GOLD], [-.9, -2.2, 10, '#4a7bd0'], [1.0, -2.3, 80, '#fff'], [-1.2, -4.0, 80, GREEN], [.1, -4.4, -70, '#ff7a59']].forEach(([x, y, r, c]) =>
      h.path('M-.16,0 L.16,0', { stroke: c as string, w: 1.3 }, h.group(`translate(${x},${y}) rotate(${r})`)));
  },
  'Hand fan': h => {
    bar(h, 'M0,1.4 L0,-2.6', WOOD, 1.2, undefined, 1.4);
    h.path('M-.15,1.2 L-.15,-2.2', { stroke: '#c99a6a', w: 0.35 });
    h.blob(E(0, 1.55, .32, .22), { fill: WOOD_D, w: 0.8 });
    const fan = 'M0,-2.4 C-1.6,-2.4 -2.9,-3.6 -2.9,-5.3 C-2.9,-7.1 -1.6,-8.2 0,-8.2 C1.6,-8.2 2.9,-7.1 2.9,-5.3 C2.9,-3.6 1.6,-2.4 0,-2.4Z';
    h.blob(fan, { fill: 'c', rim: [0.25, 0.3], hi: 'M-2.3,-5.6 C-2.3,-6.8 -1.5,-7.6 -.5,-7.7 C-1.3,-7.3 -1.9,-6.6 -2.0,-5.5Z', hiOpacity: 0.5 });
    const g = h.clip(fan);
    for (let a = -80; a <= 80; a += 16) { const r = (a * Math.PI) / 180; h.path(`M0,-2.6 L${f2(Math.sin(r) * 4)},${f2(-2.6 - Math.cos(r) * 6)}`, { stroke: 'd', w: 0.45, opacity: 0.55 }, g); }
    // outline
    h.path(fan, { stroke: 'm', w: 1.6 }, g);
    h.path(fan, {});
    h.path('M-.8,-2.55 Q0,-3.1 .8,-2.55', { stroke: 'k', w: 0.6 });
    h.blob(heart(0, -5.2, 2.4), { fill: '#fff', rim: [0.1, 0.12], shadeColor: WHITE_D, w: 0.9 });
    h.path('M-1.0,-5.6 Q-1.0,-6.0 -.7,-6.1', { stroke: 'l', w: 0.6, opacity: 0.9 });
  },
  Camera: h => {
    // strap fitting
    [-1, 1].forEach(sx => h.blob(mx(sx, RR(-2.55, -3.4, .4, .6, .12)), { fill: SILVER, w: 0.7 }));
    const body = RR(-2.3, -3.6, 4.6, 2.9, .45);
    h.blob(RR(-1.7, -4.15, 1.4, .7, .2), { fill: DARK, hi: RR(-1.55, -4.05, .9, .14, .07), hiOpacity: 0.3, w: 0.9 });
    h.blob(RR(1.1, -4.0, .8, .5, .15), { fill: SILVER, shadeColor: SILVER_D, rim: [0.03, 0.06], w: 0.8 });
    h.blob(body, { fill: DARK, shade: 'M-2.5,-1.5 L2.5,-1.5 L2.5,-.5 L-2.5,-.5Z', shadeColor: DARK_D, hi: RR(-2.1, -3.45, 3.8, .14, .07), hiOpacity: 0.25 });
    const band = RR(-2.3, -3.0, 4.6, 1.6, .1);
    h.blob(band, { fill: 'c', shade: 'M-2.5,-1.8 L2.5,-1.8 L2.5,-1.3 L-2.5,-1.3Z', w: 0.8 });
    const bg = h.clip(band);
    for (let x = -2.2; x < 2.4; x += 0.35) h.path(`M${f2(x)},-3 L${f2(x)},-1.4`, { stroke: 'd', w: 0.3, opacity: 0.45 }, bg);
    h.blob(E(.3, -2.15, 1.2), { fill: SILVER, shadeColor: SILVER_D, rim: [0.1, 0.12], hi: 'M-.6,-2.6 Q-.3,-3.1 .3,-3.2 Q-.2,-2.9 -.4,-2.5Z', hiOpacity: 0.8 });
    h.path(E(.3, -2.15, .98), { stroke: SILVER_D, w: 0.5 });
    h.blob(E(.3, -2.15, .78), { fill: '#24324a', shade: E(.48, -1.95, .6), shadeColor: '#18223a', w: 0.85 });
    h.path(E(.3, -2.15, .4), { fill: '#3b5177', stroke: 'n', opacity: 0.7 });
    h.path(E(.12, -2.36, .22, .16), { fill: '#fff', stroke: 'n', opacity: 0.85 });
    h.circ(.62, -1.86, 0.08, { fill: '#fff', stroke: 'n', opacity: 0.6 });
    h.blob(RR(1.25, -3.4, .7, .36, .08), { fill: '#fff7c2', hi: RR(1.3, -3.36, .3, .1, .05), hiOpacity: 0.9, w: 0.7 });
    h.blob(RR(-1.9, -3.4, .5, .3, .08), { fill: BERRY, w: 0.7 });
  },
  Pencil: h => {
    const g = h.group('rotate(-12)');
    const shaft = 'M-.58,-6.0 L.58,-6.0 L.58,.3 L-.58,.3Z';
    h.path(shaft, { fill: 'c', stroke: 'n' }, g);
    const sg = h.clip(shaft, g);
    h.path('M-.2,-6.2 L.2,-6.2 L.2,.5 L-.2,.5Z', { fill: 'm', stroke: 'n' }, sg);
    h.path('M.2,-6.2 L.6,-6.2 L.6,.5 L.2,.5Z', { fill: 'd', stroke: 'n' }, sg);
    h.path('M-.45,-5.8 L-.45,.1', { stroke: '#fff', w: 0.35, opacity: 0.5 }, sg);
    // gold lettering
    h.path('M0,-3.6 L0,-2.0 M-.1,-4.4 L-.1,-4.0', { stroke: GOLD, w: 0.4, opacity: 0.9 }, sg);
    h.path(shaft, {}, g);
    h.path('M-.2,-6.0 L-.2,.3 M.2,-6.0 L.2,.3', { stroke: 'dd', w: 0.3, opacity: 0.5 }, g);
    const tip = 'M-.58,-6.0 L0,-7.9 L.58,-6.0 Q.3,-6.16 0,-6.0 Q-.3,-6.16 -.58,-6.0Z';
    h.blob(tip, { fill: '#f2cf9a', shade: 'M0,-8 L.7,-6 L0,-6Z', shadeColor: '#d9ab6d' }, g);
    h.path('M-.22,-6.15 L-.12,-6.8 M.22,-6.1 L.14,-6.6', { stroke: '#c99a6a', w: 0.35 }, g);
    h.blob('M-.2,-7.26 L0,-7.9 L.2,-7.26 Q0,-7.32 -.2,-7.26Z', { fill: '#3a3a3a', hi: 'M-.1,-7.3 L0,-7.75 L-.02,-7.3Z', hiOpacity: 0.4, w: 0.7 }, g);
    h.blob(RR(-.62, .3, 1.24, .62, .08), { fill: SILVER, shadeColor: SILVER_D, shade: 'M.2,.2 L.7,.2 L.7,1 L.2,1Z' }, g);
    h.path('M-.62,.5 H.62 M-.62,.72 H.62', { stroke: SILVER_D, w: 0.5 }, g);
    h.blob('M-.58,.92 L.58,.92 L.58,1.4 Q.58,1.68 .3,1.68 L-.3,1.68 Q-.58,1.68 -.58,1.4Z', { fill: '#ff9fb0', rim: [0.05, 0.07], shadeColor: '#e57d92', hi: RR(-.42, 1.0, .2, .4, .1), hiOpacity: 0.5 }, g);
  },

  /* ---------- additions start here ---------- */
  Apple: h => {
    // fruit color is customizable
    const body = 'M0,-4.3 C.9,-5.0 2.6,-4.9 2.7,-3.0 C2.8,-1.2 1.6,.3 .7,.3 C.35,.3 .2,.1 0,.1 C-.2,.1 -.35,.3 -.7,.3 C-1.6,.3 -2.8,-1.2 -2.7,-3.0 C-2.6,-4.9 -.9,-5.0 0,-4.3Z';
    h.blob(body, {
      rim: [0.38, 0.36],
      hi: 'M-2.05,-3.0 C-2.1,-3.9 -1.6,-4.4 -.95,-4.45 C-1.45,-4.15 -1.75,-3.7 -1.8,-2.95Z', hiOpacity: 0.75,
    });
    const g = h.clip(body);
    h.path('M2.2,-2.0 Q1.8,-.6 .8,-.15', { stroke: 'l', w: 0.7, opacity: 0.6 }, g);
    [[-1.2, -1.6], [.9, -3.1], [-.2, -2.4], [1.5, -1.6], [-1.7, -2.6], [.4, -1.0]].forEach(([x, y]) => h.circ(x, y, 0.07, { fill: 'l', stroke: 'n', opacity: 0.8 }, g));
    h.path('M-.45,-4.22 Q0,-3.9 .45,-4.22', { stroke: 'dd', w: 0.6 });
    h.circ(-1.45, -3.75, 0.14, { fill: '#fff', stroke: 'n', opacity: 0.8 });
    bar(h, 'M0,-4.1 Q.05,-4.9 .45,-5.55', WOOD_D, 0.75, undefined, 1.0);
    h.blob('M.3,-4.95 C.8,-5.85 2.0,-6.0 2.45,-5.45 C1.95,-4.75 .9,-4.65 .3,-4.95Z', { fill: GREEN, rim: [0.05, 0.1], shadeColor: GREEN_D, hi: 'M.8,-5.3 C1.1,-5.6 1.6,-5.75 2.0,-5.6 C1.6,-5.55 1.2,-5.4 .9,-5.2Z', hiOpacity: 0.4, w: 0.85 });
    h.path('M.45,-5.0 Q1.4,-5.2 2.2,-5.45', { stroke: GREEN_D, w: 0.45 });
  },
  Banana: h => {
    const Y = '#ffdc4a', Y_D = '#e2ad1f', Y_DD = '#b98314';
    const b = 'M-.45,-.3 C-1.45,-2.8 -.85,-5.6 1.45,-7.15 L1.85,-6.85 C.6,-5.2 .3,-2.8 .55,-.3Z';
    h.blob(b, {
      fill: Y, rim: [-0.28, 0.0], shadeColor: Y_D,
      hi: 'M-.65,-1.5 C-1.0,-3.2 -.6,-4.9 .5,-6.1 C-.3,-4.9 -.6,-3.3 -.45,-1.5Z', hiOpacity: 0.6,
    });
    h.path('M.1,-.5 C-.35,-2.8 .05,-5.0 1.6,-6.95', { stroke: Y_DD, w: 0.45 });
    // brown freckles
    [[-.5, -2.6], [-.2, -4.2], [.35, -5.4], [-.45, -1.6]].forEach(([x, y]) => h.ellipse(x, y, 0.1, 0.06, { fill: '#8a5a1f', stroke: 'n', opacity: 0.8, rot: -60 }));
    // customizable sticker
    h.blob(E(-.25, -3.3, .36, .26), { fill: 'c', hi: E(-.33, -3.38, .12, .07), hiOpacity: 0.7, w: 0.65 });
    h.blob('M1.45,-7.15 L1.65,-7.5 L2.05,-7.2 L1.85,-6.85Z', { fill: '#5a4220', w: 0.8 });
    h.blob(RR(-.4, -.45, .9, 1.4, .2), { fill: '#c8a24a', shade: 'M.1,-.6 L.6,-.6 L.6,1.1 L.1,1.1Z', shadeColor: '#9b7a2c', w: 0.85 });
    h.blob(E(.05, .95, .36, .18), { fill: '#5a4220', w: 0.7 });
  },
  Burger: h => {
    // bottom bun
    h.blob('M-2.4,-1.0 L2.4,-1.0 Q2.5,.3 1.6,.4 L-1.6,.4 Q-2.5,.3 -2.4,-1.0Z', { fill: BUN, rim: [0.1, 0.18], shadeColor: BUN_D, hi: 'M-2.1,-.85 L1.6,-.85 L1.6,-.7 L-2.1,-.7Z', hiOpacity: 0.3 });
    // patty
    const patty = RR(-2.6, -1.95, 5.2, 1.05, .5);
    h.blob(patty, { fill: '#6b3f22', rim: [0.1, 0.16], shadeColor: '#4a2a15' });
    const pg = h.clip(patty);
    [[-1.8, -1.35], [-.9, -1.15], [.1, -1.3], [1.1, -1.15], [1.9, -1.35], [-.4, -1.5], [.6, -1.55]].forEach(([x, y]) => h.circ(x, y, 0.1, { fill: '#8c5a35', stroke: 'n' }, pg));
    // cheese
    h.blob('M-2.55,-2.15 L2.55,-2.15 L2.45,-1.75 L1.6,-1.75 L1.15,-1.05 L.75,-1.75 L-1.0,-1.75 L-1.5,-1.2 L-1.85,-1.75 L-2.45,-1.75Z', { fill: GOLD, rim: [0.04, 0.08], shadeColor: GOLD_D, w: 0.85 });
    // tomato
    h.blob(RR(-2.35, -2.65, 4.7, .58, .29), { fill: BERRY, rim: [0, 0.12], shadeColor: BERRY_D, hi: 'M-2.0,-2.5 L1.5,-2.5 L1.5,-2.4 L-2.0,-2.4Z', hiOpacity: 0.35, w: 0.85 });
    // lettuce
    let lt = 'M-2.85,-2.75';
    for (let i = 0; i < 8; i++) lt += ` Q${f2(-2.5 + i * 0.7)},-2.15 ${f2(-2.15 + i * 0.7)},-2.75`;
    lt += ' L2.75,-3.25 L-2.75,-3.25Z';
    h.blob(lt, { fill: '#7cc95a', rim: [0, 0.12], shadeColor: '#4f9a37', w: 0.85 });
    // top bun
    const top = 'M-2.6,-3.15 C-2.6,-5.6 2.6,-5.6 2.6,-3.15 Q2.6,-2.8 2.25,-2.8 L-2.25,-2.8 Q-2.6,-2.8 -2.6,-3.15Z';
    h.blob(top, { fill: BUN, rim: [0.3, 0.3], shadeColor: BUN_D, hi: 'M-2.0,-3.7 C-2.0,-4.5 -1.2,-4.95 -.4,-5.0 C-1.2,-4.75 -1.7,-4.3 -1.8,-3.65Z', hiOpacity: 0.5 });
    [[-1.4, -3.9, -30], [-.6, -4.55, 10], [.4, -4.0, 40], [1.3, -4.45, -20], [1.75, -3.6, 60], [-.2, -3.4, -60], [.95, -3.35, 20], [-1.8, -3.35, 50]].forEach(([x, y, r]) => h.ellipse(x, y, 0.2, 0.1, { fill: '#fff6dc', stroke: BUN_D, w: 0.35, rot: r }));
    // customizable flag pick
    h.path('M.9,-4.4 L1.15,-6.6', { stroke: 'k', w: 1.4 });
    h.path('M.9,-4.4 L1.15,-6.6', { stroke: '#f2cf9a', w: 0.6 });
    h.blob('M1.12,-6.5 L2.6,-6.05 L1.06,-5.55Z', { rim: [0.04, 0.08], w: 0.8 });
  },
  'Cake slice': h => {
    // plate (customizable)
    h.blob(E(0, .05, 3.0, .62), { rim: [0, 0.18], hi: E(-.8, -.12, 1.4, .2), hiOpacity: 0.45 });
    h.path(E(0, -.04, 2.2, .38), { stroke: 'd', w: 0.5 });
    // outer side receding into the depth (cream)
    const side = 'M1.6,-3.53 L2.3,-4.5 L2.3,-1.5 L1.6,-.53Z';
    h.blob(side, { fill: CREAM, shade: 'M1.95,-5 L2.4,-5 L2.4,0 L1.95,0Z', shadeColor: '#efe3cc' });
    // top face
    h.blob('M-2.5,-3.0 L1.6,-3.53 L2.3,-4.5Z', { fill: '#fff', rim: [0, 0.08], shadeColor: '#f0e6d4' });
    // cut face (drawn skewed diagonally)
    const cg = h.group('translate(-2.5,0) matrix(1,-0.13,0,1,0,0)');
    const face = 'M0,-3 L4.1,-3 L4.1,0 L0,0Z';
    h.path(face, { fill: SPONGE, stroke: 'n' }, cg);
    const fg = h.clip(face, cg);
    h.path('M-.1,-1.95 L4.2,-1.95 L4.2,-1.25 L-.1,-1.25Z M-.1,-3.1 L4.2,-3.1 L4.2,-2.7 L-.1,-2.7Z', { fill: CREAM, stroke: 'n' }, fg);
    [.65, 1.65, 2.65, 3.6].forEach(x => {
      h.path(`M${f2(x - 0.38)},-1.25 A.38,.42 0 0 1 ${f2(x + 0.38)},-1.25Z`, { fill: BERRY, stroke: 'n' }, fg);
      h.path(`M${f2(x - 0.2)},-1.25 A.2,.24 0 0 1 ${f2(x + 0.2)},-1.25Z`, { fill: '#ff9aaa', stroke: 'n' }, fg);
    });
    h.path('M-.1,-.4 L4.2,-.4 L4.2,0 L-.1,0Z', { fill: SPONGE_D, stroke: 'n', opacity: 0.6 }, fg);
    [[.5, -2.4], [1.3, -2.2], [2.2, -2.45], [3.1, -2.25], [3.7, -2.45], [.9, -.8], [1.9, -.7], [2.9, -.85]].forEach(([x, y]) => h.circ(x, y, 0.06, { fill: SPONGE_D, stroke: 'n' }, fg));
    h.path(face, {}, cg);
    // top cream and strawberry
    h.blob('M-.05,-3.7 C-.35,-3.95 -.1,-4.4 .3,-4.35 C.3,-4.7 .85,-4.75 .95,-4.4 C1.35,-4.45 1.5,-3.95 1.2,-3.7 Q.6,-3.45 -.05,-3.7Z', { fill: '#fff', rim: [0.05, 0.08], shadeColor: '#efe4d2', w: 0.85 });
    const sb = 'M.6,-4.2 C-.05,-4.25 -.25,-5.05 .1,-5.5 C.3,-5.7 .9,-5.7 1.1,-5.5 C1.45,-5.05 1.25,-4.25 .6,-4.2Z';
    h.blob(sb, { fill: BERRY, rim: [0.08, 0.08], shadeColor: BERRY_D, hi: 'M.15,-5.05 Q.2,-5.45 .5,-5.55 Q.3,-5.3 .3,-5.0Z', hiOpacity: 0.7, w: 0.9 });
    [[.35, -4.65], [.85, -4.7], [.6, -5.05], [.25, -5.1], [.95, -5.15]].forEach(([x, y]) => h.ellipse(x, y, 0.05, 0.08, { fill: '#ffe48a', stroke: 'n' }));
    h.blob('M.15,-5.55 L.35,-5.95 L.6,-5.65 L.85,-5.95 L1.05,-5.55 Q.6,-5.4 .15,-5.55Z', { fill: GREEN, shadeColor: GREEN_D, rim: [0, 0.05], w: 0.75 });
  },
  Trophy: h => {
    // handles
    [-1, 1].forEach(sx => {
      const d = mx(sx, 'M-1.85,-6.4 C-3.1,-6.5 -3.1,-4.4 -1.3,-4.4');
      h.path(d, { stroke: 'k', w: 2.4 });
      h.path(d, { stroke: GOLD, w: 1.0 });
      h.path(d, { stroke: GOLD_D, w: 0.35 });
    });
    const cup = 'M-2.0,-7.0 L2.0,-7.0 C2.0,-4.6 1.2,-3.6 0,-3.5 C-1.2,-3.6 -2.0,-4.6 -2.0,-7.0Z';
    h.blob(cup, {
      fill: GOLD, rim: [0.2, 0.2], shadeColor: GOLD_D, shade: 'M.9,-7.2 C1.0,-5.4 .7,-4.2 .2,-3.4 L2.2,-3.4 L2.2,-7.2Z',
      hi: 'M-1.55,-6.6 L-1.15,-6.6 C-1.1,-5.4 -.9,-4.6 -.6,-4.1 C-1.1,-4.4 -1.5,-5.2 -1.55,-6.6Z', hiOpacity: 0.75,
    });
    h.blob(E(0, -7.0, 2.0, .38), { fill: GOLD_D, w: 0.9 });
    h.path(E(0, -6.95, 1.65, .24), { fill: GOLD_DD, stroke: 'n', opacity: 0.7 });
    h.path(star(0, -5.4, .75), { fill: '#fff6c4', w: 0.6 });
    // stem
    h.blob('M-.32,-3.55 L.32,-3.55 L.45,-2.5 L-.45,-2.5Z', { fill: GOLD, shade: 'M.05,-3.6 L.6,-3.6 L.6,-2.4 L.05,-2.4Z', shadeColor: GOLD_D, w: 0.85 });
    h.blob(E(0, -3.05, .5, .24), { fill: GOLD, rim: [0, 0.06], shadeColor: GOLD_D, w: 0.8 });
    h.blob('M-1.1,-2.0 L1.1,-2.0 L.85,-2.55 L-.85,-2.55Z', { fill: GOLD, shade: 'M.3,-2.6 L1.2,-2.6 L1.2,-1.9 L.3,-1.9Z', shadeColor: GOLD_D, w: 0.85 });
    // base (customizable)
    h.blob(RR(-1.55, -2.05, 3.1, 1.95, .18), { rim: [0.15, 0.15], shade: 'M.7,-2.2 L1.7,-2.2 L1.7,0 L.7,0Z', hi: RR(-1.4, -1.95, 2.4, .14, .07), hiOpacity: 0.35 });
    h.blob(RR(-.9, -1.55, 1.8, .9, .1), { fill: GOLD, shadeColor: GOLD_D, rim: [0.05, 0.06], w: 0.7 });
    h.path('M-.55,-1.25 H.55 M-.4,-.95 H.4', { stroke: GOLD_DD, w: 0.4 });
    h.path(sparkle(2.3, -7.6, 0.45), { fill: '#fff', w: 0.55 });
    h.path(sparkle(2.4, -2.6, 0.3), { fill: GOLD, w: 0.5 });
  },
  'Soccer ball': h => {
    const cx = 0, cy = -2.6, r = 2.3;
    const ball = E(cx, cy, r);
    h.path(ball, { fill: '#fff', stroke: 'n' });
    const g = h.clip(ball);
    const vtx = (px: number, py: number, pr: number, rot: number) => [0, 1, 2, 3, 4].map(i => {
      const a = ((rot + i * 72) * Math.PI) / 180;
      return [px + Math.sin(a) * pr, py - Math.cos(a) * pr] as [number, number];
    });
    const c0 = [cx + .15, cy - .15] as const;
    const center = vtx(c0[0], c0[1], .78, 0);
    const outer = [0, 1, 2, 3, 4].map(i => {
      const a = ((i * 72) * Math.PI) / 180, d = 2.05;
      return vtx(c0[0] + Math.sin(a) * d, c0[1] - Math.cos(a) * d, .8, i * 72 + 180);
    });
    // seams: corners of the center pentagon -> inner corners of the surrounding pentagons, and the nearby corners of adjacent pentagons
    const seg = (p: [number, number], q: [number, number]) => h.path(`M${f2(p[0])},${f2(p[1])} L${f2(q[0])},${f2(q[1])}`, { stroke: '#4b5563', w: 0.55 }, g);
    outer.forEach((o, i) => {
      seg(center[i], o[0]);
      const nb = outer[(i + 1) % 5];
      let best: [[number, number], [number, number]] = [o[1], nb[1]], bd = 99;
      o.forEach(p => nb.forEach(q => { const dd = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dd < bd) { bd = dd; best = [p, q]; } }));
      seg(best[0], best[1]);
      // lines heading outward
      const far = o.reduce((m, p) => (Math.hypot(p[0] - c0[0], p[1] - c0[1]) > Math.hypot(m[0] - c0[0], m[1] - c0[1]) ? p : m));
      const dx = far[0] - c0[0], dy = far[1] - c0[1];
      seg(far, [far[0] + dx * 0.4, far[1] + dy * 0.4]);
    });
    // customizable pentagons
    [center, ...outer].forEach(v => h.path(`M${v.map(p => `${f2(p[0])},${f2(p[1])}`).join(' L')}Z`, { fill: 'c', stroke: 'k', w: 0.6 }, g));
    // sphere shading
    evenodd(h.path(`${E(cx, cy, r + 1)} ${E(cx - .5, cy - .55, r)}`, { fill: '#2b3a4d', stroke: 'n', opacity: 0.22 }, g));
    h.path(E(cx - 1.05, cy - 1.2, .5, .3), { fill: '#fff', stroke: 'n', opacity: 0.75 }, g);
    h.path(ball, {});
  },
  'Tennis racket': h => {
    const g = h.group('rotate(16)');
    // grip
    const grip = RR(-.4, -1.9, .8, 3.3, .22);
    h.blob(grip, { fill: '#f4f4f4', shade: 'M.1,-2 L.5,-2 L.5,1.5 L.1,1.5Z', shadeColor: WHITE_DD }, g);
    const gg = h.clip(grip, g);
    for (let y = -1.7; y < 1.5; y += 0.45) h.path(`M-.5,${f2(y + 0.25)} L.5,${f2(y - 0.1)}`, { stroke: WHITE_DD, w: 0.5 }, gg);
    h.path(grip, {}, g);
    h.blob(RR(-.46, 1.25, .92, .4, .12), { fill: 'd', w: 0.75 }, g);
    // throat (the V part)
    const th = 'M-.3,-1.9 L-1.05,-4.3 M.3,-1.9 L1.05,-4.3';
    h.path(th, { stroke: 'k', w: 2.4 }, g);
    h.path(th, { stroke: 'c', w: 1.0 }, g);
    // strings
    const inner = E(0, -6.4, 1.45, 1.95);
    h.path(inner, { fill: '#fff', stroke: 'n', opacity: 0.35 }, g);
    const sg = h.clip(inner, g);
    for (let x = -1.4; x <= 1.4; x += 0.35) h.path(`M${f2(x)},-8.5 L${f2(x)},-4.3`, { stroke: '#9aa6b2', w: 0.4 }, sg);
    for (let y = -8.2; y <= -4.5; y += 0.38) h.path(`M-1.6,${f2(y)} L1.6,${f2(y)}`, { stroke: '#9aa6b2', w: 0.4 }, sg);
    // frame (customizable)
    h.path(E(0, -6.4, 1.7, 2.2), { stroke: 'k', w: 3.2 }, g);
    h.path(E(0, -6.4, 1.7, 2.2), { stroke: 'c', w: 1.8 }, g);
    h.path('M1.2,-4.9 Q1.75,-5.6 1.7,-6.6', { stroke: 'd', w: 0.9 }, g);
    h.path('M-1.35,-7.4 Q-1.1,-8.3 -.3,-8.55', { stroke: 'l', w: 0.7, opacity: 0.9 }, g);
    h.path('M-1.0,-4.6 Q0,-4.1 1.0,-4.6', { stroke: 'k', w: 2.2 }, g);
    h.path('M-1.0,-4.6 Q0,-4.1 1.0,-4.6', { stroke: 'c', w: 0.9 }, g);
  },
  Megaphone: h => {
    // grip
    h.blob(RR(-.38, -2.5, .76, 2.9, .22), { fill: DARK, shade: 'M.05,-2.6 L.5,-2.6 L.5,.5 L.05,.5Z', shadeColor: DARK_D, hi: RR(-.25, -2.2, .12, 2.2, .06), hiOpacity: 0.25 });
    h.path('M-.38,-1.0 H.38 M-.38,-.4 H.38', { stroke: '#4b505c', w: 0.5 });
    // mouthpiece
    h.blob(RR(-1.75, -3.25, .9, .9, .25), { fill: DARK, hi: RR(-1.65, -3.15, .5, .15, .07), hiOpacity: 0.3, w: 0.9 });
    // barrel (customizable)
    const cone = 'M-1.0,-3.35 L2.9,-4.75 L2.9,-.85 L-1.0,-2.25Z';
    h.blob(cone, { rim: [0, 0.22], hi: 'M-.9,-3.2 L2.8,-4.55 L2.8,-4.25 L-.9,-3.0Z', hiOpacity: 0.45 });
    const cg = h.clip(cone);
    h.path('M.6,-4.2 L1.1,-4.3 L1.1,-1.2 L.6,-1.3Z', { fill: '#fff', stroke: 'n' }, cg);
    h.path('M.9,-4.2 L1.1,-4.3 L1.1,-1.2 L.9,-1.3Z', { fill: WHITE_D, stroke: 'n' }, cg);
    h.path(cone, {});
    // mouth
    h.blob(E(2.95, -2.8, .6, 2.0), { rim: [0.12, 0], shade: 'M3.3,-5 L3.8,-5 L3.8,-.5 L3.3,-.5Z' });
    h.blob(E(3.05, -2.8, .38, 1.65), { fill: '#3a2f3a', shade: E(2.85, -2.8, .35, 1.65), shadeColor: '#221b22', w: 0.8 });
    // voice
    h.path('M4.3,-4.2 Q4.8,-2.8 4.3,-1.4 M5.0,-4.8 Q5.7,-2.8 5.0,-.8', { stroke: 'k', w: 0.7 });
  },
  Flashlight: h => {
    const g = h.group('rotate(34)');
    // light (pointing away from the face)
    h.path('M-1.0,-4.5 L-2.4,-10.0 Q0,-10.8 2.4,-10.0 L1.0,-4.5Z', { fill: '#fff3a0', stroke: 'n', opacity: 0.4 }, g);
    h.path('M-.6,-4.5 L-1.3,-9.6 Q0,-10.0 1.3,-9.6 L.6,-4.5Z', { fill: '#fffbe0', stroke: 'n', opacity: 0.55 }, g);
    // body (customizable)
    const body = RR(-.6, -3.3, 1.2, 4.3, .3);
    h.blob(body, { shade: 'M.15,-3.4 L.7,-3.4 L.7,1.1 L.15,1.1Z', hi: RR(-.45, -3.1, .16, 3.8, .08), hiOpacity: 0.5 }, g);
    const bg = h.clip(body, g);
    for (let y = -.8; y < .9; y += 0.32) h.path(`M-.7,${f2(y)} H.7`, { stroke: 'dd', w: 0.45 }, bg);
    h.path(body, {}, g);
    h.blob(RR(-.25, -2.6, .5, .7, .15), { fill: DARK, hi: RR(-.18, -2.55, .14, .3, .07), hiOpacity: 0.4, w: 0.7 }, g);
    h.blob(RR(-.65, .85, 1.3, .5, .15), { fill: DARK, w: 0.85 }, g);
    // head
    h.blob('M-.62,-3.25 L-1.05,-4.45 L1.05,-4.45 L.62,-3.25Z', { fill: SILVER, shade: 'M.15,-4.6 L1.2,-4.6 L1.2,-3.1 L.15,-3.1Z', shadeColor: SILVER_D, hi: 'M-.5,-3.4 L-.8,-4.3 L-.62,-4.3 L-.36,-3.4Z', hiOpacity: 0.8 }, g);
    h.blob(E(0, -4.48, 1.05, .3), { fill: '#fff7c2', hi: E(-.35, -4.52, .3, .1), hiOpacity: 0.9, w: 0.8 }, g);
    h.path(sparkle(0, -5.1, .5), { fill: '#fff', stroke: 'n' }, g);
  },
  Broom: h => {
    const g = h.group('rotate(-8)');
    // handle
    bar(h, 'M0,-7.0 L0,3.0', WOOD, 1.1, g, 1.4);
    h.path('M-.18,-6.7 L-.18,2.8', { stroke: '#c99a6a', w: 0.35 }, g);
    h.path('M0,-7.0 m-.3,-.25 a.3,.3 0 1 1 .6,0', { stroke: 'k', w: 0.7 }, g);
    // bristles
    const br = 'M-.75,3.4 L.75,3.4 C1.4,4.6 2.1,6.0 2.3,7.4 L1.8,7.15 L1.4,7.5 L.9,7.2 L.4,7.6 L0,7.25 L-.45,7.6 L-.9,7.2 L-1.4,7.5 L-1.8,7.15 L-2.3,7.4 C-2.1,6.0 -1.4,4.6 -.75,3.4Z';
    h.blob(br, { fill: STRAW, rim: [0.2, 0.15], shadeColor: STRAW_D, shade: 'M.6,3.3 C1.2,4.8 1.6,6.2 1.7,7.8 L2.6,7.8 L2.6,3.3Z' }, g);
    const sg = h.clip(br, g);
    [-1.6, -1.0, -.45, .1, .6, 1.15, 1.7].forEach(x => h.path(`M${f2(x * 0.35)},3.5 Q${f2(x * 0.8)},5.4 ${f2(x)},7.6`, { stroke: STRAW_DD, w: 0.4 }, sg));
    h.path('M-1.65,5.5 Q0,5.8 1.65,5.5', { stroke: 'd', w: 1.6 }, sg);
    h.path('M-1.65,5.5 Q0,5.8 1.65,5.5', { stroke: 'k', w: 0.4, opacity: 0.6 }, sg);
    h.path(br, {}, g);
    // binding (customizable)
    h.blob(RR(-.85, 2.85, 1.7, .75, .2), { rim: [0.06, 0.1], hi: RR(-.7, 2.95, 1.0, .14, .07), hiOpacity: 0.5 }, g);
  },
  Letter: h => {
    const g = h.group('rotate(-10) translate(0,-.2)');
    const env = RR(-2.5, -3.7, 5.0, 3.3, .22);
    h.blob(env, { fill: '#fff', rim: [0.15, 0.18], shadeColor: WHITE_D }, g);
    // bottom and side folds
    h.path('M-2.4,-.55 L-.4,-2.2 M2.4,-.55 L.4,-2.2', { stroke: WHITE_DD, w: 0.6 }, g);
    // flap
    h.blob('M-2.4,-3.62 L0,-1.65 L2.4,-3.62Z', { fill: '#f6f8fb', shade: 'M-2.6,-3.8 L2.6,-3.8 L2.6,-3.35 L-2.6,-3.35Z', shadeColor: WHITE_D, w: 0.85 }, g);
    // stamp
    h.blob(RR(1.35, -3.4, .8, .95, .05), { fill: 'l', w: 0.6 }, g);
    h.path(RR(1.47, -3.28, .56, .71, .04), { stroke: 'c', w: 0.4 }, g);
    h.circ(1.75, -2.9, 0.14, { fill: 'c', stroke: 'n' }, g);
    // heart seal (customizable)
    h.blob(heart(0, -1.85, 1.15), { rim: [0.08, 0.1], hi: 'M-.55,-1.95 Q-.55,-2.25 -.3,-2.3 Q-.42,-2.15 -.42,-1.9Z', hiOpacity: 0.75, w: 0.85 }, g);
    h.path(sparkle(2.8, -4.3, 0.4), { fill: GOLD, w: 0.55 });
  },
  Bouquet: h => {
    // back wrapping
    h.blob('M-.2,.4 L-3.0,-3.9 Q-1.6,-5.0 0,-4.4 Q1.6,-5.0 3.0,-3.9 L.2,.4Z', { fill: 'l', rim: [0, 0.15], shadeColor: 'm' });
    // leaves
    [[-2.7, -4.6, -45], [2.6, -4.9, 45], [.1, -7.0, 0]].forEach(([x, y, r]) => {
      const lg = h.group(`translate(${x},${y}) rotate(${r})`);
      h.blob('M0,.7 C-.45,.2 -.4,-.5 0,-.8 C.4,-.5 .45,.2 0,.7Z', { fill: GREEN, rim: [0.04, 0.06], shadeColor: GREEN_D, w: 0.8 }, lg);
      h.path('M0,.5 L0,-.5', { stroke: GREEN_D, w: 0.4 }, lg);
    });
    // flowers
    flower5(h, -1.55, -4.65, 1.25, '#fff', WHITE_D, GOLD, 10);
    flower5(h, 1.5, -4.8, 1.2, GOLD, GOLD_D, '#ff9b4a', -15);
    flower5(h, -.05, -5.75, 1.3, '#ff8fb0', '#e0628a', GOLD, 30);
    [[-2.6, -3.6], [2.6, -3.8], [1.2, -6.4], [-1.3, -6.2]].forEach(([x, y]) => h.blob(E(x, y, .28), { fill: '#b9a2ea', rim: [0.03, 0.04], shadeColor: '#8d74c9', w: 0.7 }));
    // front wrapping (customizable)
    const wrap = 'M-.3,1.3 L-2.6,-3.3 Q-1.3,-2.6 0,-3.2 Q1.3,-2.6 2.6,-3.3 L.3,1.3Z';
    h.blob(wrap, { rim: [0.2, 0], shade: 'M.0,-3.5 L.5,-3.5 L.7,1.5 L.15,1.5Z', hi: 'M-2.2,-3.0 L-1.8,-2.85 L-.5,.4 L-.65,.6Z', hiOpacity: 0.45 });
    h.path('M-1.5,-2.85 L-.3,.4 M1.5,-2.85 L.3,.4', { stroke: 'd', w: 0.45, opacity: 0.7 });
    // ribbon
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M0,-1.3 C-.5,-2.0 -1.4,-1.9 -1.3,-1.3 C-1.25,-.9 -.5,-1.0 0,-1.3Z'), { fill: '#fff', rim: [sx * 0.06, 0.08], shadeColor: WHITE_D, w: 0.8 }));
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M-.05,-1.25 L-.75,-.2 L-.45,-.3 L-.35,0 L.1,-1.2Z'), { fill: '#fff', rim: [sx * 0.04, 0.05], shadeColor: WHITE_D, w: 0.7 }));
    h.blob(E(0, -1.3, .26, .22), { fill: '#fff', rim: [0.03, 0.05], shadeColor: WHITE_D, w: 0.8 });
  },
  'Magic wand': h => {
    const g = h.group('rotate(14)');
    const wand = 'M-.34,1.5 L-.2,-5.6 L.2,-5.6 L.34,1.5 Q0,1.7 -.34,1.5Z';
    h.blob(wand, { fill: '#4a3358', shade: 'M.05,-5.8 L.5,-5.8 L.5,1.8 L.05,1.8Z', shadeColor: '#33223f', hi: 'M-.22,-5.2 L-.12,-5.2 L-.2,1.2 L-.28,1.2Z', hiOpacity: 0.3 }, g);
    [-.6, -4.9].forEach(y => h.blob(RR(-.38, y, .76, .35, .1), { fill: GOLD, rim: [0.03, 0.05], shadeColor: GOLD_D, w: 0.7 }, g));
    h.path('M-.3,.8 L.3,.5 M-.3,1.2 L.3,.9', { stroke: GOLD, w: 0.4 }, g);
    // crescent mount
    h.blob('M-1.15,-6.6 C-1.2,-5.4 -.5,-5.0 0,-5.0 C.5,-5.0 1.2,-5.4 1.15,-6.6 C.9,-5.85 .5,-5.6 0,-5.6 C-.5,-5.6 -.9,-5.85 -1.15,-6.6Z', { fill: GOLD, rim: [0.05, 0.08], shadeColor: GOLD_D, w: 0.85 }, g);
    // gem (customizable)
    const gem = 'M0,-8.6 L.85,-7.2 L0,-5.75 L-.85,-7.2Z';
    h.blob(gem, { fill: 'm', shade: 'M0,-8.7 L1,-7.2 L0,-5.6Z', shadeColor: 'c' }, g);
    h.path('M0,-8.6 L-.85,-7.2 L-.3,-7.2Z', { fill: 'l', stroke: 'n' }, g);
    h.path('M0,-5.75 L.85,-7.2 L.3,-7.2Z', { fill: 'd', stroke: 'n' }, g);
    h.path('M-.85,-7.2 L.85,-7.2 M0,-8.6 L-.3,-7.2 L0,-5.75 L.3,-7.2 Z', { stroke: 'k', w: 0.4 }, g);
    h.path(gem, {}, g);
    h.path(sparkle(-.35, -7.85, .25), { fill: '#fff', stroke: 'n' }, g);
    // magic sparkles
    h.path('M1.0,-8.6 Q2.6,-9.6 3.0,-7.6 Q3.3,-6.2 4.4,-6.8', { stroke: 'l', w: 0.9, opacity: 0.8 });
    h.path(sparkle(3.4, -9.4, .55), { fill: GOLD, w: 0.55 });
    h.path(sparkle(4.6, -6.9, .38), { fill: 'l', w: 0.5 });
    h.path(sparkle(.3, -10.3, .32), { fill: GOLD, w: 0.5 });
    h.circ(2.4, -8.0, 0.16, { fill: 'l', w: 0.5 });
  },
  Key: h => {
    // grip ring
    const ring = `${E(0, -5.2, 1.45)} ${E(0, -5.2, .62)}`;
    evenodd(h.path(ring, { fill: GOLD, stroke: 'n' }));
    const rg = h.clip(E(0, -5.2, 1.45));
    h.path('M.4,-6.8 C1.3,-6.2 1.5,-4.4 .4,-3.6 L1.6,-3.6 L1.6,-6.8Z', { fill: GOLD_D, stroke: 'n' }, rg);
    h.path('M-1.0,-5.6 Q-.95,-6.2 -.45,-6.45', { stroke: '#fff', w: 0.7, opacity: 0.8 }, rg);
    evenodd(h.path(ring, { stroke: 'k' }));
    h.path(E(0, -5.2, 1.08), { stroke: GOLD_DD, w: 0.4 });
    // shaft
    const shaft = 'M-.3,-3.8 L.3,-3.8 L.3,2.0 L-.3,2.0Z';
    h.blob(shaft, { fill: GOLD, shade: 'M.05,-4 L.4,-4 L.4,2.2 L.05,2.2Z', shadeColor: GOLD_D, hi: 'M-.2,-3.6 L-.1,-3.6 L-.1,1.8 L-.2,1.8Z', hiOpacity: 0.7 });
    h.blob(RR(-.5, -3.95, 1.0, .4, .12), { fill: GOLD, rim: [0.03, 0.06], shadeColor: GOLD_D, w: 0.8 });
    // teeth
    h.blob('M.25,.9 L1.35,.9 L1.35,1.35 L1.0,1.35 L1.0,1.6 L1.35,1.6 L1.35,2.0 L.25,2.0Z', { fill: GOLD, rim: [0.05, 0.06], shadeColor: GOLD_D, w: 0.85 });
    // ribbon tag (customizable)
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M0,-3.75 C-.4,-3.3 -1.1,-3.3 -1.15,-3.8 C-1.15,-4.3 -.4,-4.2 0,-3.75Z'), { rim: [sx * 0.06, 0.06], w: 0.8 }));
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M-.05,-3.7 L-.75,-2.6 L-.45,-2.7 L-.35,-2.4 L.1,-3.6Z'), { fill: 'd', w: 0.7 }));
    h.blob(E(0, -3.75, .24, .2), { rim: [0.03, 0.04], w: 0.75 });
    h.path(sparkle(1.9, -6.5, 0.4), { fill: '#fff', w: 0.5 });
  },
  'Fishing rod': h => {
    // rod
    h.path('M-.5,1.6 L7.0,-11.0', { stroke: 'k', w: 2.0 });
    h.path('M-.5,1.6 L7.0,-11.0', { stroke: DARK, w: 0.8 });
    h.path('M1.2,-1.4 L6.8,-10.8', { stroke: '#6b7385', w: 0.3 });
    // guides
    [[3.0, -4.25], [4.9, -7.45]].forEach(([x, y]) => h.circ(x + .2, y + .05, 0.18, { stroke: 'k', w: 0.5 }));
    // cork grip
    bar(h, 'M-.55,1.65 L.85,-.7', '#d9b07a', 1.9, undefined, 1.4);
    h.path('M-.25,1.0 L.15,1.25 M.2,.25 L.6,.5', { stroke: '#b8894f', w: 0.4 });
    // reel
    h.path('M.95,-.55 L1.45,-.25', { stroke: 'k', w: 1.6 });
    h.blob(E(1.65, -.05, .55), { fill: SILVER, rim: [0.06, 0.08], shadeColor: SILVER_D, hi: E(1.5, -.2, .16, .12), hiOpacity: 0.8, w: 0.85 });
    h.blob(E(1.65, -.05, .2), { fill: 'c', w: 0.6 });
    // line
    h.path('M7.0,-11.0 L7.0,-5.25', { stroke: 'k', w: 0.4 });
    h.path('M1.65,-.05 L3.2,-4.2 L5.1,-7.4 L7.0,-11.0', { stroke: 'k', w: 0.25, opacity: 0.5 });
    // fish (customizable)
    h.blob('M7.0,-1.7 L7.75,-.6 L7.0,-.9 L6.25,-.6Z', { fill: 'd', w: 0.85 });
    const fish = 'M7.0,-5.3 C7.95,-4.8 8.1,-3.0 7.0,-1.6 C5.9,-3.0 6.05,-4.8 7.0,-5.3Z';
    h.blob(fish, { rim: [0.2, 0], hi: 'M6.45,-4.0 C6.5,-4.6 6.7,-4.95 7.0,-5.1 C6.85,-4.7 6.7,-4.4 6.65,-3.9Z', hiOpacity: 0.7 });
    const fg = h.clip(fish);
    [[-3.6], [-3.0], [-2.4]].forEach(([y]) => h.path(`M6.6,${y} Q7.0,${f2(y + 0.3)} 7.4,${y}`, { stroke: 'd', w: 0.4 }, fg));
    h.path(fish, {});
    h.circ(6.75, -4.55, 0.17, { fill: '#fff', w: 0.5 });
    h.circ(6.75, -4.5, 0.08, { fill: 'k', stroke: 'n' });
    h.blob('M7.75,-3.6 L8.35,-3.25 L7.8,-3.0Z', { fill: 'd', w: 0.7 });
  },
  Guitar: h => {
    const g = h.group('rotate(10)');
    // body (customizable)
    const body = 'M0,1.2 C1.1,1.2 1.6,1.9 1.5,2.7 C1.45,3.3 1.1,3.5 1.3,3.9 C2.25,4.3 2.15,6.9 0,6.9 C-2.15,6.9 -2.25,4.3 -1.3,3.9 C-1.1,3.5 -1.45,3.3 -1.5,2.7 C-1.6,1.9 -1.1,1.2 0,1.2Z';
    h.blob(body, { rim: [0.3, 0.25], hi: 'M-1.2,2.6 C-1.2,2.0 -.9,1.6 -.4,1.5 C-.75,1.75 -.95,2.1 -.95,2.6Z', hiOpacity: 0.55 }, g);
    const bg = h.clip(body, g);
    h.path(body, { stroke: 'l', w: 0.9 }, bg);
    h.path(body, {}, g);
    h.path(E(.45, 4.3, .55, .7), { fill: 'd', stroke: 'n', opacity: 0.5 }, g);
    h.blob(E(0, 3.6, .58), { fill: '#2a1d14', w: 0.8 }, g);
    h.path(E(0, 3.6, .78), { stroke: 'm', w: 0.5 }, g);
    h.blob(RR(-.75, 5.35, 1.5, .4, .15), { fill: WOOD_D, w: 0.8 }, g);
    // neck
    h.blob(RR(-.3, -3.6, .6, 6.9, .1), { fill: WOOD_D, shade: 'M.05,-3.7 L.4,-3.7 L.4,3.4 L.05,3.4Z', shadeColor: '#5c3d24' }, g);
    for (let y = -3.0; y < 2.6; y += 0.7) h.path(`M-.3,${f2(y)} H.3`, { stroke: SILVER, w: 0.4 }, g);
    // head
    h.blob('M-.5,-4.9 L.5,-4.9 L.38,-3.55 L-.38,-3.55Z', { fill: WOOD, shade: 'M.1,-5 L.6,-5 L.6,-3.4 L.1,-3.4Z', shadeColor: WOOD_D, w: 0.85 }, g);
    [-4.6, -4.1].forEach(y => [-1, 1].forEach(sx => h.circ(sx * .62, y, 0.15, { fill: SILVER, w: 0.5 }, g)));
    // strings
    h.path('M-.12,-3.6 L-.2,5.5 M.12,-3.6 L.2,5.5', { stroke: '#f2f2f2', w: 0.3 }, g);
  },
  /* ---------- items added in the second round (from scene simulations) ---------- */
  'Walking stick': h => {
    // the hand grips the base of the curved handle. The whole shaft color is customizable
    const d = 'M0,9.0 L0,-.1 C0,-1.55 .85,-2.15 1.75,-2.15 C2.75,-2.15 3.25,-1.5 3.25,-.75 Q3.25,-.15 2.75,.05';
    bar(h, d, 'c', 1.05, undefined, 1.5);
    h.path('M-.2,8.6 L-.2,-.2 C-.2,-1.25 .55,-1.85 1.5,-1.95', { stroke: 'l', w: 0.35, opacity: 0.85 });
    h.path('M.22,8.6 L.22,1.2', { stroke: 'd', w: 0.3, opacity: 0.7 });
    // metal ring
    h.blob(RR(-.62, 1.7, 1.24, .5, .12), { fill: SILVER, shade: 'M.15,1.6 L.8,1.6 L.8,2.3 L.15,2.3Z', shadeColor: SILVER_D, hi: RR(-.5, 1.78, .5, .12, .06), hiOpacity: 0.8, w: 0.8 });
    // rubber tip
    h.blob('M-.62,8.4 L.62,8.4 L.7,9.5 Q.7,9.85 .35,9.85 L-.35,9.85 Q-.7,9.85 -.7,9.5Z', { fill: DARK, shade: 'M.15,8.3 L.8,8.3 L.8,10Z', shadeColor: DARK_D, hi: RR(-.5, 8.55, .14, .9, .07), hiOpacity: 0.3, w: 0.9 });
    h.path('M-.66,9.1 H.68', { stroke: '#4b505c', w: 0.4 });
  },
  Laptop: h => {
    // held by the bottom-left of the body. The lid and base frame colors are customizable
    const lid = RR(-.1, -7.2, 5.6, 4.0, .35);
    h.blob(lid, { rim: [0.16, 0.18], hi: RR(.1, -7.05, 3.5, .14, .07), hiOpacity: 0.5 });
    const scr = RR(.3, -6.8, 4.8, 3.2, .12);
    h.path(scr, { fill: '#22314a', stroke: 'n' });
    const sg = h.clip(scr);
    // screen: a window and a graph (a shape that does not resemble any particular software)
    h.path('M.3,-6.8 L5.1,-6.8 L5.1,-3.6 L.3,-3.6Z', { fill: '#2c3f5f', stroke: 'n' }, sg);
    h.path(RR(.65, -6.45, 2.5, 2.5, .12), { fill: '#f4f7fb', stroke: 'n' }, sg);
    h.path(RR(.65, -6.45, 2.5, .42, .12), { fill: 'm', stroke: 'n' }, sg);
    [-.03, .32].forEach((dx, i) => h.circ(.95 + dx + i * 0.05, -6.24, 0.07, { fill: '#fff', stroke: 'n', opacity: 0.9 }, sg));
    [[1.0, -4.3, .4], [1.55, -4.75, .85], [2.1, -4.45, .55], [2.65, -5.1, 1.2]].forEach(([x, y, hgt]) => h.path(RR(x - .2, y - hgt + .3, .38, hgt, .05), { fill: 'c', stroke: 'n' }, sg));
    h.path('M.8,-4.0 H3.0', { stroke: WHITE_DD, w: 0.35 }, sg);
    [-6.2, -5.75, -5.3].forEach(y => h.path(`M3.45,${y} H${y === -5.75 ? 4.3 : 4.75}`, { stroke: '#8fa3c3', w: 0.38 }, sg));
    h.path(RR(3.45, -4.95, 1.3, .9, .1), { fill: '#3a5683', stroke: 'n' }, sg);
    h.path('M.3,-4.6 L2.8,-6.8 L3.6,-6.8 L.3,-3.9Z', { fill: '#fff', stroke: 'n', opacity: 0.12 }, sg);
    h.path(scr, { stroke: 'k', w: 0.6 });
    h.circ(2.7, -6.98, 0.08, { fill: 'dd', stroke: 'n' });
    // base (keyboard)
    const base = 'M-.1,-3.2 L5.5,-3.2 L6.3,-.75 Q6.4,-.3 5.95,-.3 L-.55,-.3 Q-1.0,-.3 -.9,-.75Z';
    h.blob(base, { fill: 'm', rim: [0, 0.2], shadeColor: 'd', hi: 'M-.1,-3.2 L5.5,-3.2 L5.55,-3.05 L-.15,-3.05Z', hiOpacity: 0.6 });
    const kg = h.clip('M.25,-2.95 L5.15,-2.95 L5.55,-1.75 L-.15,-1.75Z');
    h.path('M-1,-3 L7,-3 L7,-1.7 L-1,-1.7Z', { fill: DARK, stroke: 'n' }, kg);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) {
      const y = -2.82 + r * 0.37, x0 = 0.3 - r * 0.13 + c * ((4.85 + r * 0.26) / 11);
      h.path(RR(x0 + .04, y + .04, (4.85 + r * 0.26) / 11 - .1, .27, .05), { fill: '#4b505c', stroke: 'n' }, kg);
    }
    h.path('M.25,-2.95 L5.15,-2.95 L5.55,-1.75 L-.15,-1.75Z', { stroke: 'k', w: 0.5 });
    h.blob('M2.0,-1.55 L3.9,-1.55 L4.0,-.6 L1.9,-.6Z', { fill: 'l', w: 0.55 });
    h.path('M-.9,-.75 L6.3,-.75', { stroke: 'd', w: 0.3, opacity: 0.6 });
  },
  Documents: h => {
    // clipboard. Held by the bottom-left edge. The board color is customizable
    const g = h.group('rotate(8) translate(.1,0)');
    const board = RR(-.35, -6.1, 4.3, 5.9, .35);
    h.blob(board, { rim: [0.2, 0.22], hi: RR(-.2, -5.95, .16, 5.2, .08), hiOpacity: 0.45 }, g);
    // paper (2 sheets)
    h.blob('M.2,-5.25 L3.55,-5.4 L3.6,-.65 L.25,-.55Z', { fill: '#f4f6f9', rim: [0.08, 0.08], shadeColor: WHITE_D, w: 0.7 }, g);
    const paper = RR(.05, -5.45, 3.4, 4.85, .08);
    h.blob(paper, { fill: '#fff', shade: 'M2.6,-.6 L3.45,-1.45 L3.45,-.6Z', shadeColor: WHITE_D, w: 0.85 }, g);
    h.path('M2.6,-.6 L2.6,-1.45 L3.45,-1.45', { stroke: WHITE_DD, w: 0.5 }, g);
    h.path('M.5,-4.35 H2.4', { stroke: 'k', w: 0.6 }, g);
    [-3.75, -3.2, -2.65, -2.1].forEach((y, i) => h.path(`M.5,${y} H${i === 3 ? 2.0 : 3.0}`, { stroke: WHITE_DD, w: 0.45 }, g));
    // checkboxes
    [-3.75, -2.65].forEach(y => h.path(RR(2.65, y - .2, .38, .38, .06), { fill: '#fff', stroke: 'k', w: 0.4 }, g));
    h.path('M2.68,-3.8 L2.85,-3.6 L3.2,-4.05', { stroke: RED, w: 0.55 }, g);
    // stamp
    h.path(E(2.65, -1.35, .42), { stroke: RED, w: 0.55, opacity: 0.9 }, g);
    h.path('M2.45,-1.5 H2.85 M2.65,-1.6 V-1.1', { stroke: RED, w: 0.4, opacity: 0.9 }, g);
    // clip
    h.blob('M.9,-6.55 L2.7,-6.55 L2.95,-5.6 Q2.95,-5.35 2.7,-5.35 L.9,-5.35 Q.65,-5.35 .65,-5.6Z', { fill: SILVER, shade: 'M2.0,-6.7 L3.1,-6.7 L3.1,-5.2 L2.0,-5.2Z', shadeColor: SILVER_D, hi: 'M1.0,-6.4 L2.5,-6.4 L2.52,-6.25 L.98,-6.25Z', hiOpacity: 0.8, w: 0.85 }, g);
    h.blob(E(1.8, -6.6, .45, .3), { fill: SILVER, rim: [0.03, 0.06], shadeColor: SILVER_D, w: 0.75 }, g);
  },
  'Phone handset': h => {
    // held by the middle grip. The ear and mouth ends point right, away from the face. The body color is customizable
    const g = h.group('translate(.15,0) rotate(12) scale(-1,1)');
    // coiled cord
    let cord = 'M.2,2.9';
    for (let i = 0; i < 6; i++) cord += ` q-.75,.25 -.35,.55 q.5,.25 .05,.5`;
    h.path(cord, { stroke: 'k', w: 1.6 }, g);
    h.path(cord, { stroke: 'd', w: 0.7 }, g);
    const body = 'M-.15,-3.7 C.55,-3.9 1.1,-3.5 1.15,-2.9 L1.05,2.2 C1.0,2.8 .55,3.1 -.15,2.95 L-.3,2.4 C.3,2.2 .35,1.7 .35,1.2 L.45,-1.9 C.45,-2.4 .2,-2.9 -.3,-3.1Z';
    // ear and mouth pieces
    const ear = 'M-.4,-3.35 C-1.6,-3.6 -2.1,-2.9 -2.0,-2.2 C-1.95,-1.7 -1.3,-1.55 .55,-1.75 L.7,-3.0Z';
    const mouth = 'M-.25,2.65 C-1.5,2.95 -2.0,2.25 -1.9,1.55 C-1.85,1.05 -1.2,.9 .55,1.1 L.6,2.4Z';
    [ear, mouth].forEach(d => h.blob(d, { shade: 'M-2.2,-2.0 L1,-2.0 L1,-1.5 L-2.2,-1.5Z M-2.2,1.45 L1,1.45 L1,1.0 L-2.2,1.0Z', hi: 'M-1.75,-2.5 Q-1.6,-3.1 -1.0,-3.2 Q-1.4,-2.95 -1.5,-2.45Z M-1.65,2.0 Q-1.5,2.55 -.95,2.65 Q-1.35,2.35 -1.4,1.9Z', hiOpacity: 0.55 }, g));
    h.blob(body, { rim: [0.18, 0], hi: 'M.75,-2.6 Q.9,-2.0 .8,1.6 L.65,1.6 Q.72,-2.0 .62,-2.6Z', hiOpacity: 0.45 }, g);
    // holes
    [[-1.55, -2.0], [-1.1, -1.95], [-.65, -1.95]].forEach(([x, y]) => h.path(`M${x},${f2(y - .05)} v.12`, { stroke: 'dd', w: 0.5 }, g));
    [[-1.45, 1.25], [-1.0, 1.2], [-.55, 1.2]].forEach(([x, y]) => h.path(`M${x},${f2(y - .05)} v.12`, { stroke: 'dd', w: 0.5 }, g));
    // ringing lines
    h.path('M3.0,-4.6 L3.6,-5.3 M3.4,-3.6 L4.3,-3.9 M3.5,-2.5 L4.4,-2.4', { stroke: 'k', w: 0.7 });
  },
  Thermometer: h => {
    // held by the lower grip. The grip color is customizable
    const g = h.group('rotate(18)');
    // metal tip
    h.blob('M-.22,-5.3 L.22,-5.3 L.22,-6.3 Q.22,-6.6 0,-6.6 Q-.22,-6.6 -.22,-6.3Z', { fill: SILVER, shade: 'M.04,-6.7 L.3,-6.7 L.3,-5.2 L.04,-5.2Z', shadeColor: SILVER_D, w: 0.8 }, g);
    const top = 'M-.5,-1.0 L-.5,-4.6 Q-.45,-5.4 0,-5.45 Q.45,-5.4 .5,-4.6 L.5,-1.0Z';
    h.blob(top, { fill: '#fff', shade: 'M.18,-5.6 L.6,-5.6 L.6,-.9 L.18,-.9Z', shadeColor: WHITE_D, w: 0.9 }, g);
    // display window
    h.blob(RR(-.36, -4.2, .72, 2.4, .12), { fill: '#cfe3c4', shade: 'M-.36,-4.2 L.36,-4.2 L.36,-3.95 L-.36,-3.95Z', shadeColor: '#a7c19b', w: 0.7 }, g);
    const dg = h.group('translate(0,-3.0) rotate(-90)', g);
    h.text(0, 0, '36.8', 0.62, { fill: '#2c3a2a', stroke: 'n' }, dg);
    // grip (customizable)
    const grip = 'M-.6,-1.1 L.6,-1.1 L.6,1.35 Q.6,1.75 .2,1.75 L-.2,1.75 Q-.6,1.75 -.6,1.35Z';
    h.blob(grip, { shade: 'M.15,-1.2 L.7,-1.2 L.7,1.9 L.15,1.9Z', hi: RR(-.45, -.9, .14, 2.3, .07), hiOpacity: 0.5 }, g);
    h.blob(E(0, -.3, .3), { fill: 'l', rim: [0.03, 0.05], shadeColor: 'm', w: 0.65 }, g);
    // beep
    h.path('M1.5,-6.5 L2.1,-7.1 M1.9,-5.7 L2.7,-5.9', { stroke: 'k', w: 0.6 });
  },
  Medicine: h => {
    // blister pack of tablets. Held by the bottom-left edge. The capsule color is customizable
    const g = h.group('rotate(-10) translate(.05,.1)');
    const sheet = RR(-.35, -5.2, 3.6, 4.9, .3);
    h.blob(sheet, { fill: SILVER, rim: [0.15, 0.18], shadeColor: SILVER_D, hi: 'M-.2,-5.05 L1.6,-5.05 L-.2,-3.3Z', hiOpacity: 0.55 }, g);
    const sg = h.clip(sheet, g);
    [-.4, .6].forEach(dx => h.path(`M${dx},-.3 L${f2(dx + 3.6)},-5.2`, { stroke: '#fff', w: 0.7, opacity: 0.35 }, sg));
    h.path('M1.45,-5.3 V-.2', { stroke: SILVER_D, w: 0.4, opacity: 0.9 }, sg);
    // capsules (inside the blisters)
    const cap = (cx: number, cy: number) => {
      h.blob(RR(cx - .62, cy - .95, 1.24, 1.9, .55), { fill: '#eef2f6', rim: [0.06, 0.08], shadeColor: WHITE_DD, w: 0.6 }, g);
      const c = RR(cx - .32, cy - .72, .64, 1.44, .32);
      h.path(c, { fill: '#fff', stroke: 'n' }, g);
      const cg = h.clip(c, g);
      h.path(`M${cx - 1},${cy} L${cx + 1},${cy} L${cx + 1},${cy + 1} L${cx - 1},${cy + 1}Z`, { fill: 'c', stroke: 'n' }, cg);
      h.path(`M${f2(cx + .1)},${cy - 1} L${cx + 1},${cy - 1} L${cx + 1},${cy + 1} L${f2(cx + .1)},${cy + 1}Z`, { fill: '#000', opacity: 0.12, stroke: 'n' }, cg);
      h.path(`M${f2(cx - .16)},${f2(cy - .45)} V${f2(cy + .4)}`, { stroke: '#fff', w: 0.35, opacity: 0.8 }, cg);
      h.path(c, { w: 0.6 }, g);
      h.path(`M${f2(cx - .32)},${cy} H${f2(cx + .32)}`, { stroke: 'k', w: 0.4 }, g);
    };
    [[.55, -4.0], [2.35, -4.0], [.55, -1.5], [2.35, -1.5]].forEach(([x, y]) => cap(x, y));
    // one capsule popped out
    const fg = h.group('translate(4.2,-5.6) rotate(40)');
    const c = RR(-.36, -.8, .72, 1.6, .36);
    h.path(c, { fill: '#fff', stroke: 'n' }, fg);
    const cg = h.clip(c, fg);
    h.path('M-1,0 L1,0 L1,1 L-1,1Z', { fill: 'c', stroke: 'n' }, cg);
    h.path('M.1,-1 L1,-1 L1,1 L.1,1Z', { fill: '#000', opacity: 0.12, stroke: 'n' }, cg);
    h.path('M-.17,-.5 V.45', { stroke: '#fff', w: 0.35, opacity: 0.8 }, cg);
    h.path(c, { w: 0.8 }, fg);
    h.path('M-.36,0 H.36', { stroke: 'k', w: 0.45 }, fg);
    h.path(sparkle(4.9, -4.1, .3), { fill: '#fff', w: 0.45 });
  },
  'Shopping bag': h => {
    // handles hang on the hand. The bag color is customizable
    // green onion (sticking out of the bag)
    const lg = h.group('translate(1.6,1.7) rotate(30)');
    h.blob(RR(-.38, -4.4, .76, 4.4, .3), { fill: '#f4f8ec', shade: 'M.08,-4.5 L.5,-4.5 L.5,0 L.08,0Z', shadeColor: '#dbe6c6', w: 0.8 }, lg);
    [['M-.35,-4.0 C-.6,-5.2 -.6,-6.0 -.9,-6.9 C-.3,-6.3 -.05,-5.3 0,-4.1Z', -0.06], ['M-.1,-4.1 C.0,-5.4 .2,-6.4 .1,-7.4 C.6,-6.6 .55,-5.3 .38,-4.0Z', 0.06]].forEach(([d, rx]) =>
      h.blob(d as string, { fill: GREEN, rim: [rx as number, 0.1], shadeColor: GREEN_D, w: 0.85 }, lg));
    h.path('M-.05,-3.3 V-.5', { stroke: '#dbe6c6', w: 0.35 }, lg);
    // bread (baguette)
    const bg = h.group('translate(.45,1.8) rotate(12)');
    const loaf = 'M-.7,-3.9 C-.7,-4.5 .7,-4.5 .7,-3.9 L.7,0 L-.7,0Z';
    h.blob(loaf, { fill: BUN, rim: [0.1, 0], shadeColor: BUN_D, hi: 'M-.45,-3.9 Q-.4,-4.25 -.1,-4.3 Q-.3,-4.1 -.3,-3.8Z', hiOpacity: 0.6 }, bg);
    [-3.6, -2.9, -2.2].forEach(y => h.path(`M-.35,${y} q.35,-.3 .7,-.1`, { stroke: '#fbe3b8', w: 0.45 }, bg));
    // handle (back)
    h.path('M-1.25,1.9 C-1.2,.3 -.7,-.35 0,-.35 C.7,-.35 1.2,.3 1.25,1.9', { stroke: 'k', w: 2.0 });
    h.path('M-1.25,1.9 C-1.2,.3 -.7,-.35 0,-.35 C.7,-.35 1.2,.3 1.25,1.9', { stroke: 'd', w: 0.7 });
    // bag
    const bag = 'M-2.2,1.7 L2.2,1.7 L2.55,6.4 Q2.6,6.95 2.05,6.95 L-2.05,6.95 Q-2.6,6.95 -2.55,6.4Z';
    h.blob(bag, { rim: [0.25, 0.25], shade: 'M-2.6,1.7 L2.6,1.7 L2.6,2.1 L-2.6,2.1Z', hi: 'M-1.95,2.3 L-1.65,2.3 L-1.85,6.3 L-2.15,6.3Z', hiOpacity: 0.4 });
    h.path('M-2.25,2.15 H2.25', { stroke: 'd', w: 0.4, opacity: 0.8 });
    // bag print (leaf mark)
    h.blob('M0,5.3 C-1.1,4.9 -1.0,3.5 .1,3.2 C.9,3.6 1.0,4.8 0,5.3Z', { fill: '#fff', w: 0.6, rim: [0.04, 0.06], shadeColor: WHITE_D });
    h.path('M0,5.2 Q.05,4.3 .05,3.5', { stroke: 'c', w: 0.4 });
    // handle (front)
    h.path('M-.95,1.95 C-.9,.6 -.55,.05 0,.05 C.55,.05 .9,.6 .95,1.95', { stroke: 'k', w: 2.0 });
    h.path('M-.95,1.95 C-.9,.6 -.55,.05 0,.05 C.55,.05 .9,.6 .95,1.95', { stroke: 'c', w: 0.7 });
  },
  'Frying pan': h => {
    // grips the handle. The outer color is customizable
    // handle
    h.blob('M-1.4,.35 Q-1.6,-.05 -1.3,-.3 L2.3,-1.0 L2.45,-.35 L-1.1,.55 Q-1.3,.6 -1.4,.35Z', { fill: DARK, shade: 'M-1.6,.2 L2.6,-.75 L2.6,.7 L-1.6,.7Z', shadeColor: DARK_D, hi: 'M-1.1,-.15 L2.1,-.8 L2.12,-.7 L-1.08,-.05Z', hiOpacity: 0.3 });
    h.circ(-.95, .1, .14, { fill: '#4b505c', w: 0.5 });
    h.blob(RR(2.2, -1.2, .75, 1.0, .15), { fill: SILVER, shadeColor: SILVER_D, rim: [0.04, 0.08], w: 0.75 });
    // outside of the pan (customizable)
    const outer = 'M2.6,-1.6 Q2.6,.2 5.5,.2 Q8.4,.2 8.4,-1.6Z';
    h.blob(outer, { rim: [0, 0.2], hi: 'M3.0,-1.2 Q3.3,-.4 4.3,-.15 Q3.4,-.5 3.3,-1.2Z', hiOpacity: 0.45 });
    // rim and inside
    h.blob(E(5.5, -1.65, 2.95, 1.05), { fill: 'd', w: 0.9 });
    h.blob(E(5.5, -1.62, 2.6, .82), { fill: DARK, shade: E(5.2, -1.85, 2.6, .82), shadeColor: '#3b414d', w: 0.6 });
    // fried egg
    h.blob('M4.0,-1.75 C3.9,-2.3 4.8,-2.4 5.3,-2.2 C6.0,-2.5 7.1,-2.2 6.9,-1.6 C6.8,-1.1 5.9,-1.0 5.4,-1.15 C4.7,-1.0 4.0,-1.2 4.0,-1.75Z', { fill: '#fff', rim: [0.05, 0.08], shadeColor: WHITE_D, w: 0.7 });
    h.blob(E(5.5, -1.7, .48, .32), { fill: GOLD, rim: [0.04, 0.06], shadeColor: GOLD_D, hi: E(5.36, -1.8, .14, .08), hiOpacity: 0.9, w: 0.65 });
    // sizzle
    steam(h, 5.0, -3.0, 0.8);
    h.path('M7.3,-3.0 L7.8,-3.5 M7.9,-2.4 L8.6,-2.6', { stroke: 'k', w: 0.55 });
  },
  Ladle: h => {
    // grips the handle. The grip color is customizable
    const g = h.group('rotate(12)');
    // handle (metal)
    h.path('M0,-.6 L0,-6.2 Q0,-7.3 .95,-7.05', { stroke: 'k', w: 1.35 }, g);
    h.path('M0,-.6 L0,-6.2 Q0,-7.3 .95,-7.05', { stroke: SILVER, w: 0.6 }, g);
    // grip (customizable)
    h.blob(RR(-.42, -2.3, .84, 3.9, .38), { shade: 'M.08,-2.4 L.5,-2.4 L.5,1.7 L.08,1.7Z', hi: RR(-.28, -2.0, .13, 3.2, .06), hiOpacity: 0.5 }, g);
    h.path(E(0, 1.05, .14), { stroke: 'k', w: 0.5 }, g);
    // bowl
    const bowl = 'M.55,-7.1 L3.75,-7.1 C3.75,-5.6 3.0,-5.0 2.15,-5.0 C1.3,-5.0 .55,-5.6 .55,-7.1Z';
    h.blob(bowl, { fill: SILVER, rim: [0.2, 0.22], shadeColor: SILVER_D, hi: 'M.9,-6.8 Q1.0,-5.9 1.5,-5.45 Q.85,-5.7 .8,-6.8Z', hiOpacity: 0.85 }, g);
    h.blob(E(2.15, -7.1, 1.6, .42), { fill: SILVER_D, w: 0.85 }, g);
    // soup
    h.blob(E(2.15, -7.05, 1.32, .28), { fill: '#e7a85c', shade: E(2.35, -6.95, 1.2, .24), shadeColor: '#d38f3f', w: 0 }, g);
    h.path(E(1.8, -7.1, .2, .07), { fill: GREEN, stroke: 'n' }, g);
    h.path(E(2.6, -7.0, .24, .08), { fill: '#fff6dd', stroke: 'n' }, g);
    steam(h, 3.6, -8.2, 0.8);
  },
  'Alarm clock': h => {
    // item in front, with the hand peeking out from the bottom-left leg. The body color is customizable
    const cx = 1.75, cy = -2.75;
    // bells
    [-1, 1].forEach(sx => {
      const bg = h.group(`translate(${cx},${cy}) rotate(${sx * 38})`);
      h.path('M0,-1.9 L0,-2.35', { stroke: 'k', w: 1.6 }, bg);
      h.blob('M-1.0,-2.15 Q-1.0,-3.15 0,-3.15 Q1.0,-3.15 1.0,-2.15Z', { fill: SILVER, shade: 'M.25,-3.3 L1.1,-3.3 L1.1,-2.0 L.25,-2.0Z', shadeColor: SILVER_D, hi: 'M-.7,-2.35 Q-.7,-2.85 -.25,-2.95 Q-.5,-2.75 -.5,-2.35Z', hiOpacity: 0.85, w: 0.85 }, bg);
    });
    // legs
    [-1, 1].forEach(sx => h.path(`M${f2(cx + sx * 1.15)},${f2(cy + 1.35)} L${f2(cx + sx * 1.55)},${f2(cy + 2.3)}`, { stroke: 'k', w: 1.5 }));
    [-1, 1].forEach(sx => h.path(`M${f2(cx + sx * 1.15)},${f2(cy + 1.35)} L${f2(cx + sx * 1.55)},${f2(cy + 2.3)}`, { stroke: 'd', w: 0.55 }));
    // body (customizable)
    h.blob(E(cx, cy, 1.95), { rim: [0.22, 0.24], hi: `M${cx - 1.6},${cy - .2} Q${cx - 1.5},${cy - 1.4} ${cx - .5},${cy - 1.75} Q${cx - 1.25},${cy - 1.2} ${cx - 1.35},${cy - .15}Z`, hiOpacity: 0.6 });
    h.blob(E(cx, cy, 1.45), { fill: '#fff', shade: E(cx + .15, cy + .2, 1.4), shadeColor: '#eef1f5', w: 0.8 });
    // tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180, r1 = i % 3 ? 1.18 : 1.05;
      h.path(`M${f2(cx + Math.sin(a) * r1)},${f2(cy - Math.cos(a) * r1)} L${f2(cx + Math.sin(a) * 1.3)},${f2(cy - Math.cos(a) * 1.3)}`, { stroke: i % 3 ? WHITE_DD : 'k', w: i % 3 ? 0.4 : 0.55 });
    }
    // hands (7 o'clock)
    h.path(`M${cx},${cy} L${f2(cx - .48)},${f2(cy + .5)} M${cx},${cy} L${cx},${f2(cy - 1.0)}`, { stroke: 'k', w: 0.7 });
    h.path(`M${cx},${cy} L${f2(cx + .75)},${f2(cy - .55)}`, { stroke: RED, w: 0.4 });
    h.circ(cx, cy, 0.14, { fill: 'k', stroke: 'n' });
    // hammer striking the bells
    h.path(`M${cx},${f2(cy - 1.95)} L${cx},${f2(cy - 2.6)}`, { stroke: 'k', w: 0.6 });
    h.circ(cx, cy - 2.7, 0.2, { fill: 'd', w: 0.55 });
    // ringing lines
    h.path(`M${f2(cx + 2.6)},${f2(cy - 2.6)} L${f2(cx + 3.2)},${f2(cy - 3.1)} M${f2(cx + 2.8)},${f2(cy - 1.5)} L${f2(cx + 3.6)},${f2(cy - 1.6)} M${f2(cx + 2.6)},${f2(cy - .4)} L${f2(cx + 3.3)},${f2(cy - .05)}`, { stroke: 'k', w: 0.7 });
  },
  Calendar: h => {
    // held by the bottom-left edge. The top band color is customizable
    const g = h.group('rotate(-6)');
    const page = RR(-.3, -6.0, 4.6, 5.8, .25);
    h.blob('M.0,-5.5 L4.45,-5.65 L4.6,-.05 L.15,.05Z', { fill: '#f4f6f9', rim: [0.08, 0.08], shadeColor: WHITE_D, w: 0.7 }, g);
    h.blob(page, { fill: '#fff', rim: [0.12, 0.14], shadeColor: WHITE_D }, g);
    // top band
    const head = 'M-.05,-6.0 L4.05,-6.0 Q4.3,-6.0 4.3,-5.75 L4.3,-4.55 L-.3,-4.55 L-.3,-5.75 Q-.3,-6.0 -.05,-6.0Z';
    h.blob(head, { shade: 'M-.4,-4.8 L4.4,-4.8 L4.4,-4.5 L-.4,-4.5Z', w: 0.85 }, g);
    h.text(2.0, -5.25, '12', 0.95, { fill: '#fff', stroke: 'n' }, g);
    // weekday row and dates
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      const x = .05 + c * 0.6, y = -4.25 + r * 0.78;
      const col = r === 0 ? (c === 0 ? RED : c === 6 ? BLUE : '#8a94a2') : (c === 0 ? '#f19aa7' : c === 6 ? '#9db8ea' : WHITE_DD);
      h.path(RR(x + .07, y + .1, .4, r === 0 ? .22 : .45, .06), { fill: col, stroke: 'n' }, g);
    }
    // circled date
    h.path(E(2.07, -1.8, .42, .38), { stroke: RED, w: 0.6 }, g);
    h.path(heart(2.07, -1.7, .45), { fill: RED, stroke: 'n' }, g);
    // rings
    [.5, 1.35, 2.65, 3.5].forEach(x => {
      h.path(`M${x},-5.65 L${x},-6.55`, { stroke: 'k', w: 1.3 }, g);
      h.path(`M${x},-5.65 L${x},-6.55`, { stroke: SILVER, w: 0.5 }, g);
    });
  },
  '○ sign': h => quizCard(h, 'o'),
  '× sign': h => quizCard(h, 'x'),
  'Party popper': h => {
    // holds the narrow lower end, pointing up-right away from the face. The stripe color is customizable
    const g = h.group('rotate(38)');
    const cone = 'M-.3,.9 L.3,.9 L1.35,-3.6 L-1.35,-3.6Z';
    h.path(cone, { fill: '#fff', stroke: 'n' }, g);
    const cg = h.clip(cone, g);
    for (let y = -4.2; y < 1.5; y += 1.1) h.path(`M-2,${f2(y)} L2,${f2(y - .9)} L2,${f2(y - .4)} L-2,${f2(y + .5)}Z`, { fill: 'c', stroke: 'n' }, cg);
    h.path('M.25,1 L1.5,-3.7 L2,-3.7 L2,1Z', { fill: '#000', opacity: 0.14, stroke: 'n' }, cg);
    h.path('M-.55,-3.3 L-.9,-3.3 L-.15,.6Z', { fill: '#fff', opacity: 0.5, stroke: 'n' }, cg);
    h.path(cone, {}, g);
    h.blob(E(0, -3.6, 1.35, .38), { fill: 'd', w: 0.85 }, g);
    h.path(E(0, -3.58, 1.05, .22), { fill: 'dd', stroke: 'n' }, g);
    // string
    h.path('M0,.9 Q.3,1.6 -.2,2.2', { stroke: 'k', w: 0.5 }, g);
    // bursting streamers and confetti (around the opening)
    const ox = 2.45, oy = -2.95;
    h.path(sparkle(ox + 1.1, oy - 1.1, 1.0, 0.25), { fill: '#fff6c4', w: 0.6 });
    const tapes: [string, string][] = [
      [`M${ox},${oy} C${ox + .4},${oy - 1.6} ${ox - .6},${oy - 2.4} ${ox + .1},${oy - 3.6} S${ox + .9},${oy - 4.6} ${ox + .6},${oy - 5.4}`, '#ff5c8a'],
      [`M${ox},${oy} C${ox + 1.4},${oy - 1.0} ${ox + 1.4},${oy - 2.3} ${ox + 2.4},${oy - 2.8} S${ox + 3.4},${oy - 3.9} ${ox + 3.8},${oy - 3.6}`, GOLD],
      [`M${ox},${oy} C${ox + 1.6},${oy - .2} ${ox + 2.0},${oy + .9} ${ox + 3.0},${oy + .4} S${ox + 4.0},${oy - .2} ${ox + 4.4},${oy + .5}`, '#4a7bd0'],
    ];
    tapes.forEach(([d, c]) => { h.path(d, { stroke: 'k', w: 1.3 }); h.path(d, { stroke: c, w: 0.55 }); });
    const conf: [number, number, string, number][] = [[1.2, -4.8, GREEN, 20], [2.4, -6.6, '#9b6bd6', -30], [4.0, -6.0, '#ff7a59', 45], [5.0, -4.6, GREEN, -15], [5.8, -2.4, '#ff5c8a', 30], [4.8, -1.4, GOLD, -40], [3.4, -8.0, GOLD, 10], [6.4, -4.0, '#4a7bd0', 60]];
    conf.forEach(([x, y, c, r]) => h.path(RR(-.24, -.14, .48, .28, .06), { fill: c, w: 0.45, rot: 0 }, h.group(`translate(${x},${y}) rotate(${r})`)));
    [[3.0, -4.5], [1.5, -6.3], [5.4, -5.4]].forEach(([x, y]) => h.circ(x, y, 0.16, { fill: '#ff7a59', w: 0.4 }));
  },
  'Pom-pom': h => {
    // grips the lower handle. Tilted up-right away from the face. The tassel color is customizable
    const g = h.group('rotate(36)');
    h.blob(RR(-.38, -1.6, .76, 2.6, .3), { fill: DARK, shade: 'M.06,-1.7 L.5,-1.7 L.5,1.1 L.06,1.1Z', shadeColor: DARK_D, w: 0.85 }, g);
    const cy = -4.1;
    // tassels: small fluffy outline with thin streamer lines radiating out
    const ball = fluffy(0, cy, 2.5, 24);
    h.blob(ball, { rim: [0.32, 0.32], hi: E(-.9, cy - 1.0, 1.0, .8), hiOpacity: 0.3 }, g);
    const bg = h.clip(ball, g);
    for (let i = 0; i < 40; i++) {
      const a = ((i * 360) / 40 + (i % 2) * 4) * (Math.PI / 180), r0 = (i % 3) * .35 + .2, r1 = 2.6;
      const bend = (i % 2 ? .25 : -.25);
      const x0 = Math.sin(a) * r0, y0 = cy - Math.cos(a) * r0, x1 = Math.sin(a) * r1, y1 = cy - Math.cos(a) * r1;
      h.path(`M${f2(x0)},${f2(y0)} Q${f2((x0 + x1) / 2 + Math.cos(a) * bend)},${f2((y0 + y1) / 2 + Math.sin(a) * bend)} ${f2(x1)},${f2(y1)}`, { stroke: i % 4 === 0 ? 'l' : 'd', w: i % 4 === 0 ? 0.45 : 0.35, opacity: i % 4 === 0 ? 0.85 : 0.6 }, bg);
    }
    h.path(E(0, cy, .5), { fill: 'd', stroke: 'n', opacity: 0.5 }, bg);
    h.path(ball, {}, g);
    // binding at the base
    h.blob(RR(-.5, -1.95, 1.0, .5, .15), { fill: 'dd', w: 0.75 }, g);
    h.path(sparkle(5.2, -5.6, 0.45), { fill: GOLD, w: 0.55 });
    h.path(sparkle(5.0, -1.6, 0.3), { fill: GOLD, w: 0.5 });
  },
  Dumbbell: h => {
    // grips the middle bar. The weight color is customizable
    const g = h.group('translate(.75,.35)');
    bar(h, 'M-2.4,0 L2.4,0', SILVER, 0.6, g, 1.4);
    h.path('M-1.0,-.12 H1.0', { stroke: '#fff', w: 0.2, opacity: 0.8 }, g);
    [-1, 1].forEach(sx => {
      // large weight -> small weight
      h.blob(RR(sx > 0 ? 1.05 : -1.75, -1.35, .7, 2.7, .25), { rim: [0.1, 0.16], hi: RR(sx > 0 ? 1.15 : -1.65, -1.2, .14, 2.2, .07), hiOpacity: 0.5 }, g);
      h.blob(RR(sx > 0 ? 1.75 : -2.3, -.95, .55, 1.9, .2), { fill: 'd', rim: [0.08, 0.12], shadeColor: 'dd', hi: RR(sx > 0 ? 1.83 : -2.22, -.82, .12, 1.4, .06), hiOpacity: 0.35 }, g);
      h.blob(RR(sx > 0 ? 2.3 : -2.6, -.3, .3, .6, .1), { fill: SILVER, shadeColor: SILVER_D, rim: [0.03, 0.05], w: 0.7 }, g);
    });
    // strength lines
    h.path('M3.7,-1.0 L4.3,-1.5 M3.9,.35 L4.7,.35 M3.7,1.7 L4.3,2.2', { stroke: 'k', w: 0.6 });
  },
  Pillow: h => {
    // held by the edge, in front. The cover color is customizable
    const g = h.group('rotate(-12) translate(.65,.15)');
    const pil = 'M.2,-3.6 C1.8,-3.25 3.6,-3.25 5.2,-3.6 C5.75,-2.6 5.75,-1.2 5.2,-.2 C3.6,-.55 1.8,-.55 .2,-.2 C-.35,-1.2 -.35,-2.6 .2,-3.6Z';
    h.blob(pil, { fill: 'l', rim: [0.28, 0.3], shadeColor: 'm', hi: 'M.6,-3.1 C2.0,-2.85 3.2,-2.85 4.3,-3.05 C3.2,-2.6 2.0,-2.6 .6,-2.8Z', hiOpacity: 0.7 }, g);
    const pg = h.clip(pil, g);
    [[1.0, -2.0], [2.2, -2.6], [2.6, -1.2], [3.8, -2.1], [4.7, -1.1], [1.6, -.9], [4.6, -2.9]].forEach(([x, y]) => h.path(star(x, y, .3), { fill: 'c', stroke: 'n', opacity: 0.85 }, pg));
    // wrinkles at the corners
    h.path('M.45,-3.2 L.95,-2.9 M.45,-.6 L.95,-.9 M4.95,-3.2 L4.45,-2.9 M4.95,-.6 L4.45,-.9', { stroke: 'm', w: 0.5 }, pg);
    h.path(pil, {}, g);
    // outline (customizable)
    h.path('M.35,-3.35 C1.9,-3.0 3.5,-3.0 5.05,-3.35 C5.5,-2.5 5.5,-1.3 5.05,-.45 C3.5,-.8 1.9,-.8 .35,-.45 C-.1,-1.3 -.1,-2.5 .35,-3.35Z', { stroke: 'c', w: 0.45, opacity: 0.9 }, g);
    // zzz (sleeping)
    h.text(5.9, -5.0, 'Z', 1.5, { fill: 'm', stroke: 'k', w: 0.7 });
    h.text(7.0, -6.4, 'Z', 1.05, { fill: 'm', stroke: 'k', w: 0.6 });
  },
  'Teddy bear': h => {
    // hugs the torso from the side (the hand is at the bottom-left of the torso). The ribbon color is customizable
    const g = h.group('translate(2.2,0) rotate(6)');
    const fur = { fill: BEAR, shadeColor: BEAR_D };
    // ears
    [-1, 1].forEach(sx => {
      h.blob(E(sx * 1.25, -6.2, .62), { ...fur, rim: [0.06, 0.08], w: 0.9 }, g);
      h.blob(E(sx * 1.25, -6.15, .32), { fill: BEAR_L, w: 0 }, g);
    });
    // legs
    [-1, 1].forEach(sx => {
      h.blob(E(sx * .95, -.55, .78, .62), { ...fur, rim: [0.08, 0.1], w: 0.9 }, g);
      h.blob(E(sx * 1.05, -.5, .4, .36), { fill: BEAR_L, w: 0.6 }, g);
    });
    // torso
    h.blob(E(0, -2.0, 1.6, 1.55), { ...fur, rim: [0.18, 0.18] }, g);
    h.blob(E(0, -1.75, .9, .85), { fill: BEAR_L, w: 0 }, g);
    // arms
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M-1.25,-3.1 C-2.0,-3.0 -2.35,-2.2 -2.1,-1.7 C-1.85,-1.35 -1.3,-1.6 -1.0,-2.2Z'), { ...fur, rim: [sx * 0.08, 0.1], w: 0.9 }, g));
    // head
    const head = E(0, -4.6, 1.9, 1.7);
    h.blob(head, { ...fur, rim: [0.2, 0.2], hi: 'M-1.4,-5.0 Q-1.2,-5.9 -.4,-6.1 Q-1.0,-5.7 -1.1,-4.9Z', hiOpacity: 0.45 }, g);
    h.blob(E(0, -4.05, .85, .62), { fill: BEAR_L, rim: [0.04, 0.06], shadeColor: '#d8b98e', w: 0.75 }, g);
    h.blob(E(0, -4.3, .3, .22), { fill: '#3a2a20', hi: E(-.08, -4.36, .1, .06), hiOpacity: 0.8, w: 0.5 }, g);
    h.path('M0,-4.1 V-3.85 M-.35,-3.65 Q-.18,-3.5 0,-3.85 Q.18,-3.5 .35,-3.65', { stroke: '#3a2a20', w: 0.5 }, g);
    [-1, 1].forEach(sx => {
      h.circ(sx * .75, -4.95, 0.2, { fill: '#2a1d14', stroke: 'n' }, g);
      h.circ(sx * .75 - .06, -5.02, 0.06, { fill: '#fff', stroke: 'n' }, g);
    });
    // stitching
    h.path('M0,-6.25 V-5.85 M0,-3.0 V-.9', { stroke: BEAR_D, w: 0.4 }, g);
    // ribbon (customizable)
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M0,-2.95 C-.45,-3.5 -1.2,-3.45 -1.15,-2.95 C-1.1,-2.45 -.45,-2.5 0,-2.95Z'), { rim: [sx * 0.06, 0.08], w: 0.8 }, g));
    h.blob(E(0, -2.95, .26, .22), { rim: [0.03, 0.04], w: 0.75 }, g);
  },
  'Baby bottle': h => {
    // item in front, with the hand peeking out from the bottom-left. The cap and nipple colors are customizable
    const g = h.group('translate(1.3,0) rotate(8)');
    // nipple
    h.blob('M-.45,-5.25 C-.45,-5.9 -.35,-6.15 -.2,-6.3 Q-.25,-6.8 0,-6.85 Q.25,-6.8 .2,-6.3 C.35,-6.15 .45,-5.9 .45,-5.25Z', { fill: '#f3d9a8', shade: 'M.12,-7 L.6,-7 L.6,-5.2 L.12,-5.2Z', shadeColor: '#dcb979', hi: 'M-.3,-5.4 Q-.3,-5.9 -.15,-6.05 Q-.18,-5.8 -.18,-5.4Z', hiOpacity: 0.7, w: 0.85 }, g);
    // cap (customizable)
    h.blob(RR(-1.2, -5.35, 2.4, 1.1, .28), { rim: [0.08, 0.14], hi: RR(-1.05, -5.25, 1.6, .16, .08), hiOpacity: 0.55 }, g);
    h.path('M-1.2,-4.8 H1.2', { stroke: 'd', w: 0.4 }, g);
    // bottle
    const bottle = 'M-1.05,-4.25 L1.05,-4.25 Q1.2,-3.6 1.05,-3.0 Q1.25,-2.0 1.15,-.6 Q1.1,0 .55,0 L-.55,0 Q-1.1,0 -1.15,-.6 Q-1.25,-2.0 -1.05,-3.0 Q-1.2,-3.6 -1.05,-4.25Z';
    h.path(bottle, { fill: '#eef6fb', stroke: 'n' }, g);
    const bg = h.clip(bottle, g);
    // milk
    h.path('M-1.5,-2.6 Q0,-2.8 1.5,-2.6 L1.5,.5 L-1.5,.5Z', { fill: '#fbf0d6', stroke: 'n' }, bg);
    h.path('M-1.5,-2.6 Q0,-2.8 1.5,-2.6 L1.5,-2.35 Q0,-2.55 -1.5,-2.35Z', { fill: '#fffaf0', stroke: 'n' }, bg);
    h.path('M.45,-4.3 Q.75,-2.0 .5,.1 L1.4,.1 L1.4,-4.3Z', { fill: '#cfdbe4', stroke: 'n', opacity: 0.6 }, bg);
    h.path('M-.75,-3.9 L-.7,-.5', { stroke: '#fff', w: 0.8, opacity: 0.9 }, bg);
    h.path(bottle, {}, g);
    // tick marks
    [-3.4, -2.8, -2.2, -1.6, -1.0].forEach((y, i) => h.path(`M.2,${y} H${i % 2 ? .55 : .75}`, { stroke: '#9fb2c2', w: 0.35 }, g));
    h.path(heart(-.15, -1.25, .6), { fill: 'l', stroke: 'n' }, g);
  },
  Briefcase: h => {
    // grips the handle; the bag hangs below. The bag color is customizable
    // handle
    h.path('M-1.0,1.25 L-1.0,.45 Q-1.0,-.35 -.3,-.35 L.3,-.35 Q1.0,-.35 1.0,.45 L1.0,1.25', { stroke: 'k', w: 1.9 });
    h.path('M-1.0,1.25 L-1.0,.45 Q-1.0,-.35 -.3,-.35 L.3,-.35 Q1.0,-.35 1.0,.45 L1.0,1.25', { stroke: 'dd', w: 0.65 });
    [-1, 1].forEach(sx => h.blob(RR(sx * 1.0 - .35, .95, .7, .45, .1), { fill: GOLD, rim: [0.03, 0.06], shadeColor: GOLD_D, w: 0.7 }));
    // body
    const body = RR(-3.0, 1.3, 6.0, 4.0, .4);
    h.blob(body, { rim: [0.25, 0.25], hi: RR(-2.8, 1.45, 4.5, .16, .08), hiOpacity: 0.45 });
    // flap
    h.blob('M-3.0,1.7 Q-3.0,1.3 -2.6,1.3 L2.6,1.3 Q3.0,1.3 3.0,1.7 L3.0,2.9 L-3.0,2.9Z', { fill: 'c', shade: 'M-3.1,2.65 L3.1,2.65 L3.1,3.0 L-3.1,3.0Z', w: 0.85 });
    h.path('M-2.7,1.6 H2.7', { stroke: 'l', w: 0.3, opacity: 0.6 });
    // stitching
    h.path('M-2.7,3.2 H2.7 M-2.7,5.0 H2.7', { stroke: 'l', w: 0.25, opacity: 0.6 });
    // clasp
    [-1.6, 1.6].forEach(x => {
      h.blob(RR(x - .38, 2.6, .76, .62, .1), { fill: GOLD, shadeColor: GOLD_D, rim: [0.04, 0.07], hi: RR(x - .28, 2.66, .4, .1, .05), hiOpacity: 0.8, w: 0.75 });
      h.path(`M${x - .14},2.9 H${x + .14}`, { stroke: GOLD_DD, w: 0.35 });
    });
  },
  Pointer: h => {
    // holds the grip, pointing up-right away from the face. The grip color is customizable
    const g = h.group('rotate(42)');
    // extendable rod (3 sections)
    [[-6.2, -9.6, .17], [-3.0, -6.4, .24], [-1.3, -3.2, .32]].forEach(([y0, y1, w]) => {
      const d = RR(-w, y1, w * 2, y0 - y1 + .2, w * .6);
      h.blob(d, { fill: SILVER, shade: `M${f2(w * .2)},${y1 - .1} L${w + .1},${y1 - .1} L${w + .1},${y0 + .3} L${f2(w * .2)},${y0 + .3}Z`, shadeColor: SILVER_D, hi: `M${f2(-w * .7)},${y1 + .2} L${f2(-w * .3)},${y1 + .2} L${f2(-w * .3)},${y0} L${f2(-w * .7)},${y0}Z`, hiOpacity: 0.85, w: 0.75 }, g);
    });
    // tip ball
    h.blob(E(0, -9.85, .42), { fill: RED, rim: [0.05, 0.06], shadeColor: RED_D, hi: E(-.12, -9.98, .13, .1), hiOpacity: 0.9, w: 0.8 }, g);
    // grip (customizable)
    h.blob(RR(-.48, -1.5, .96, 3.1, .38), { shade: 'M.1,-1.6 L.6,-1.6 L.6,1.7 L.1,1.7Z', hi: RR(-.33, -1.25, .14, 2.5, .07), hiOpacity: 0.5 }, g);
    h.path('M-.48,-.9 H.48 M-.48,1.0 H.48', { stroke: 'd', w: 0.4 }, g);
  },
  Teacup: h => {
    // item in front, with the hand peeking out from the bottom-left. The glaze color is customizable
    const g = h.group('translate(.35,0)');
    const cup = 'M-.15,-4.1 L3.25,-4.1 L2.95,-.75 Q2.9,-.35 2.5,-.35 L.6,-.35 Q.2,-.35 .15,-.75Z';
    h.blob(cup, { shade: 'M2.0,-4.3 Q2.4,-2.2 2.1,-.2 L3.4,-.2 L3.4,-4.3Z', hi: 'M.3,-3.7 L.65,-3.7 L.7,-1.0 L.45,-1.0Z', hiOpacity: 0.45 }, g);
    const cg = h.clip(cup, g);
    // unglazed clay at the bottom, and flowing glaze
    h.path('M-1,-1.4 Q.4,-1.1 .9,-1.5 Q1.5,-1.0 2.1,-1.4 Q2.6,-1.05 4,-1.4 L4,0 L-1,0Z', { fill: '#e4cfa9', stroke: 'n' }, cg);
    h.path('M2.4,-1.5 Q2.6,-.9 2.4,-.3 L4,-.3 L4,-1.5Z', { fill: '#c9ad7d', stroke: 'n' }, cg);
    // pattern
    [[.85, -2.6], [1.85, -3.0], [1.45, -1.9]].forEach(([x, y]) => h.path(`M${x - .25},${y} q.25,-.3 .5,0`, { stroke: 'l', w: 0.45, opacity: 0.85 }, cg));
    h.path(cup, {}, g);
    h.blob(RR(.65, -.42, 1.8, .3, .1), { fill: '#d4bb8f', w: 0.6 }, g);
    // rim and tea
    h.blob(E(1.55, -4.1, 1.7, .34), { fill: 'm', w: 0.85 }, g);
    h.blob(E(1.55, -4.06, 1.42, .24), { fill: TEA, shade: E(1.75, -4.0, 1.3, .2), shadeColor: TEA_D, w: 0 }, g);
    // tea stalk floating upright (a good-luck sign)
    h.path('M1.05,-4.12 L1.25,-3.98', { stroke: '#6b8a2e', w: 0.5 }, g);
    steam(h, 1.9, -4.8, 0.9);
  },
  'Beer mug': h => {
    // grips the handle. The handle color is customizable (the drink is fixed to amber)
    const hd = 'M.55,-3.7 Q-.6,-3.7 -.6,-2.6 L-.6,-1.2 Q-.6,-.1 .55,-.1';
    h.path(hd, { stroke: 'k', w: 2.2 });
    h.path(hd, { stroke: 'c', w: 0.9 });
    // glass
    const glass = RR(.5, -5.0, 3.6, 5.4, .35);
    h.path(glass, { fill: '#eef6fb', stroke: 'n' });
    const gg = h.clip(glass);
    h.path('M0,-4.1 L5,-4.1 L5,1 L0,1Z', { fill: '#f5b82e', stroke: 'n' }, gg);
    h.path('M3.0,-4.2 Q3.4,-2 3.1,.6 L4.3,.6 L4.3,-4.2Z', { fill: '#d98f12', stroke: 'n', opacity: 0.55 }, gg);
    [[1.3, -1.2, .14], [2.0, -2.4, .11], [2.5, -.7, .16], [1.6, -3.1, .1], [3.0, -1.8, .1]].forEach(([x, y, r]) => h.circ(x, y, r, { fill: '#fff', stroke: 'n', opacity: 0.6 }, gg));
    // thick base
    h.path('M0,-.3 L5,-.3 L5,1 L0,1Z', { fill: '#fff', stroke: 'n', opacity: 0.35 }, gg);
    h.path('M.95,-4.6 L.95,-.6', { stroke: '#fff', w: 0.9, opacity: 0.75 }, gg);
    [1.9, 2.9].forEach(x => h.path(`M${x},-3.7 L${x},-.7`, { stroke: '#fff', w: 0.35, opacity: 0.4 }, gg));
    h.path(glass, {});
    // foam
    const foam = 'M.35,-4.2 C.0,-4.7 .4,-5.4 1.0,-5.2 C1.2,-5.9 2.2,-5.9 2.4,-5.35 C2.8,-5.8 3.8,-5.6 3.75,-5.0 C4.4,-4.9 4.4,-4.1 3.9,-3.95 Q3.6,-3.6 3.3,-3.95 Q3.0,-3.5 2.6,-3.95 Q1.7,-3.7 1.3,-3.95 Q.75,-3.65 .35,-4.2Z';
    h.blob(foam, { fill: '#fff', rim: [0.1, 0.16], shadeColor: WHITE_D, hi: 'M.6,-4.8 Q.8,-5.2 1.2,-5.1 Q.95,-4.95 .85,-4.7Z', hiOpacity: 0.9 });
    // foam drips
    h.blob('M3.55,-4.0 Q3.6,-3.4 3.75,-3.3 Q3.95,-3.3 3.95,-3.6 L3.9,-4.0Z', { fill: '#fff', w: 0.6 });
    // cheers lines
    h.path('M4.7,-5.8 L5.3,-6.4 M5.0,-4.8 L5.8,-4.9', { stroke: 'k', w: 0.6 });
  },
  Bread: h => {
    // grips the paper bag part. The bag color is customizable
    const g = h.group('rotate(28)');
    const loaf = 'M-.95,1.8 L-.95,-5.8 C-.95,-7.1 .95,-7.1 .95,-5.8 L.95,1.8Z';
    h.blob(loaf, { fill: BUN, rim: [0.2, 0], shadeColor: BUN_D, hi: 'M-.65,-5.8 Q-.6,-6.6 -.15,-6.75 Q-.45,-6.4 -.45,-5.7Z', hiOpacity: 0.6 }, g);
    const lg = h.clip(loaf, g);
    // slashes (scoring)
    [-5.6, -4.4, -3.2, -2.0].forEach(y => {
      const d = `M-.5,${f2(y + .35)} Q0,${f2(y - .25)} .5,${f2(y - .45)}`;
      h.path(d, { stroke: '#fbe3b8', w: 0.6 }, lg);
      h.path(`M-.45,${f2(y + .5)} Q0,${f2(y - .05)} .5,${f2(y - .25)}`, { stroke: BUN_D, w: 0.3 }, lg);
    });
    h.path(loaf, {}, g);
    // paper bag (customizable)
    const bag = 'M-1.25,-1.2 L1.25,-1.5 L1.35,2.6 L-1.35,2.6Z';
    h.blob(bag, { fill: 'l', rim: [0.18, 0], shadeColor: 'm', hi: 'M-1.0,-.9 L-.75,-.95 L-.85,2.3 L-1.1,2.3Z', hiOpacity: 0.5 }, g);
    h.path('M-1.25,-1.2 L-.85,-.85 L-.45,-1.25 L-.05,-.95 L.35,-1.38 L.8,-1.05 L1.25,-1.5', { stroke: 'k', w: 0.7 }, g);
    h.path('M-1.25,.2 L1.3,-.05 M-1.3,.6 L1.3,.35', { stroke: 'c', w: 0.45 }, g);
    h.path(heart(.05, 1.55, .7), { fill: 'c', stroke: 'n' }, g);
  },
  'Steamed bun': h => {
    // the hand peeks out from the left edge of the plate. The plate color is customizable
    // plate
    h.blob(E(2.6, -.75, 3.1, .9), { rim: [0, 0.22], hi: E(1.7, -1.05, 1.5, .26), hiOpacity: 0.4 });
    h.path(E(2.6, -.88, 2.45, .58), { stroke: 'd', w: 0.45, opacity: 0.8 });
    // buns (back -> front)
    const bun = (x: number, y: number, s: number, mark: boolean) => {
      const d = `M${f2(x - 1.25 * s)},${y} C${f2(x - 1.35 * s)},${f2(y - 1.5 * s)} ${f2(x + 1.35 * s)},${f2(y - 1.5 * s)} ${f2(x + 1.25 * s)},${y} Q${x},${f2(y + .32 * s)} ${f2(x - 1.25 * s)},${y}Z`;
      h.blob(d, { fill: '#f6e3c4', rim: [0.12 * s, 0.14 * s], shadeColor: '#dcc097', hi: E(x - .5 * s, y - .85 * s, .35 * s, .18 * s), hiOpacity: 0.7, w: 0.9 });
      if (mark) {
        // branded mark
        h.path(E(x, y - .62 * s, .36 * s, .28 * s), { stroke: '#8a5a30', w: 0.5 });
        h.circ(x, y - .62 * s, .08 * s, { fill: '#8a5a30', stroke: 'n' });
      }
    };
    bun(3.6, -1.1, 1.15, false);
    bun(1.95, -.7, 1.3, true);
    steam(h, 2.8, -2.9, 0.9);
  },
  Radio: h => {
    // grips the top handle; the body hangs below. The body color is customizable
    // antenna
    h.path('M2.3,1.4 L4.8,-3.6', { stroke: 'k', w: 0.9 });
    h.path('M2.3,1.4 L4.8,-3.6', { stroke: SILVER, w: 0.35 });
    h.circ(4.85, -3.7, 0.22, { fill: SILVER, w: 0.6 });
    // handle
    h.path('M-1.4,1.4 L-1.4,.5 Q-1.4,-.3 -.6,-.3 L.6,-.3 Q1.4,-.3 1.4,.5 L1.4,1.4', { stroke: 'k', w: 1.8 });
    h.path('M-1.4,1.4 L-1.4,.5 Q-1.4,-.3 -.6,-.3 L.6,-.3 Q1.4,-.3 1.4,.5 L1.4,1.4', { stroke: DARK, w: 0.6 });
    // body
    const body = RR(-2.9, 1.2, 5.8, 3.6, .5);
    h.blob(body, { rim: [0.25, 0.25], hi: RR(-2.7, 1.35, 4.2, .16, .08), hiOpacity: 0.5 });
    // speaker
    h.blob(E(-1.2, 3.0, 1.25), { fill: '#e9e2d4', rim: [0.08, 0.1], shadeColor: '#cfc5b2', w: 0.8 });
    const sg = h.clip(E(-1.2, 3.0, 1.05));
    for (let y = 2.0; y < 4.1; y += 0.32) h.path(`M-2.4,${f2(y)} H0`, { stroke: '#a99f8c', w: 0.3 }, sg);
    h.path(E(-1.2, 3.0, 1.05), { stroke: '#a99f8c', w: 0.4 });
    // dial and knobs
    h.blob(RR(.4, 1.85, 2.0, .8, .12), { fill: '#fff7d6', w: 0.7 });
    for (let x = .65; x < 2.3; x += 0.3) h.path(`M${f2(x)},1.95 V2.2`, { stroke: '#8a94a2', w: 0.3 });
    h.path('M1.5,1.9 V2.6', { stroke: RED, w: 0.4 });
    [[.85, 3.65], [1.95, 3.65]].forEach(([x, y]) => {
      h.blob(E(x, y, .45), { fill: DARK, rim: [0.04, 0.06], shadeColor: DARK_D, hi: E(x - .12, y - .14, .14, .1), hiOpacity: 0.5, w: 0.75 });
      h.path(`M${x},${y} L${x},${f2(y - .35)}`, { stroke: SILVER, w: 0.35 });
    });
    // musical notes
    h.path('M4.0,-.4 V-1.9 L5.0,-2.2 V-.7', { stroke: 'k', w: 0.6 });
    h.blob(E(3.75, -.35, .32, .24), { fill: 'k', w: 0 });
    h.blob(E(4.75, -.65, .32, .24), { fill: 'k', w: 0 });
  },
};
