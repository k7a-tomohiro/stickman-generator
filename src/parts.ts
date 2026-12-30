import { dir, el } from './svg';
import { drop, heart, sparkle, star } from './items/shapes';

/* =====================================================================
   Expressions: head-local coordinates (head radius = 2, origin = head center)
   ===================================================================== */
export interface FaceHelpers {
  dot: (x: number, y: number, r?: number, fill?: string) => void;
  circ: (x: number, y: number, r: number, w?: number) => void;
  ln: (x1: number, y1: number, x2: number, y2: number, w?: number) => void;
  /** fill = true fills with the line color. w = line width (FACE_W if omitted) */
  path: (d: string, fill?: string | boolean, w?: number) => void;
  eyes: (y?: number, r?: number) => void;
  happyEyes: () => void;
  shine: (x: number, y: number, r?: number) => void;
  brows: (inner: number, outer: number) => void;
}

/** Face line width (in units where the head radius = 2). If too thick, fine eye and mouth shapes get blurred */
export const FACE_W = 0.22;
/** Thin line used for fine details such as eyebrows, tear lines, and blush lines */
const THIN = 0.16;
const TEAR = '#5fb6ff';
const PINK = '#ff7a8a';

const SMILE = 'M-.7,.55 Q0,1.3 .7,.55';
const FROWN = 'M-.55,1.05 Q0,.6 .55,1.05';
const WAVY = 'M-.6,.9 Q-.3,.6 0,.9 T.6,.9';
/** Spiral (joins outward-expanding semicircles; keep the gap between loops wider than the line width) */
const spiral = (x: number, y: number) => `M${x - 0.1},${y} a.1,.1 0 1 1 .2,0 a.22,.22 0 1 1 -.42,0 a.34,.34 0 1 1 .66,0`;
/** Closed eye (downward arc = peacefully closed) */
const closedDown = (x: number) => `M${x - 0.3},-.28 Q${x},.02 ${x + 0.3},-.28`;

