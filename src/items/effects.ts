import { shade, type Helpers } from '../svg';
import { E, GOLD, GOLD_D, RR, SILVER, SILVER_D, WHITE_D, drop, f2, fluffy, heart, mx, sparkle, star } from './shapes';

/* =====================================================================
   Effects (manga symbols): origin = head center, unit = head radius R, does not follow head tilt
   Only effects covering the whole body (BODY_FX: circle, cross, focus lines, applause, speed lines) are drawn in "body coordinates":
     origin = center of the visible figure (head top to toes), unit = 1/5 of the standing-pose height
     (about the same as the head radius at 2.5 heads tall; standing: head top ≈ -2.5, feet ≈ +2.5)
   In body coordinates, the second argument gives hand and foot positions (so effects can fit any body type or pose)
   ===================================================================== */
type Pt = [number, number];
/** Figure extent and limb positions in body coordinates (computed and passed in by figure.ts) */
export interface FxBody {
  top: number;
  bottom: number;
  left: number;
  right: number;
  /** Wrists [left, right] */
  hands: [Pt, Pt];
  /** Toes [left, right] */
  feet: [Pt, Pt];
}
/** Values for 2.5 heads tall, standing (used when the body is unknown, e.g. thumbnail color checks) */
export const STD_BODY: FxBody = { top: -2.5, bottom: 2.5, left: -1, right: 1, hands: [[-1.04, 1.7], [1.04, 1.7]], feet: [[-0.2, 2.4], [0.2, 2.4]] };
/** Effects drawn in body coordinates */
export const BODY_FX = new Set(['Circle', 'Cross', 'Focus lines', 'Clap', 'Speed lines']);
export type FxDraw = (h: Helpers, b?: FxBody) => void;
const SWEAT = '#7cc8ff', SWEAT_D = '#3f9be0';
const ANGER = '#ff3b3b', ANGER_D = '#c81e2a';
const SAKURA = '#ffc4d4', SAKURA_D = '#f08aa8';
const SOUL = '#f4f8ff', SOUL_D = '#c9d4e8';

/** Outlined line: a thin colored line over a thick black one (question mark, note stems, etc.) */
const inkLine = (h: Helpers, d: string, color: string, w: number, parent?: Element) => {
  h.path(d, { stroke: 'k', w: w + 1.4 }, parent);
  h.path(d, { stroke: color, w }, parent);
};
/** Sweat/tear drop (the pointed tip direction is rotated by rot) */
const tear = (h: Helpers, x: number, y: number, s: number, rot = 0) => {
  const g = h.group(`translate(${x},${y}) rotate(${rot})`);
  h.blob(drop(0, 0, s), {
    fill: SWEAT, rim: [0.05 * s, 0.08 * s], shadeColor: SWEAT_D, w: 0.8,
    hi: E(-0.12 * s, 0.1 * s, 0.06 * s, 0.12 * s), hiOpacity: 0.9,
  }, g);
  h.circ(0.1 * s, 0.32 * s, 0.035 * s, { fill: '#fff', stroke: 'n', opacity: 0.8 }, g);
};
/** Question mark shape (drawn around the center) */
const QMARK = 'M-.2,-.24 Q-.2,-.52 .02,-.52 Q.24,-.52 .24,-.3 Q.24,-.14 .06,-.06 Q0,-.02 0,.1';
const qmark = (h: Helpers, g: Element) => {
  inkLine(h, QMARK, 'c', 1.6, g);
  h.path('M-.15,-.3 Q-.12,-.45 .0,-.46', { stroke: '#fff', w: 0.45, opacity: 0.7 }, g);
  h.blob(E(0, 0.3, 0.08), { fill: 'c', w: 0.9, hi: E(-0.025, 0.275, 0.025), hiOpacity: 0.7 }, g);
};
/** Exclamation mark shape (drawn around the center) */
const bang = (h: Helpers, g: Element) => {
  h.blob('M-.1,-.56 L.1,-.56 Q.16,-.56 .14,-.48 L.05,.08 L-.05,.08 L-.14,-.48 Q-.16,-.56 -.1,-.56Z', {
    fill: 'c', shade: 'M.03,-.6 L.2,-.6 L.08,.1 L0,.1Z', w: 0.9,
    hi: 'M-.08,-.5 L-.03,-.5 L-.02,-.2 L-.05,-.2Z', hiOpacity: 0.65,
  }, g);
  h.blob(E(0, .26, .085), { fill: 'c', w: 0.9, hi: E(-.025, .235, .025), hiOpacity: 0.7 }, g);
};
/** Lightning bolt shape */
const BOLT = 'M.02,-.52 L-.28,.08 L-.04,.06 L-.16,.54 L.3,-.14 L.06,-.12 L.24,-.52Z';
/** Cherry blossom petal (notched tip) */
const PETAL = 'M0,.5 C-.34,.3 -.38,-.2 -.13,-.5 L0,-.36 L.13,-.5 C.38,-.2 .34,.3 0,.5Z';

/** Deterministic pseudo-random sequence (same shape every time) */
const rand = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** Ring (donut): the inner contour is reversed to punch a hole */
const ringPath = (cx: number, cy: number, r1: number, r2: number) =>
  `${E(cx, cy, r1)} M${f2(cx - r2)},${f2(cy)} a${f2(r2)},${f2(r2)} 0 1 1 ${f2(2 * r2)},0 a${f2(r2)},${f2(r2)} 0 1 1 ${f2(-2 * r2)},0Z`;
/** Pointed ray of light extending outward from the center (angle 0° = straight up, clockwise) */
const ray = (a: number, r1: number, r2: number, wd: number) => {
  const p = (r: number, da: number) => {
    const t = ((a + da) * Math.PI) / 180;
    return `${f2(Math.sin(t) * r)},${f2(-Math.cos(t) * r)}`;
  };
  const da = (wd / r1) * 57.3;
  return `M${p(r1, -da)} L${p(r2, 0)} L${p(r1, da)} Q${p(r1 * 0.97, 0)} ${p(r1, -da)}Z`;
};
/** Arc around the center (angle 0° = straight up, clockwise) */
const arcD = (r: number, a1: number, a2: number) => {
  const p = (a: number) => `${f2(Math.sin((a * Math.PI) / 180) * r)},${f2(-Math.cos((a * Math.PI) / 180) * r)}`;
  return `M${p(a1)} A${r},${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p(a2)}`;
};
const SNOW = '#ffffff', SNOW_D = '#cfe0f0', SNOW_K = '#7fa6c8';
const CONFETTI = ['#ff5c8a', '#ffd23f', '#4cc3ff', '#6edc8c', '#b38cff', '#ff9a3a'];
const GLOOM = '#4b4f86', GLOOM_D = '#2e3160';
const FEVER = '#ff4a3a';

