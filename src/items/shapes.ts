import type { Helpers } from '../svg';

/* =====================================================================
   Wearable items
   layer:
     back  … behind the head (head-local: unit = head radius R, follows head tilt)
     front … in front of the head (same as above)
     neck  … above the torso (torso-local: unit u, origin = shoulder, +y = toward the hip)
     hip   … behind the legs (torso-local: unit u, origin = hip)
     behind… behind the whole body (torso-local: unit u, origin = shoulder)
   Avoid the face-parts area (roughly |x| < .75, -.3 < y < .8 in R units)
   ===================================================================== */
export type Layer = 'back' | 'front' | 'neck' | 'hip' | 'behind';
export type AccCat = 'hat' | 'hair' | 'face' | 'body';
export interface Accessory {
  label: string;
  cat: AccCat;
  parts: { layer: Layer; draw: (h: Helpers) => void }[];
}
export type ItemDraw = (h: Helpers) => void;

export const ACC_CATS: { id: AccCat; label: string; single?: boolean }[] = [
  { id: 'hat', label: 'Hats', single: true },
  { id: 'hair', label: 'Hair & head', single: false },
  { id: 'face', label: 'Face accessories', single: false },
  { id: 'body', label: 'Body', single: false },
];

export const heart = (x: number, y: number, s: number) =>
  `M${x},${y + 0.35 * s} C${x - 0.9 * s},${y - 0.25 * s} ${x - 0.55 * s},${y - 0.85 * s} ${x},${y - 0.42 * s} C${x + 0.55 * s},${y - 0.85 * s} ${x + 0.9 * s},${y - 0.25 * s} ${x},${y + 0.35 * s}Z`;
export const drop = (x: number, y: number, s: number) => `M${x},${y - 0.5 * s} Q${x + 0.42 * s},${y + 0.05 * s} ${x + 0.3 * s},${y + 0.3 * s} A${0.32 * s},${0.32 * s} 0 0 1 ${x - 0.3 * s},${y + 0.3 * s} Q${x - 0.42 * s},${y + 0.05 * s} ${x},${y - 0.5 * s}Z`;
/** Five-pointed star */
export const star = (x: number, y: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * 36 * Math.PI) / 180, rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(x + Math.sin(a) * rr).toFixed(3)},${(y - Math.cos(a) * rr).toFixed(3)}`);
  }
  return `M${pts.join(' L')}Z`;
};
/* ---------- Shapes for drawing accessories ---------- */
export const f2 = (v: number) => +v.toFixed(3);
/** Ellipse (path string) */
export const E = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${f2(cx - rx)},${f2(cy)} a${f2(rx)},${f2(ry)} 0 1 0 ${f2(2 * rx)},0 a${f2(rx)},${f2(ry)} 0 1 0 ${f2(-2 * rx)},0Z`;
/** Rounded rectangle (path string) */
export const RR = (x: number, y: number, w: number, h: number, r: number) =>
  `M${f2(x + r)},${f2(y)} H${f2(x + w - r)} Q${f2(x + w)},${f2(y)} ${f2(x + w)},${f2(y + r)} V${f2(y + h - r)} Q${f2(x + w)},${f2(y + h)} ${f2(x + w - r)},${f2(y + h)} H${f2(x + r)} Q${f2(x)},${f2(y + h)} ${f2(x)},${f2(y + h - r)} V${f2(y + r)} Q${f2(x)},${f2(y)} ${f2(x + r)},${f2(y)}Z`;
/** Puffy circle (pom-poms, clouds) */
export const fluffy = (cx: number, cy: number, r: number, n = 9, rot = 0) => {
  const pt = (i: number) => {
    const a = ((i * 360) / n + rot) * (Math.PI / 180);
    return [f2(cx + Math.sin(a) * r), f2(cy - Math.cos(a) * r)];
  };
  const bump = f2(2 * r * Math.sin(Math.PI / n) * 0.62);
  let d = `M${pt(0).join(',')}`;
  for (let i = 1; i <= n; i++) d += ` A${bump},${bump} 0 0 1 ${pt(i).join(',')}`;
  return d + 'Z';
};
/** Four-pointed sparkle */
export const sparkle = (x: number, y: number, s: number, k = 0.18) =>
  `M${f2(x)},${f2(y - s)} Q${f2(x + s * k)},${f2(y - s * k)} ${f2(x + s)},${f2(y)} Q${f2(x + s * k)},${f2(y + s * k)} ${f2(x)},${f2(y + s)} Q${f2(x - s * k)},${f2(y + s * k)} ${f2(x - s)},${f2(y)} Q${f2(x - s * k)},${f2(y - s * k)} ${f2(x)},${f2(y - s)}Z`;
/** Return the point list mirrored in x (for symmetric parts) */
export const mx = (sx: number, d: string) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${f2(sx * +x)},${y}`);

export const GOLD = '#ffd23f', GOLD_D = '#e0a21a', GOLD_DD = '#b97c0c';
export const SILVER = '#d3d9e0', SILVER_D = '#a3adb8';
export const WHITE_D = '#dde3ea', WHITE_DD = '#c3ccd6';
export const EAR_PINK = '#ffc2cc';
export const GREEN = '#3fb27f', GREEN_D = '#2b8a5f';
export const STRAW = '#f2cf7a', STRAW_D = '#d4a84a', STRAW_DD = '#b0862e';
export const WOOD = '#a3754a', WOOD_D = '#7a5233';
export const DARK = '#2b2f38', DARK_D = '#1b1e25';
/** Fill shapes with holes etc. using the even-odd rule (donut, fan holes, etc.) */
export const evenodd = (e: Element) => { e.setAttribute('fill-rule', 'evenodd'); return e; };