export const FACES: Record<string, (h: FaceHelpers) => void> = {
  None: () => {},
  // -- Neutral
  Normal: h => { h.eyes(); h.ln(-0.4, 0.85, 0.4, 0.85); },
  'Dot eyes': h => { h.eyes(-0.2, 0.17); h.ln(-0.22, 0.8, 0.22, 0.8); },
  Puzzled: h => { h.eyes(-0.25, 0.3); h.shine(-0.8, -0.36, 0.09); h.shine(0.6, -0.36, 0.09); h.circ(0, 0.85, 0.13); },
  Agape: h => { h.eyes(-0.2, 0.17); h.path('M0,.62 C.28,.62 .28,1.12 0,1.12 C-.28,1.12 -.28,.62 0,.62Z'); },
  // -- Happy
  Happy: h => { h.happyEyes(); h.path(SMILE); },
  Smile: h => { h.eyes(); h.path('M-.5,.65 Q0,1.1 .5,.65'); },
  Laugh: h => { h.happyEyes(); h.path('M-.8,.45 L.8,.45 Q.8,1.4 0,1.4 Q-.8,1.4 -.8,.45 Z', true); h.path('M-.42,1.18 Q0,.95 .42,1.18 Q.25,1.36 0,1.37 Q-.25,1.36 -.42,1.18Z', PINK, 0.01); },
  Grinning: h => { h.happyEyes(); h.path('M-.55,.62 Q-.28,1.0 0,.68 Q.28,1.0 .55,.62'); },
  'Sly grin': h => { h.eyes(-0.2, 0.25); h.brows(-0.55, -0.68); h.path('M-.45,.82 Q.15,.98 .6,.5'); },
  'Sparkly eyes': h => { h.dot(-0.7, -0.3, 0.45); h.dot(0.7, -0.3, 0.45); h.shine(-0.84, -0.47); h.shine(0.56, -0.47); h.shine(-0.58, -0.14, 0.07); h.shine(0.82, -0.14, 0.07); h.path('M-.45,.7 Q0,1.1 .45,.7'); },
  'Star eyes': h => { h.path(star(-0.7, -0.27, 0.48), '#ffd23f', THIN); h.path(star(0.7, -0.27, 0.48), '#ffd23f', THIN); h.path(SMILE); },
  'Heart eyes': h => { h.path(heart(-0.7, -0.25, 0.9), '#ff4f7b', 0.01); h.path(heart(0.7, -0.25, 0.9), '#ff4f7b', 0.01); h.path(SMILE); },
  Dreamy: h => { [-0.7, 0.7].forEach(x => { h.path(closedDown(x)); h.ln(x - 0.28, -0.24, x - 0.4, -0.08, THIN); h.ln(x + 0.28, -0.24, x + 0.4, -0.08, THIN); }); h.path('M-.35,.72 Q0,.98 .35,.72'); },
  Relieved: h => { h.path(closedDown(-0.7)); h.path(closedDown(0.7)); h.brows(-0.62, -0.5); h.path('M-.3,.8 Q0,.98 .3,.8'); },
  Wink: h => { h.dot(-0.7, -0.25); h.path('M.4,-.1 Q.7,-.6 1,-.1'); h.path(SMILE); },
  'Tongue out': h => { h.path('M-1,-.32 L-.48,-.14 L-1,.04'); h.dot(0.7, -0.25); h.path('M-.55,.62 Q0,.95 .55,.62'); h.path('M.08,.8 Q.12,1.32 .4,1.3 Q.62,1.26 .54,.74Z', PINK, THIN); },
  Kiss: h => { h.happyEyes(); h.path('M-.08,.58 Q.28,.62 .1,.8 Q.3,.98 -.08,1.04'); },
  Shy: h => { h.happyEyes(); h.path('M-.28,.75 Q0,.92 .28,.75'); [-1, 1].forEach(sx => [0.98, 1.18, 1.38].forEach(x => h.ln(sx * x, 0.32, sx * (x - 0.1), 0.56, THIN))); },
  Smug: h => { h.path('M-1.02,-.22 Q-.7,-.42 -.38,-.22'); h.path('M.38,-.22 Q.7,-.42 1.02,-.22'); h.brows(-0.72, -0.9); h.path('M-.5,.78 Q.15,.95 .62,.52'); },
  // -- Motivated / angry
  Determined: h => { h.eyes(-0.15); h.ln(-1.08, -0.85, -0.38, -0.6, THIN + 0.04); h.ln(1.08, -0.85, 0.38, -0.6, THIN + 0.04); h.ln(-0.32, 0.85, 0.32, 0.85); },
  Angry: h => { h.eyes(-0.05, 0.26); h.ln(-1.08, -0.78, -0.38, -0.44, THIN + 0.04); h.ln(1.08, -0.78, 0.38, -0.44, THIN + 0.04); h.path(FROWN); },
  Huffy: h => { h.path('M-1,-.35 L-.45,-.15 L-1,.02'); h.path('M1,-.35 L.45,-.15 L1,.02'); h.path('M-.35,.95 Q0,.6 .35,.95 Z', true); },
  Grr: h => {
    h.eyes(-0.1, 0.24); h.ln(-1.05, -0.72, -0.4, -0.45, THIN + 0.04); h.ln(1.05, -0.72, 0.4, -0.45, THIN + 0.04);
    h.path('M-.62,.6 H.62 Q.7,.6 .7,.68 V1.02 Q.7,1.1 .62,1.1 H-.62 Q-.7,1.1 -.7,1.02 V.68 Q-.7,.6 -.62,.6Z', '#fff', THIN + 0.02);
    h.path('M-.7,.85 H.7 M-.25,.6 V1.1 M.22,.6 V1.1', false, THIN - 0.04);
  },
  Evil: h => {
    h.path('M-1.02,-.38 Q-.7,-.1 -.38,-.24'); h.path('M1.02,-.38 Q.7,-.1 .38,-.24');
    h.ln(-1.05, -0.7, -0.38, -0.5, THIN + 0.04); h.ln(1.05, -0.7, 0.38, -0.5, THIN + 0.04);
    h.path('M-.75,.5 Q0,.78 .75,.5 Q.5,1.2 0,1.2 Q-.5,1.2 -.75,.5Z', '#fff', THIN + 0.02);
    h.path('M-.45,.68 L-.35,.9 L-.25,.7 M.25,.7 L.35,.9 L.45,.68', false, THIN - 0.04);
  },
  Annoyed: h => { h.eyes(); h.ln(-1.0, -0.7, -0.4, -0.7, THIN + 0.04); h.ln(1.0, -0.7, 0.4, -0.7, THIN + 0.04); h.path('M-.38,.95 Q0,.75 .38,.95'); },
  // -- Sad / troubled
  Sad: h => { h.eyes(); h.ln(-1.05, -0.52, -0.42, -0.8, THIN + 0.04); h.ln(1.05, -0.52, 0.42, -0.8, THIN + 0.04); h.path(FROWN); },
  Dejected: h => { h.eyes(0, 0.22); h.ln(-1.0, -0.38, -0.45, -0.62, THIN); h.ln(1.0, -0.38, 0.45, -0.62, THIN); h.path('M-.28,.98 Q0,.82 .28,.98'); },
  Teary: h => {
    h.dot(-0.7, -0.28, 0.42); h.dot(0.7, -0.28, 0.42);
    h.shine(-0.84, -0.44, 0.12); h.shine(0.56, -0.44, 0.12); h.shine(-0.58, -0.12, 0.07); h.shine(0.82, -0.12, 0.07);
    h.path('M-1.08,-.02 Q-.7,.22 -.32,-.02', TEAR, 0.01); h.path('M.32,-.02 Q.7,.22 1.08,-.02', TEAR, 0.01);
    h.path('M-.3,.95 Q0,.75 .3,.95');
  },
  Crying: h => {
    h.path('M-1,-.32 Q-.7,-.04 -.4,-.32'); h.path('M.4,-.32 Q.7,-.04 1,-.32');
    h.path(drop(-0.62, 0.36, 0.62), TEAR, 0.01); h.path(drop(0.62, 0.36, 0.62), TEAR, 0.01);
    h.path('M-.45,1.05 Q0,.7 .45,1.05');
  },
  Sobbing: h => {
    h.path('M-1,-.36 L-.45,-.2 L-1,-.04'); h.path('M1,-.36 L.45,-.2 L1,-.04');
    [-0.72, 0.72].forEach(x => h.path(`M${x - 0.13},-.02 L${x + 0.13},-.02 L${x + 0.18},.9 Q${x},1.0 ${x - 0.18},.9Z`, TEAR, 0.01));
    h.path('M-.42,1.15 Q-.42,.55 0,.55 Q.42,.55 .42,1.15Z', true);
  },
  Troubled: h => { h.eyes(); h.ln(-1.05, -0.56, -0.42, -0.8, THIN + 0.04); h.ln(1.05, -0.56, 0.42, -0.8, THIN + 0.04); h.path(WAVY); },
  Unimpressed: h => {
    // Pupil half-visible under the eyelid line (leave a small gap so the line and pupil do not touch)
    [-0.7, 0.7].forEach(x => { h.ln(x - 0.36, -0.36, x + 0.36, -0.36); h.path(`M${x - 0.3},-.24 C${x - 0.3},.12 ${x + 0.3},.12 ${x + 0.3},-.24Z`, true); });
    h.ln(-0.28, 0.9, 0.28, 0.9);
  },
  // -- Surprised / dizzy
  Surprised: h => { h.dot(-0.7, -0.35, 0.36); h.dot(0.7, -0.35, 0.36); h.circ(0, 0.88, 0.34); },
  Startled: h => { h.circ(-0.7, -0.3, 0.42); h.circ(0.7, -0.3, 0.42); h.dot(-0.7, -0.3, 0.12); h.dot(0.7, -0.3, 0.12); h.path(WAVY); },
  'Blank eyes': h => { h.circ(-0.7, -0.3, 0.36); h.circ(0.7, -0.3, 0.36); h.ln(-0.45, 0.92, 0.45, 0.92); },
  'X eyes': h => { [-0.7, 0.7].forEach(x => h.path(`M${x - 0.26},-.52 L${x + 0.26},0 M${x + 0.26},-.52 L${x - 0.26},0`)); h.path(WAVY); },
  Dizzy: h => { h.path(spiral(-0.7, -0.28), false, THIN); h.path(spiral(0.7, -0.28), false, THIN); h.path(WAVY); },
  // -- Sleepy
  Sleepy: h => { h.ln(-1, -0.2, -0.4, -0.2); h.ln(0.4, -0.2, 1, -0.2); h.circ(0, 0.9, 0.18); },
  Yawn: h => {
    h.path('M-1,-.18 L-.42,-.3'); h.path('M1,-.18 L.42,-.3');
    h.path(drop(-1.02, 0.05, 0.38), TEAR, 0.01);
    h.path('M0,.45 C.42,.45 .46,1.2 0,1.2 C-.46,1.2 -.42,.45 0,.45Z', true);
    h.path('M-.22,1.02 Q0,.86 .22,1.02 Q.12,1.14 0,1.14 Q-.12,1.14 -.22,1.02Z', PINK, 0.01);
  },
  // -- Additional expressions (added per scene)
  'Straight face': h => {
    // Tall oval eyes, straight eyebrows and mouth (a blank, thoughtless face)
    [-0.7, 0.7].forEach(x => h.path(`M${x},-.58 C${x + 0.2},-.58 ${x + 0.2},.04 ${x},.04 C${x - 0.2},.04 ${x - 0.2},-.58 ${x},-.58Z`, true));
    h.ln(-1.0, -0.86, -0.42, -0.86, THIN); h.ln(0.42, -0.86, 1.0, -0.86, THIN);
    h.ln(-0.3, 0.88, 0.3, 0.88);
  },
  Prim: h => {
    // Eyelashes outside the closed eyes, small prim mouth
    [-1, 1].forEach(sx => { h.path(closedDown(sx * 0.7)); h.ln(sx * 1.0, -0.28, sx * 1.16, -0.42, THIN); });
    h.brows(-0.86, -0.8);
    h.path('M-.2,.84 Q0,.98 .2,.84');
  },
  Whistling: h => {
    // Eyes closed, pursed mouth, with a music note beside it
    h.path(closedDown(-0.7)); h.path(closedDown(0.7));
    h.circ(0.05, 0.9, 0.14, THIN + 0.02);
    h.dot(0.72, 1.08, 0.15); h.ln(0.85, 1.06, 0.85, 0.52, THIN); h.path('M.85,.52 Q1.1,.58 1.14,.8', false, THIN);
  },
  Cool: h => {
    // Narrow eyes, slanted eyebrows, a mouth raised on one side only, a glint at the eye
    [-0.7, 0.7].forEach(x => { h.path(`M${x - 0.4},-.2 Q${x},-.62 ${x + 0.4},-.2 Q${x},.02 ${x - 0.4},-.2Z`, true); });
    h.shine(-0.8, -0.3, 0.08); h.shine(0.6, -0.3, 0.08);
    h.ln(-1.05, -0.8, -0.38, -0.62, THIN + 0.04); h.ln(1.05, -0.8, 0.38, -0.62, THIN + 0.04);
    h.path('M-.25,.86 Q.15,.96 .48,.68');
    h.path(sparkle(1.42, -1.0, 0.3), '#ffd23f', 0.08);
  },
  'Awkward smile': h => {
    // Smiling eyes + worried eyebrows + crooked smile + sweat
    h.happyEyes(); h.brows(-0.82, -0.58);
    h.path('M-.5,.72 Q-.2,.98 .1,.82 Q.35,.7 .52,.8');
    h.path(drop(1.42, -0.62, 0.62), TEAR, 0.08);
  },
  Tsundere: h => {
    // Angry eyebrows, eyes looking away, pouting mouth, blush lines on the cheeks
    h.dot(-0.5, -0.22, 0.24); h.dot(0.9, -0.22, 0.24); // Pupils shifted right to look away
    h.brows(-0.48, -0.78);
    h.path('M-.32,.95 Q-.1,.78 .12,.92 Q.26,.98 .34,.88');
    [-1, 1].forEach(sx => [1.0, 1.2, 1.4].forEach(x => h.ln(sx * x, 0.3, sx * (x - 0.1), 0.52, THIN)));
  },
  Pouting: h => {
    // Angry eyebrows + pouting mouth + puffed cheeks (left and right arcs)
    h.eyes(-0.2, 0.24); h.brows(-0.45, -0.75);
    h.path('M-.26,.9 Q0,.8 .26,.9');
    h.path('M-1.3,.2 Q-1.62,.55 -1.3,.9'); h.path('M1.3,.2 Q1.62,.55 1.3,.9');
  },
  Drooling: h => {
    // Dreamy closed eyes + half-open mouth + drool from the corner of the mouth
    h.path('M-1,-.12 Q-.7,-.5 -.4,-.12'); h.path('M.4,-.12 Q.7,-.5 1,-.12');
    h.path('M-.5,.6 Q0,.72 .5,.6 Q.3,1.12 0,1.12 Q-.3,1.12 -.5,.6Z', true);
    h.path('M.42,.86 Q.52,1.02 .5,1.2', TEAR, 0.01);
    h.path(drop(0.5, 1.4, 0.42), TEAR, 0.06);
  },
  Touched: h => {
    // Sparkles in the pupils, tears welling in the eyes, tears down the cheeks, trembling smiling mouth
    h.brows(-0.82, -0.6);
    h.dot(-0.7, -0.28, 0.42); h.dot(0.7, -0.28, 0.42);
    h.shine(-0.84, -0.44, 0.13); h.shine(0.56, -0.44, 0.13); h.shine(-0.56, -0.12, 0.07); h.shine(0.84, -0.12, 0.07);
    h.path('M-1.08,-.04 Q-.7,.2 -.32,-.04', TEAR, 0.01); h.path('M.32,-.04 Q.7,.2 1.08,-.04', TEAR, 0.01);
    h.path(drop(-1.1, 0.42, 0.46), TEAR, 0.06); h.path(drop(1.1, 0.42, 0.46), TEAR, 0.06);
    h.path('M-.42,.68 Q-.21,.62 0,.7 Q.21,.62 .42,.68 Q.3,1.12 0,1.12 Q-.3,1.12 -.42,.68Z', true);
  },
  Pleading: h => {
    // Big watery eyes + worried eyebrows + small trembling mouth + tear drop at the outer eye corner
    h.brows(-0.9, -0.62);
    h.dot(-0.7, -0.22, 0.5); h.dot(0.7, -0.22, 0.5);
    h.shine(-0.86, -0.42, 0.16); h.shine(0.54, -0.42, 0.16); h.shine(-0.52, -0.04, 0.09); h.shine(0.88, -0.04, 0.09);
    h.path('M-1.2,.1 Q-.7,.42 -.2,.1', TEAR, 0.01); h.path('M.2,.1 Q.7,.42 1.2,.1', TEAR, 0.01);
    h.path(drop(1.22, 0.55, 0.36), TEAR, 0.06);
    h.path('M-.3,1.0 Q-.15,.84 0,.94 Q.15,.84 .3,1.0');
  },
  Haggard: h => {
    // Vertical lines on the forehead (gloom), listless eyes, hollow cheeks, crooked mouth
    [-0.6, -0.2, 0.2, 0.6].forEach(x => h.ln(x, -1.55, x, -1.0, THIN));
    [-0.7, 0.7].forEach(x => { h.circ(x, -0.24, 0.24, THIN); h.dot(x, -0.18, 0.09); });
    h.path('M-1.12,.32 Q-1.0,.66 -1.12,1.0', false, THIN); h.path('M1.12,.32 Q1.0,.66 1.12,1.0', false, THIN);
    h.path('M-.38,1.0 Q-.2,.82 0,.95 Q.2,1.08 .38,.88');
  },
  Feverish: h => {
    // Drowsy eyes (eyelid + lower-half pupil), flushed face (diagonal lines), sweat, limp mouth
    h.brows(-0.82, -0.6);
    [-0.7, 0.7].forEach(x => { h.ln(x - 0.34, -0.3, x + 0.34, -0.3); h.path(`M${x - 0.26},-.18 C${x - 0.26},.1 ${x + 0.26},.1 ${x + 0.26},-.18Z`, true); });
    [-1, 1].forEach(sx => [0.82, 1.02, 1.22, 1.42].forEach(x => h.ln(sx * x, 0.28, sx * (x - 0.12), 0.56, THIN)));
    h.path('M-.32,.96 Q-.16,.8 0,.96 T.32,.96');
    h.path(drop(-1.42, -0.7, 0.55), TEAR, 0.08);
  },
  Asleep: h => {
    // Closed eyes, small open mouth, snot bubble
    h.path(closedDown(-0.7)); h.path(closedDown(0.7));
    h.path('M-.5,.92 Q-.3,1.06 -.1,.92');
    h.path('M.16,.56 A.34,.34 0 1 1 .84,.56 A.34,.34 0 1 1 .16,.56Z', '#dff1ff', THIN);
    h.shine(0.38, 0.42, 0.07);
  },
};