export const EFFECTS: Record<string, FxDraw> = {
  Sweat: h => {
    tear(h, 1.2, -.6, 0.76, -6);
    tear(h, 1.5, -1.02, 0.42, 4);
    tear(h, 1.62, -.4, 0.22, -10);
  },
  'Anger mark': h => {
    // Four thick arcs bulging inward (anger vein)
    const g = h.group('translate(-1.0,-1.0) rotate(10) scale(1.08)');
    const arc = 'M.1,-.62 Q-.02,.02 .62,-.1 Q.24,-.24 .1,-.62Z';
    [0, 90, 180, 270].forEach(a => h.blob(arc, {
      fill: ANGER, shadeColor: ANGER_D, shade: 'M.3,-.7 L.7,-.7 L.7,-.06 L.3,-.06Z', w: 0.85,
      hi: 'M.1,-.5 Q.08,-.2 .2,-.12 Q.12,-.24 .12,-.5Z', hiOpacity: 0.6,
    }, h.group(`rotate(${a})`, g)));
  },
  Heart: h => {
    const ht = (x: number, y: number, s: number, r: number) => {
      const g = h.group(`translate(${x},${y}) rotate(${r})`);
      h.blob(heart(0, 0, s * 0.85), {
        rim: [0.05 * s, 0.08 * s], w: 0.85,
        hi: E(-0.3 * s, -0.28 * s, 0.11 * s, 0.07 * s), hiOpacity: 0.85,
      }, g);
      h.circ(-0.13 * s, -0.36 * s, 0.03 * s, { fill: '#fff', stroke: 'n', opacity: 0.85 }, g);
    };
    ht(1.3, -1.05, 0.64, 12); ht(1.7, -0.44, 0.4, 22); ht(-1.36, -0.92, 0.46, -14);
    h.path(sparkle(-1.0, -1.42, .1), { fill: 'l', w: 0.45 });
    h.path(sparkle(1.86, -1.02, .08), { fill: 'l', w: 0.45 });
  },
  Sparkles: h => {
    const st = (x: number, y: number, s: number) => {
      h.blob(sparkle(x, y, s), { fill: GOLD, shade: `M${x},${f2(y - s)} L${f2(x + s)},${y} L${x},${f2(y + s)}Z`, shadeColor: '#ffbf1f', w: 0.75 });
      h.path(sparkle(x, y, s * 0.42), { fill: '#fffbe0', stroke: 'n' });
    };
    st(-1.36, -0.95, 0.34); st(1.4, -1.15, 0.42); st(1.64, -0.36, 0.22); st(-1.6, -0.2, 0.2);
    [[1.0, -1.52], [-1.0, -1.44], [1.84, -0.86]].forEach(([x, y]) => h.circ(x, y, 0.055, { fill: GOLD, w: 0.5 }));
    h.path('M-.82,-1.7 v.14 M-.89,-1.63 h.14 M1.86,-1.5 v.12 M1.8,-1.44 h.12', { stroke: GOLD_D, w: 0.6 });
  },
  'Music notes': h => {
    // Eighth note
    const g1 = h.group('translate(1.3,-.62) rotate(-8)');
    const flag = 'M.13,-.04 V-.74 C.24,-.6 .44,-.56 .44,-.34 C.44,-.24 .4,-.2 .38,-.16';
    inkLine(h, flag, 'c', 1.2, g1);
    h.blob(E(0, 0, .19, .14), { fill: 'c', rim: [0.02, 0.03], w: 0.9, hi: E(-.06, -.04, .06, .03), hiOpacity: 0.75 }, h.group('rotate(-22)', g1));
    // Beamed pair of notes
    const g2 = h.group('translate(-1.62,-.72) rotate(6)');
    h.path('M.12,-.02 V-.6 M.62,-.12 V-.7', { stroke: 'k', w: 2.6 }, g2);
    h.blob('M.08,-.66 L.66,-.76 L.66,-.62 L.08,-.52Z', { fill: 'c', w: 0.8, hi: 'M.1,-.64 L.64,-.74 L.64,-.71 L.1,-.61Z', hiOpacity: 0.5 }, g2);
    h.path('M.12,-.02 V-.6 M.62,-.12 V-.7', { stroke: 'c', w: 1.2 }, g2);
    [[0, .02], [.5, -.08]].forEach(([x, y]) =>
      h.blob(E(0, 0, .15, .11), { fill: 'c', rim: [0.02, 0.03], w: 0.9, hi: E(-.05, -.03, .05, .025), hiOpacity: 0.75 }, h.group(`translate(${x},${y}) rotate(-22)`, g2)));
    // Small flying note
    h.circ(1.0, -1.38, .05, { fill: 'c', w: 0.5 });
    h.circ(-.92, -1.6, .045, { fill: 'c', w: 0.5 });
  },
  'Question mark': h => {
    qmark(h, h.group('translate(1.38,-1.02) rotate(12) scale(1.25)'));
    qmark(h, h.group('translate(1.84,-.4) rotate(22) scale(.7)'));
  },
  Exclamation: h => {
    bang(h, h.group('translate(1.36,-1.0) rotate(10) scale(1.2)'));
    bang(h, h.group('translate(1.8,-.36) rotate(20) scale(.66)'));
    h.path('M1.0,-1.5 l-.1,-.14 M1.82,-1.18 l.14,-.08', { stroke: 'k', w: 0.8 });
  },
  Zzz: h => {
    const z = 'M-.3,-.3 L.3,-.3 L.3,-.17 L-.08,.17 L.3,.17 L.3,.3 L-.3,.3 L-.3,.17 L.08,-.17 L-.3,-.17Z';
    [[1.18, -1.0, 0.62, -8], [1.56, -1.38, 0.48, 6], [1.86, -1.7, 0.36, -4]].forEach(([x, y, s, r]) =>
      h.blob(z, {
        fill: 'c', rim: [0.04, 0.05], w: 0.85 / s,
        hi: 'M-.28,-.28 L.28,-.28 L.28,-.23 L-.28,-.23Z', hiOpacity: 0.55,
      }, h.group(`translate(${x},${y}) rotate(${r}) scale(${s})`)));
    // Small bubble like a snot bubble
    h.circ(.98, -1.42, .07, { fill: '#fff', w: 0.55 });
    h.circ(1.2, -1.7, .045, { fill: '#fff', w: 0.5 });
  },
  Idea: h => {
    const g = h.group('translate(0,-2.0)');
    [-64, -32, 0, 32, 64].forEach(a => h.blob('M-.055,-.6 L0,-.92 L.055,-.6Z', { fill: GOLD, shade: 'M0,-1 L.1,-1 L.1,-.5 L0,-.5Z', shadeColor: GOLD_D, w: 0.6 }, h.group(`rotate(${a})`, g)));
    const bulb = 'M0,-.44 C-.3,-.44 -.44,-.22 -.42,-.02 C-.4,.16 -.22,.26 -.2,.42 L.2,.42 C.22,.26 .4,.16 .42,-.02 C.44,-.22 .3,-.44 0,-.44Z';
    // Light umbrella
    h.circ(0, -.04, .6, { fill: '#fff3a8', stroke: 'n', opacity: 0.45 }, g);
    h.blob(bulb, {
      fill: '#ffe066', rim: [0.06, 0.08], shadeColor: '#ffc83a',
      hi: 'M-.3,-.06 C-.32,-.24 -.2,-.34 -.06,-.36 C-.18,-.28 -.24,-.18 -.22,-.04Z', hiOpacity: 0.9, w: 0.85,
    }, g);
    h.circ(.2, -.26, .035, { fill: '#fff', stroke: 'n', opacity: 0.9 }, g);
    h.path('M-.1,.36 L-.1,.12 Q-.05,.02 0,.12 Q.05,.02 .1,.12 L.1,.36', { stroke: '#e0a21a', w: 0.6 }, g);
    h.blob(RR(-.21, .42, .42, .22, .05), { fill: SILVER, shade: 'M0,.4 L.3,.4 L.3,.7 L0,.7Z', shadeColor: SILVER_D, w: 0.8 }, g);
    h.path('M-.2,.5 L.2,.48 M-.2,.58 L.2,.56', { stroke: SILVER_D, w: 0.5 }, g);
    h.blob('M-.1,.64 L.1,.64 Q.08,.74 0,.74 Q-.08,.74 -.1,.64Z', { fill: 'k', w: 0.6 }, g);
  },
  Frustration: h => {
    const c = fluffy(-.95, -1.62, 0.44, 9, 12);
    h.blob(c, { fill: '#eef0f4', rim: [0.03, 0.06], shadeColor: '#d6dae2', hi: E(-1.12, -1.82, .12, .07), hiOpacity: 0.8, w: 0.9 });
    // Swirly scribble
    h.path('M-1.2,-1.6 C-1.3,-1.86 -.92,-1.94 -.86,-1.74 C-.8,-1.52 -1.2,-1.42 -1.12,-1.7 C-1.06,-1.9 -.66,-1.84 -.7,-1.6 C-.74,-1.36 -1.08,-1.38 -1.02,-1.6', { stroke: '#6a7080', w: 0.6 });
    h.blob(E(-.5, -1.06, .12, .1), { fill: '#eef0f4', rim: [0.01, 0.02], shadeColor: '#d6dae2', w: 0.8 });
    h.blob(E(-.33, -.86, .065, .055), { fill: '#eef0f4', w: 0.7 });
  },
  Shock: h => {
    const head = E(0, 0, 0.95);
    const g = h.clip(head);
    h.path('M-1,-1 H1 V-.24 Q0,-.38 -1,-.24Z', { fill: '#4a5bd0', stroke: 'n', opacity: 0.22 }, g);
    // Add a white outline so it stays visible over a filled head
    const lines = [[-0.7, -0.5], [-0.56, -0.36], [-0.42, -0.5], [-0.28, -0.34], [-0.14, -0.46], [0, -0.32], [0.14, -0.46], [0.28, -0.34], [0.42, -0.5], [0.56, -0.36], [0.7, -0.5]]
      .map(([x, y]) => `M${x},-1 L${x},${y}`).join(' ');
    h.path(lines, { stroke: '#fff', w: 1.1, opacity: 0.7 }, g);
    h.path(lines, { stroke: '#4a5bd0', w: 0.55 }, g);
  },
  'Shake lines': h => [-1, 1].forEach(s => {
    // Crescent-shaped line with a tapered tip
    const cr = (x: number, y: number, len: number, b: number) => {
      const t = y - len / 2, bt = y + len / 2;
      h.blob(`M${x},${f2(t)} Q${f2(x + s * b * 2)},${y} ${x},${f2(bt)} Q${f2(x + s * b * 1.35)},${y} ${x},${f2(t)}Z`, { fill: 'k', w: 0.3 });
    };
    cr(s * 1.22, -.2, .5, .14);
    cr(s * 1.46, -.2, .8, .2);
    cr(s * 1.74, -.2, .36, .1);
  }),
  Woozy: h => {
    h.ellipse(0, -1.22, 0.98, 0.24, { stroke: 'k', w: 1.6, opacity: 0.35 });
    h.ellipse(0, -1.22, 0.98, 0.24, { stroke: '#d8dde6', w: 0.7 });
    [[-.92, -1.18, .18, -12], [.12, -1.46, .21, 6], [.86, -1.08, .16, 18]].forEach(([x, y, r, a]) => {
      const g = h.group(`translate(${x},${y}) rotate(${a})`);
      h.blob(star(0, 0, r), { fill: GOLD, shadeColor: GOLD_D, rim: [0.02, 0.03], shade: `M0,0 L${f2(r)},0 L${f2(r)},${f2(r)} L0,${f2(r)}Z`, hi: E(-r * .25, -r * .3, r * .12, r * .08), hiOpacity: 0.8, w: 0.75 }, g);
    });
    h.path(sparkle(-.4, -1.55, .08), { fill: GOLD, w: 0.45 });
    h.path(sparkle(.56, -1.5, .06), { fill: GOLD, w: 0.4 });
    // Small swirls
    h.path('M1.36,-1.32 a.08,.08 0 1 1 .08,.1 a.14,.14 0 1 1 -.16,-.2', { stroke: 'k', w: 0.6 });
  },
  Huffy: h => [-1, 1].forEach(sx => {
    // Cluster of steam growing outward from the head
    [[1.12, -.86, .1, 0], [1.34, -1.1, .17, 10], [1.64, -1.44, .23, 20]].forEach(([x, y, r, rot], i) => {
      const c = fluffy(sx * x, y, r, i ? 8 : 6, rot);
      h.blob(c, { fill: '#fff', rim: [sx * 0.02, 0.035], shadeColor: WHITE_D, hi: E(sx * x - sx * r * .3, y - r * .35, r * .25, r * .15), hiOpacity: 0.9, w: 0.8 });
    });
    h.path(mx(sx, 'M1.86,-1.1 l.12,.04 M1.78,-.92 l.1,.08'), { stroke: 'k', w: 0.7 });
  }),
  Flustered: h => {
    tear(h, 1.28, -.62, .5, 30);
    tear(h, 1.62, -1.0, .34, 40);
    tear(h, -1.3, -.7, .44, -30);
    tear(h, -1.58, -1.08, .3, -40);
    // Lines showing scattering motion
    h.path('M1.08,-1.0 l-.06,-.16 M1.28,-1.12 l-.02,-.16 M-1.08,-1.02 l.06,-.16 M-1.28,-1.16 l.02,-.16', { stroke: 'k', w: 0.75 });
  },
  Gloomy: h => {
    const cloud = 'M-.86,-1.6 C-1.1,-1.6 -1.18,-1.9 -.96,-2.02 C-.98,-2.32 -.62,-2.44 -.42,-2.26 C-.3,-2.56 .24,-2.6 .36,-2.28 C.58,-2.44 .94,-2.3 .88,-2.0 C1.12,-1.92 1.08,-1.6 .86,-1.6Z';
    h.blob(cloud, { fill: '#9aa3b0', shade: 'M-1.2,-1.78 Q0,-1.7 1.2,-1.78 L1.2,-1.5 L-1.2,-1.5Z', shadeColor: '#7c8594', hi: 'M-.7,-2.1 C-.66,-2.24 -.5,-2.3 -.36,-2.22 C-.5,-2.2 -.6,-2.14 -.64,-2.04Z', hiOpacity: 0.45 });
    h.path('M-.1,-2.3 C.0,-2.4 .14,-2.4 .22,-2.32', { stroke: '#c3c9d2', w: 0.7 });
    // Raindrops
    [[-.6, -1.38, 10], [-.18, -1.3, 10], [.26, -1.38, 10], [.66, -1.32, 10]].forEach(([x, y, r]) =>
      h.blob(drop(0, 0, .16), { fill: SWEAT, shadeColor: SWEAT_D, rim: [0.01, 0.015], w: 0.6 }, h.group(`translate(${x},${y}) rotate(${r})`)));
  },
  'Fired up': h => [-1, 1].forEach(sx => {
    const outer = mx(sx, 'M1.12,.1 C.94,-.3 1.08,-.72 1.3,-.98 C1.3,-.74 1.4,-.62 1.5,-.76 C1.64,-1.0 1.56,-1.32 1.46,-1.56 C1.86,-1.26 2.0,-.74 1.84,-.32 C1.72,-.02 1.44,.14 1.12,.1Z');
    h.blob(outer, { fill: '#ff6a2a', rim: [sx * -0.04, 0.06], shadeColor: '#e0461a', w: 0.85 });
    h.blob(mx(sx, 'M1.26,.0 C1.16,-.24 1.24,-.46 1.38,-.6 C1.42,-.44 1.5,-.4 1.56,-.5 C1.64,-.64 1.62,-.82 1.58,-.96 C1.8,-.74 1.84,-.4 1.72,-.18 C1.62,-.02 1.44,.04 1.26,.0Z'), { fill: '#ffd23f', w: 0 });
    h.blob(mx(sx, 'M1.38,-.06 C1.32,-.2 1.38,-.32 1.46,-.38 C1.5,-.3 1.56,-.28 1.6,-.34 C1.66,-.24 1.62,-.1 1.56,-.06 C1.5,-.02 1.44,-.02 1.38,-.06Z'), { fill: '#fff6c8', w: 0 });
    // Sparks
    h.circ(sx * 1.2, -1.36, .045, { fill: '#ff9a3a', w: 0.45 });
    h.circ(sx * 2.0, -1.16, .035, { fill: '#ff9a3a', w: 0.4 });
  }),
  Cozy: h => {
    // Small flower with changeable color
    [[1.38, -1.02, .3, 10], [-1.42, -.84, .24, -14], [1.66, -.34, .17, 30], [-.9, -1.5, .15, 0]].forEach(([x, y, s, r]) => {
      const g = h.group(`translate(${x},${y}) rotate(${r}) scale(${s})`);
      for (let i = 0; i < 5; i++) {
        const pg = h.group(`rotate(${i * 72})`, g);
        h.blob('M0,-.12 C-.36,-.3 -.4,-.84 0,-.96 C.4,-.84 .36,-.3 0,-.12Z', { fill: 'l', shadeColor: 'm', rim: [0.03, 0.06], w: 0.8 / s }, pg);
        h.path('M0,-.24 L0,-.56', { stroke: 'm', w: 0.6 / s }, pg);
      }
      h.blob(E(0, 0, .26), { fill: GOLD, rim: [0.03, 0.05], shadeColor: GOLD_D, hi: E(-.08, -.08, .07), hiOpacity: 0.8, w: 0.8 / s }, g);
    });
    h.circ(1.0, -1.5, .045, { fill: 'l', w: 0.45 });
    h.circ(-1.78, -1.2, .04, { fill: 'l', w: 0.45 });
  },
  Heartbeat: h => {
    h.blob(heart(1.36, -.92, .78), { rim: [0.04, 0.07], hi: E(1.12, -1.12, .08, .055), hiOpacity: 0.85, w: 0.9 });
    h.circ(1.22, -1.18, .025, { fill: '#fff', stroke: 'n', opacity: 0.9 });
    // Heartbeat lines
    [[1.36, -1.56, 0], [1.94, -1.28, 55], [2.04, -.7, 100], [.8, -1.32, -55]].forEach(([x, y, r]) =>
      inkLine(h, 'M0,-.08 L0,.08', 'c', 0.8, h.group(`translate(${x},${y}) rotate(${r})`)));
    h.blob(heart(-1.4, -.84, .44), { rim: [0.03, 0.05], hi: E(-1.53, -.96, .05, .035), hiOpacity: 0.8, w: 0.85 });
  },
  '？！': h => {
    qmark(h, h.group('translate(1.2,-1.0) rotate(-6) scale(1.2)'));
    bang(h, h.group('translate(1.72,-1.04) rotate(12) scale(1.2)'));
  },

  /* ---------- Additional manga symbols ---------- */
  Lightning: h => {
    const bolt = (x: number, y: number, s: number, r: number) => {
      const g = h.group(`translate(${x},${y}) rotate(${r}) scale(${s})`);
      h.blob(BOLT, {
        fill: GOLD, rim: [0.03, 0.04], shade: 'M.06,-.12 L.3,-.14 L-.16,.54Z', shadeColor: GOLD_D, w: 0.9 / s,
        hi: 'M.05,-.48 L.13,-.48 L-.14,.02 L-.2,.02Z', hiOpacity: 0.75,
      }, g);
    };
    bolt(1.4, -1.08, 1.35, 18);
    bolt(-1.42, -1.0, 0.9, -16);
    // Flashing lines
    h.path('M2.0,-1.5 l.18,-.1 M2.06,-1.0 l.2,.02 M.84,-1.72 l-.1,-.16 M-1.92,-1.3 l-.16,-.08 M-1.02,-1.56 l.06,-.16', { stroke: 'k', w: 0.8 });
  },
  Tears: h => [-1, 1].forEach(sx => {
    // Tears flying outward from eye level
    tear(h, sx * 1.16, -.02, .36, sx * -55);
    tear(h, sx * 1.5, .22, .27, sx * -65);
    tear(h, sx * 1.3, .56, .2, sx * -40);
  }),
  '…': h => {
    [[1.12, -1.18], [1.42, -1.18], [1.72, -1.18]].forEach(([x, y]) =>
      h.blob(E(x, y, .1), { fill: 'c', rim: [0.02, 0.03], hi: E(x - .03, y - .035, .035, .025), hiOpacity: 0.75, w: 0.85 }));
  },
  Steaming: h => {
    // Steam rising and swaying
    [[-.48, -1.12, .78, 1], [0, -1.2, .9, -1], [.48, -1.12, .78, 1]].forEach(([x, y, len, s]) => {
      const q = len / 4;
      const d = `M${x},${y} C${f2(x + s * .14)},${f2(y - q)} ${f2(x - s * .14)},${f2(y - 2 * q)} ${x},${f2(y - 2 * q - q * .3)} S${f2(x + s * .12)},${f2(y - 3.6 * q)} ${f2(x - s * .02)},${f2(y - len)}`;
      h.path(d, { stroke: '#aab2bf', w: 1.5 });
      h.path(d, { stroke: '#e4e8ee', w: 0.5 });
    });
  },
  Bubbles: h => {
    [[1.36, -.96, .34], [1.76, -1.5, .2], [-1.4, -1.1, .26], [1.86, -.46, .13], [-1.76, -.56, .13], [-.96, -1.6, .1]].forEach(([x, y, r]) => {
      h.circ(x, y, r, { fill: '#d9f2ff', stroke: 'n', opacity: 0.55 });
      // Rainbow-colored sheen
      h.path(`M${f2(x + r * .2)},${f2(y + r * .82)} A${r * .84},${r * .84} 0 0 0 ${f2(x + r * .82)},${f2(y + r * .2)}`, { stroke: '#ffb3d9', w: 1.2, opacity: 0.7 });
      h.path(`M${f2(x - r * .7)},${f2(y + r * .5)} A${r * .84},${r * .84} 0 0 0 ${f2(x - r * .1)},${f2(y + r * .84)}`, { stroke: '#a8ecd8', w: 1.0, opacity: 0.7 });
      h.circ(x, y, r, { stroke: '#4f8fc0', w: 0.7 });
      h.path(`M${f2(x - r * .62)},${f2(y - r * .1)} A${r * .64},${r * .64} 0 0 1 ${f2(x - r * .1)},${f2(y - r * .62)}`, { stroke: '#fff', w: r > .15 ? 1.1 : 0.7 });
      h.circ(x + r * .38, y - r * .42, r * .1, { fill: '#fff', stroke: 'n' });
    });
  },
  Petals: h => {
    [[1.32, -1.0, .5, 30], [1.76, -.36, .38, 80], [1.7, -1.5, .32, -20], [-1.38, -.96, .44, -36], [-1.72, -.3, .32, -100], [-.86, -1.6, .3, 150], [.9, -1.64, .24, 200]].forEach(([x, y, s, r]) => {
      const g = h.group(`translate(${x},${y}) rotate(${r}) scale(${s})`);
      h.blob(PETAL, {
        fill: SAKURA, rim: [0.05, 0.08], shadeColor: SAKURA_D, w: 0.8 / s,
        hi: 'M-.16,-.3 C-.26,-.1 -.24,.12 -.12,.26 C-.18,.06 -.18,-.14 -.16,-.3Z', hiOpacity: 0.75,
      }, g);
      h.path('M0,.38 L0,-.12', { stroke: SAKURA_D, w: 0.5 / s }, g);
    });
  },
  Soul: h => {
    // Soul leaving from around the mouth
    const soul = 'M1.42,-1.14 C1.86,-1.14 1.94,-.62 1.66,-.42 C1.42,-.26 1.24,-.08 1.08,.2 C.92,.46 .72,.54 .56,.5 C.78,.4 .86,.2 .9,0 C.96,-.3 1.0,-.52 1.04,-.72 C1.1,-1.0 1.22,-1.14 1.42,-1.14Z';
    h.blob(soul, {
      fill: SOUL, rim: [0.04, 0.06], shadeColor: SOUL_D, w: 0.85,
      hi: 'M1.18,-.9 C1.24,-1.04 1.36,-1.08 1.46,-1.06 C1.34,-1.02 1.26,-.96 1.22,-.84Z', hiOpacity: 0.9,
    });
    h.circ(1.34, -.8, .04, { fill: 'k', stroke: 'n' });
    h.circ(1.58, -.78, .04, { fill: 'k', stroke: 'n' });
    h.path('M1.4,-.64 Q1.46,-.68 1.52,-.64', { stroke: 'k', w: 0.6 });
    // Floating wavy lines
    h.path('M1.98,-.98 q.08,-.06 .04,-.16 M2.02,-.6 q.1,0 .12,-.1', { stroke: 'k', w: 0.7, opacity: 0.7 });
  },
  /* ---------- Large scene-setting effects (circle/cross, celebration, weather, etc.) ---------- */
  Circle: h => {
    // Large circle enclosing the whole body; ring only so the figure inside stays visible (body coordinates)
    const g = h.group('');
    g.setAttribute('opacity', '.92');
    h.blob(ringPath(0, 0, 2.72, 2.2), { fill: 'c', rim: [0.05, 0.09], w: 1.2 }, g);
    // Highlight at upper left
    h.path(arcD(2.46, 228, 300), { stroke: '#fff', w: 2.2, opacity: 0.55 }, g);
    h.path(arcD(2.46, 310, 322), { stroke: '#fff', w: 2.2, opacity: 0.55 }, g);
  },
  Cross: h => {
    // Large cross placed behind the palm-out stop pose (body coordinates)
    const g = h.group('rotate(45)');
    g.setAttribute('opacity', '.9');
    const L = 2.6, w = 0.3;
    const d = `M${w},${w} H${L} A${w},${w} 0 0 0 ${L},${-w} H${w} V${-L} A${w},${w} 0 0 0 ${-w},${-L} V${-w} H${-L} A${w},${w} 0 0 0 ${-L},${w} H${-w} V${L} A${w},${w} 0 0 0 ${w},${L}Z`;
    h.blob(d, {
      fill: 'c', rim: [0.06, 0.08], w: 1.2,
      hi: `M${-L + .1},${-w + .08} H${-w - .2} V${-w + .17} H${-L + .1}Z M${w + .25},${-w + .08} H${L - .12} V${-w + .17} H${w + .25}Z M${-w + .08},${-L + .12} V${-w - .2} H${-w + .17} V${-L + .12}Z`, hiOpacity: 0.5,
    }, g);
  },
  Confetti: h => {
    // Colorful paper scraps, ribbons, and circles; keep the face and head area clear
    const r = rand(7);
    let n = 0;
    while (n < 30) {
      const x = r() * 5.4 - 2.7, y = r() * 5.0 - 2.9;
      if (Math.hypot(x, y * 0.95) < 1.32 || (Math.abs(x) < 0.7 && y > 0.9)) continue;
      const col = CONFETTI[n % CONFETTI.length], dk = shade(col, -0.25), s = 0.1 + r() * 0.06;
      const g = h.group(`translate(${f2(x)},${f2(y)}) rotate(${Math.round(r() * 360)})`);
      const t = n % 5;
      if (t === 0 || t === 3) {
        // Twisted square paper (half shaded so it looks like it is fluttering)
        h.blob(RR(-s, -s * 0.6, 2 * s, 1.2 * s, 0.015), { fill: col, shade: `M${f2(s * .15)},-1 L1,-1 L1,1 L${f2(-s * .15)},1Z`, shadeColor: dk, w: 0.55 }, g);
      } else if (t === 1) {
        // Curly ribbon
        const d = `M${f2(-1.6 * s)},0 q${f2(s * .4)},${f2(-s * .9)} ${f2(s * .8)},0 t${f2(s * .8)},0 t${f2(s * .8)},0 t${f2(s * .8)},0`;
        inkLine(h, d, col, 0.9, g);
      } else if (t === 2) {
        h.blob(E(0, 0, s * 0.62), { fill: col, rim: [0.012, 0.02], shadeColor: dk, w: 0.55, hi: E(-s * .2, -s * .2, s * .16), hiOpacity: 0.7 }, g);
      } else {
        h.blob(`M0,${f2(-s * .8)} L${f2(s * .8)},${f2(s * .6)} L${f2(-s * .8)},${f2(s * .6)}Z`, { fill: col, shade: `M0,-1 L1,-1 L1,1 L0,1Z`, shadeColor: dk, w: 0.55 }, g);
      }
      n++;
    }
  },
  Snow: h => {
    // Six-branched snow crystal and fluffy snowflakes
    const flake = (x: number, y: number, s: number, rot: number) => {
      const g = h.group(`translate(${x},${y}) rotate(${rot}) scale(${s})`);
      let d = '';
      for (let i = 0; i < 6; i++) {
        const t = (i * 60 * Math.PI) / 180, c = Math.cos(t), sn = Math.sin(t);
        const P = (u: number, v: number) => `${f2(u * sn + v * c)},${f2(-u * c + v * sn)}`;
        d += `M0,0 L${P(0, 1)} M${P(-.3, .84)} L${P(0, .6)} L${P(.3, .84)} M${P(-.2, .5)} L${P(0, .32)} L${P(.2, .5)} `;
      }
      h.path(d, { stroke: SNOW_K, w: 1.55 / s }, g);
      h.path(d, { stroke: SNOW, w: 0.6 / s }, g);
      h.circ(0, 0, .07, { fill: SNOW, stroke: SNOW_K, w: 0.4 / s }, g);
    };
    flake(1.45, -1.1, 0.42, 8); flake(-1.5, -.7, 0.32, -12); flake(.3, -2.0, 0.26, 20); flake(1.9, .5, 0.24, 0); flake(-1.9, 1.3, 0.22, 14);
    [[-.8, -1.75, .1], [.95, -1.8, .08], [-2.0, -1.5, .08], [2.2, -1.5, .09], [1.6, 1.4, .1], [-1.35, .4, .1], [2.3, -.4, .07], [-2.3, .1, .07], [-.4, -2.4, .07], [1.15, 2.4, .08], [-1.6, 2.3, .09]].forEach(([x, y, r]) =>
      {
        h.circ(x, y, r, { fill: SNOW, stroke: SNOW_K, w: 0.7 });
        h.path(`M${f2(x - r * .5)},${f2(y + r * .55)} A${r * .8},${r * .8} 0 0 0 ${f2(x + r * .6)},${f2(y + r * .2)}`, { stroke: SNOW_D, w: 0.6 });
      });
  },
  Sunny: h => {
    // Smiling sun
    const g = h.group('translate(1.62,-1.58)');
    h.circ(0, 0, .95, { fill: '#fff3a8', stroke: 'n', opacity: 0.4 }, g);
    for (let i = 0; i < 12; i++) h.blob(ray(i * 30 + 15, .58, i % 2 ? .84 : 1.02, .1), { fill: i % 2 ? GOLD : '#ff9a3a', w: 0.65 }, g);
    h.blob(E(0, 0, .52), {
      fill: GOLD, rim: [0.05, 0.07], shadeColor: '#ffb020', w: 0.9,
      hi: 'M-.38,-.1 C-.38,-.3 -.24,-.4 -.08,-.42 C-.22,-.34 -.3,-.24 -.32,-.08Z', hiOpacity: 0.85,
    }, g);
    h.circ(-.17, -.04, .05, { fill: 'k', stroke: 'n' }, g);
    h.circ(.17, -.04, .05, { fill: 'k', stroke: 'n' }, g);
    h.path('M-.14,.12 Q0,.26 .14,.12', { stroke: 'k', w: 0.75 }, g);
    h.ellipse(-.3, .12, .08, .05, { fill: '#ff8a5a', stroke: 'n', opacity: 0.6 }, g);
    h.ellipse(.3, .12, .08, .05, { fill: '#ff8a5a', stroke: 'n', opacity: 0.6 }, g);
    h.path(sparkle(-1.4, -1.3, .1), { fill: GOLD, w: 0.45 });
    h.path(sparkle(-1.8, -.7, .07), { fill: GOLD, w: 0.4 });
  },
  Rain: h => {
    // Diagonal rain streaks and scattered raindrops
    const r = rand(11);
    let n = 0;
    while (n < 34) {
      const x = r() * 5.6 - 2.8, y = r() * 6.4 - 2.9;
      if (Math.hypot(x, y) < 1.38 || (Math.abs(x) < 0.55 && y > 1)) continue;
      const len = 0.32 + r() * 0.26;
      const d = `M${f2(x)},${f2(y)} l${f2(-len * .22)},${f2(len)}`;
      if (n % 6 === 5) {
        h.blob(drop(0, 0, .2), { fill: SWEAT, shadeColor: SWEAT_D, rim: [0.012, 0.02], w: 0.55, hi: E(-.03, .02, .02, .04), hiOpacity: 0.8 }, h.group(`translate(${f2(x)},${f2(y)}) rotate(12)`));
      } else {
        h.path(d, { stroke: '#5aaee8', w: 1.05 });
      }
      n++;
    }
  },
  Clap: (h, b = STD_BODY) => b.hands.forEach((p, i) => {
    // Clap lines next to the open hands (body coordinates; spreading outside the hands)
    const mid = (b.left + b.right) / 2;
    const sx = Math.abs(p[0] - mid) > 0.15 ? Math.sign(p[0] - mid) : i ? 1 : -1;
    const g = h.group(`translate(${f2(p[0] + sx * 0.58)},${f2(p[1] + 0.1)}) scale(${sx},1)`);
    [[-10, .2, .52], [35, .22, .6], [80, .2, .5], [125, .24, .44]].forEach(([a, r1, r2]) => {
      const t = (a * Math.PI) / 180, c = Math.sin(t), s = -Math.cos(t);
      inkLine(h, `M${f2(c * r1)},${f2(s * r1)} L${f2(c * r2)},${f2(s * r2)}`, 'c', 1.1, g);
    });
    h.path(sparkle(.55, -.45, .1), { fill: GOLD, w: 0.45 }, g);
    h.circ(.16, -.62, .04, { fill: 'c', w: 0.45 }, g);
  }),
  'Speed lines': (h, b = STD_BODY) => {
    // Lines trailing behind (left of) a running figure and dust at the feet (body coordinates)
    // Lines are placed just behind the left edge of the body, spanning head to feet
    const X = (x: number) => x + b.left;
    const Y = (t: number) => b.top + t * (b.bottom - b.top); // t = 0 (head top) to 1 (feet)
    const sp = (x0: number, y: number, len: number, t: number) => h.blob(
      `M${f2(x0)},${f2(y - t)} L${f2(x0 - len)},${f2(y)} L${f2(x0)},${f2(y + t)} A${t},${t} 0 0 0 ${f2(x0)},${f2(y - t)}Z`,
      { fill: '#9aa3b0', shade: `M${f2(x0)},${f2(y)} L${f2(x0 - len)},${f2(y)} L${f2(x0 - len)},${f2(y + t)} L${f2(x0)},${f2(y + t)}Z`, shadeColor: '#7c8594', w: 0.5 });
    [[-.3, .06, 1.5, .06], [-.22, .15, 2.3, .075], [-.3, .25, 1.2, .055], [0, .38, 1.9, .07], [.1, .5, 1.4, .06], [.05, .61, 2.4, .075], [-.05, .74, 1.3, .055], [-.2, .85, 1.8, .065]]
      .forEach(([x, t, l, w]) => sp(X(x), Y(t), l, w));
    // Dust cloud near the rear (left) foot
    const foot = b.feet[0][0] < b.feet[1][0] ? b.feet[0] : b.feet[1];
    const fx = Math.min(foot[0], 0) - 0.3, fy = Math.max(foot[1], b.bottom - 0.3) - 0.05;
    [[0, 0, .24, 0], [-.45, -.15, .17, 20], [-.8, .05, .11, 40]].forEach(([x, y, r, rot]) =>
      h.blob(fluffy(fx + x, fy + y, r, 7, rot), { fill: '#fff', rim: [-0.02, 0.035], shadeColor: WHITE_D, w: 0.7 }));
  },
  Radiance: h => {
    // Light spreading from behind the head
    // The light umbrella stays above the shoulders (so the body is not tinted yellow)
    h.path(ringPath(0, 0, 1.85, 1.08), { fill: '#fff3a8', stroke: 'n', opacity: 0.45 }, h.clip('M-3,-3 H3 V.75 H-3Z'));
    for (let a = -105, i = 0; a <= 105; a += 15, i++)
      h.blob(ray(a, 1.2, i % 2 ? 1.95 : 2.45, .1), { fill: i % 2 ? '#ffe680' : GOLD, shade: `M0,0 L0,-3 L3,-3 L3,0Z`, shadeColor: GOLD_D, w: 0.55 });
    h.path(sparkle(-1.55, -1.95, .1), { fill: '#fffbe0', w: 0.45 });
    h.path(sparkle(1.7, -1.75, .08), { fill: '#fffbe0', w: 0.45 });
  },
  Doom: h => {
    // Heavy vertical lines weighing down on the head
    const head = E(0, 0, 0.95);
    h.path('M-1,-1 H1 V-.4 Q0,-.5 -1,-.4Z', { fill: GLOOM, stroke: 'n', opacity: 0.22 }, h.clip(head));
    const ln = (x: number, y1: number, y2: number, t: number) => h.blob(
      `M${f2(x - t)},${y1} A${t},${t} 0 0 1 ${f2(x + t)},${y1} L${x},${y2}Z`, { fill: GLOOM, shade: `M${x},${y1 - 1} H${x + 1} V${y2} H${x}Z`, shadeColor: GLOOM_D, w: 0.5 });
    [[-.75, -2.3, -1.25, .07], [-.45, -2.55, -1.3, .08], [-.15, -2.4, -1.35, .075], [.15, -2.6, -1.35, .08], [.45, -2.35, -1.3, .075], [.75, -2.5, -1.25, .07],
      [-1.35, -1.5, .1, .065], [-1.65, -1.2, .7, .06], [-1.95, -.9, .3, .05], [1.35, -1.55, .2, .065], [1.65, -1.25, .8, .06], [1.95, -.85, .25, .05]].forEach(([x, y1, y2, t]) => ln(x, y1, y2, t));
  },
  Deflated: h => {
    // Steam bursting out from the top of the head
    // Thick outlines are drawn first, then fills, so no lines show where shapes overlap and it reads as one mass
    const puffs = [[-.55, -2.25, .26, 10], [.55, -2.3, .3, 30], [0, -2.62, .22, 0], [-.3, -1.75, .3, 20], [.32, -1.8, .32, 0], [0, -1.42, .2, 40]];
    puffs.forEach(([x, y, r, rot]) => h.path(fluffy(x, y, r, 8, rot), { stroke: 'k', w: 1.7 }));
    puffs.forEach(([x, y, r, rot]) =>
      h.blob(fluffy(x, y, r, 8, rot), { fill: '#fff', rim: [0.02, 0.04], shadeColor: WHITE_D, w: 0, hi: E(x - r * .3, y - r * .35, r * .25, r * .15), hiOpacity: 0.9 }));
    // Small lines inside the puffs
    h.path('M-.2,-1.95 q.1,-.08 .2,0 M.35,-2.25 q.1,-.08 .2,0', { stroke: WHITE_D, w: 0.8 });
    // Lines showing the bursting force
    h.path('M-.62,-1.3 l-.18,-.22 M.66,-1.32 l.18,-.22 M-.95,-1.9 l-.2,-.05 M1.0,-2.0 l.2,-.05 M-.82,-2.6 l-.14,-.14 M.9,-2.72 l.14,-.14', { stroke: 'k', w: 0.8 });
    h.path('M-.14,-1.08 v-.16 M.14,-1.08 v-.16', { stroke: 'k', w: 0.7 });
  },
  Fever: h => {
    // Feverish flush (forehead) and rising heat
    const head = E(0, 0, 0.95);
    const g = h.clip(head);
    h.path('M-1,-1 H1 V-.42 Q.5,-.34 0,-.4 Q-.5,-.46 -1,-.38Z', { fill: FEVER, stroke: 'n', opacity: 0.3 }, g);
    h.path('M-.5,-.78 l.1,.22 M-.25,-.84 l.1,.22 M0,-.86 l.1,.22 M.25,-.84 l.1,.22 M.5,-.78 l.1,.22', { stroke: '#fff', w: 1.0, opacity: 0.6 }, g);
    h.path('M-.5,-.78 l.1,.22 M-.25,-.84 l.1,.22 M0,-.86 l.1,.22 M.25,-.84 l.1,.22 M.5,-.78 l.1,.22', { stroke: FEVER, w: 0.5 }, g);
    [-1, 1].forEach(sx => [[1.25, .1, .9], [1.55, -.2, 1.05], [1.85, .05, .7]].forEach(([x, y, len]) => {
      const q = len / 4, X = sx * x;
      inkLine(h, `M${f2(X)},${y} q${f2(sx * .12)},${f2(-q)} 0,${f2(-2 * q)} t0,${f2(-2 * q)}`, '#ff7a3a', 0.9);
    }));
    tear(h, -1.05, -.92, .3, -20);
  },
  'Focus lines': h => {
    // Lines converging from the surroundings to the center (emphasis, 'look here!')
    // Body coordinates; the center is the center of the body
    const r = rand(3);
    const g = h.group('');
    for (let i = 0; i < 72; i++) {
      const a = i * 5 + (r() - 0.5) * 3;
      h.blob(ray(a, 6.2, 3.0 + r() * 0.9, 0.05 + r() * 0.05), { fill: 'k', w: 0 }, g);
    }
  },
};