/** Expression choices grouped by feeling (every name in FACES belongs to exactly one group) */
export const FACE_GROUPS: { label: string; names: string[] }[] = [
  { label: 'Everyday', names: ['Normal', 'Dot eyes', 'Puzzled', 'Agape', 'Straight face', 'Prim', 'Whistling', 'None'] },
  { label: 'Happy & fun', names: ['Happy', 'Smile', 'Laugh', 'Grinning', 'Sly grin', 'Sparkly eyes', 'Star eyes', 'Heart eyes', 'Dreamy', 'Relieved', 'Wink', 'Tongue out', 'Kiss', 'Shy', 'Smug', 'Cool', 'Drooling', 'Touched'] },
  { label: 'Fired up & angry', names: ['Determined', 'Angry', 'Huffy', 'Grr', 'Evil', 'Annoyed', 'Pouting', 'Tsundere'] },
  { label: 'Sad & troubled', names: ['Sad', 'Dejected', 'Teary', 'Pleading', 'Crying', 'Sobbing', 'Troubled', 'Awkward smile', 'Unimpressed', 'Haggard', 'Feverish'] },
  { label: 'Surprised & sleepy', names: ['Surprised', 'Startled', 'Blank eyes', 'X eyes', 'Dizzy', 'Sleepy', 'Yawn', 'Asleep'] },
];

export function drawFace(g: Element, color: string, transform: string, name: string, cheek?: string) {
  const f = el('g', { transform, fill: 'none', stroke: color, 'stroke-width': FACE_W, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  if (cheek) [-1.2, 1.2].forEach(x => el('ellipse', { cx: x, cy: 0.45, rx: 0.38, ry: 0.24, fill: cheek, stroke: 'none' }, f));
  const h: FaceHelpers = {
    dot: (x, y, r = 0.27, fill = color) => { el('circle', { cx: x, cy: y, r, fill, stroke: 'none' }, f); },
    circ: (x, y, r, w) => { el('circle', { cx: x, cy: y, r, 'stroke-width': w }, f); },
    ln: (x1, y1, x2, y2, w) => { el('line', { x1, y1, x2, y2, 'stroke-width': w }, f); },
    path: (d, fill, w) => {
      if (!fill) { el('path', { d, 'stroke-width': w }, f); return; }
      // Fill shape: no outline when filled with the line color; outlined in the line color when filled with a color
      el('path', fill === true ? { d, fill: color, stroke: 'none' } : { d, fill, stroke: color, 'stroke-width': w ?? THIN }, f);
    },
    eyes: (y = -0.25, r = 0.27) => { h.dot(-0.7, y, r); h.dot(0.7, y, r); },
    happyEyes: () => { h.path('M-1,-.1 Q-.7,-.58 -.4,-.1'); h.path('M.4,-.1 Q.7,-.58 1,-.1'); },
    shine: (x, y, r = 0.14) => h.dot(x, y, r, '#fff'),
    // Eyebrow (inner = y of the inner end, outer = y of the outer end)
    brows: (inner, outer) => { h.ln(-0.4, inner, -1.02, outer, THIN + 0.04); h.ln(0.4, inner, 1.02, outer, THIN + 0.04); },
  };
  (FACES[name] ?? FACES['Normal'])(h);
}

/* =====================================================================
   Hands: wrist-local coordinates (unit u, +y = direction extending the forearm)
   ===================================================================== */
export interface HandHelpers {
  circ: (x: number, y: number, r: number) => void;
  box: (hw: number, len: number) => void;
  ln: (x1: number, y1: number, x2: number, y2: number, sw?: number) => void;
  ray: (x: number, y: number, deg: number, len: number) => void;
}

export const HANDS: Record<string, (h: HandHelpers, side: number) => void> = {
  None: () => {},
  Round: h => h.circ(0, 0.35, 0.8),
  Fist: h => h.box(0.85, 1.6),
  'Open hand': h => { h.circ(0, 0.5, 0.65); [-75, -38, 0, 38, 75].forEach(a => h.ray(0, 0.5, a, 1.5)); },
  'Pointing finger': h => { h.box(0.7, 1.3); h.ln(0, 1, 0, 2.3); },
  Peace: h => { h.box(0.7, 1.3); h.ray(0, 1, -18, 1.4); h.ray(0, 1, 18, 1.4); },
  'Thumbs up': (h, side) => { h.box(0.8, 1.5); h.ln(side * 0.6, 0.3, side * 1.6, 0.3, 0.55); },
  Mitten: (h, side) => { h.ln(0, 0.3, 0, 1.2, 1.6); h.ln(side * 0.5, 0.2, side * 1.25, 0.75, 0.6); },
  '3 fingers': h => { h.circ(0, 0.2, 0.45); [-32, 0, 32].forEach(a => h.ray(0, 0.1, a, 1.4)); },
  // Hand with fingers together and extended (salute, one-handed plea). Long narrow palm at the end of the forearm
  'Flat hand': h => { h.box(0.55, 2.1); },
};

export function makeHandHelpers(hg: Element): HandHelpers {
  const solid = { stroke: 'none' };
  const h: HandHelpers = {
    circ: (x, y, r) => { el('circle', { cx: x, cy: y, r, ...solid }, hg); },
    box: (hw, len) => { el('rect', { x: -hw, y: -0.1, width: hw * 2, height: len, rx: 0.55, ...solid }, hg); },
    ln: (x1, y1, x2, y2, sw = 0.45) => { el('line', { x1, y1, x2, y2, 'stroke-width': sw }, hg); },
    ray: (x, y, deg, len) => { const [dx, dy] = dir(deg, len); h.ln(x, y, x + dx, y + dy); },
  };
  return h;
}


/* Wearable items, held items, and effects are drawn in items/, split by type */
export { ACC_CATS, type AccCat, type Accessory, type Layer } from './items/shapes';
export { HELD } from './items/held';
export { EFFECTS, BODY_FX, STD_BODY, type FxBody } from './items/effects';
import { HATS } from './items/hat';
import { HAIR } from './items/hair';
import { FACE_ITEMS } from './items/face';
import { BODY_ITEMS } from './items/body';
import type { Accessory } from './items/shapes';
export const ACCESSORIES: Record<string, Accessory> = { ...HATS, ...HAIR, ...FACE_ITEMS, ...BODY_ITEMS };
