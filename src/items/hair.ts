import type { Helpers } from '../svg';
import { E, EAR_PINK, evenodd, GOLD, GOLD_D, GOLD_DD, GREEN, GREEN_D, RR, SILVER, SILVER_D, f2, fluffy, mx, sparkle, star, type Accessory } from './shapes';

/* ---------- Helpers used only in this file ---------- */
/** Outlined line (sticks, stems, rings, etc.): a colored line over a thick outline line */
const tube = (h: Helpers, d: string, w: number, col: string, parent?: Element) => {
  h.path(d, { stroke: 'k', w: w + 1 }, parent);
  h.path(d, { stroke: col, w }, parent);
};
/** Small five-petal flower (for flower crowns and flower-ornament buds) */
const bloom = (h: Helpers, x: number, y: number, r: number, fill: string, shadeColor: string, rot = 0, parent?: Element) => {
  const d = fluffy(x, y, r, 5, rot);
  h.blob(d, { fill, rim: [r * 0.12, r * 0.2], shadeColor, hi: E(x - r * 0.42, y - r * 0.5, r * 0.22, r * 0.14), hiOpacity: 0.7, w: 0.75 }, parent);
  // Petal boundaries (from the center to the notches)
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 + rot) * Math.PI) / 180;
    s += `M${f2(x + Math.sin(a) * r * 0.36)},${f2(y - Math.cos(a) * r * 0.36)} L${f2(x + Math.sin(a) * r * 0.78)},${f2(y - Math.cos(a) * r * 0.78)} `;
  }
  h.path(s, { stroke: shadeColor, w: 0.4 }, parent);
  h.blob(E(x, y, r * 0.3), { fill: GOLD, rim: [r * 0.04, r * 0.07], shadeColor: GOLD_D, w: 0.6 }, parent);
};
/** One leaf (from base x,y toward angle deg, with length len) */
const leafAt = (h: Helpers, x: number, y: number, len: number, deg: number, parent?: Element) => {
  const g = h.group(`translate(${f2(x)},${f2(y)}) rotate(${deg})`, parent);
  const d = `M0,0 C${f2(len * 0.3)},${f2(-len * 0.34)} ${f2(len * 0.8)},${f2(-len * 0.3)} ${f2(len)},0 C${f2(len * 0.7)},${f2(len * 0.3)} ${f2(len * 0.25)},${f2(len * 0.26)} 0,0Z`;
  h.blob(d, { fill: GREEN, shade: `M0,0 L${f2(len)},0 L${f2(len)},${f2(len)} L0,${f2(len)}Z`, shadeColor: GREEN_D, w: 0.7 }, g);
  h.path(`M${f2(len * 0.12)},0 Q${f2(len * 0.5)},${f2(-len * 0.04)} ${f2(len * 0.84)},0`, { stroke: GREEN_D, w: 0.4 }, g);
};

// Hair and head
export const HAIR: Record<string, Accessory> = {
  ribbon: { label: 'Ribbon', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    const g = h.group('translate(.56,-.8) rotate(22) scale(.92)');
    // Tails: V-shaped notch, the back side (right half) is shaded
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M-.05,.06 Q-.16,.3 -.32,.54 L-.18,.5 L-.1,.62 Q.0,.36 .05,.08Z'), {
      shade: mx(sx, 'M-.1,.1 Q-.1,.36 -.06,.66 L.2,.66 L.2,.1Z'), hi: mx(sx, 'M-.08,.14 Q-.14,.3 -.24,.46 L-.2,.46 Q-.12,.32 -.06,.16Z'), hiOpacity: 0.5,
    }, g));
    [-1, 1].forEach(sx => {
      h.blob(mx(sx, 'M0,0 C-.2,-.54 -.86,-.58 -.86,-.12 C-.86,.3 -.26,.25 0,0Z'), {
        shade: mx(sx, 'M-.04,.02 C-.2,-.22 -.48,-.3 -.62,-.14 C-.46,-.06 -.24,-.02 -.04,.02Z M-.86,.04 C-.7,.22 -.3,.22 0,.0 L0,.4 L-.9,.4Z'),
        hi: mx(sx, 'M-.7,-.22 C-.62,-.42 -.42,-.44 -.3,-.36 C-.44,-.36 -.58,-.3 -.66,-.18Z'), hiOpacity: 0.65,
      }, g);
      // Dark gap inside the loop and cloth wrinkles
      h.blob(mx(sx, 'M-.1,-.02 C-.2,-.16 -.36,-.2 -.44,-.12 C-.34,-.08 -.22,-.05 -.1,-.02Z'), { fill: 'dd', w: 0 }, g);
      h.path(mx(sx, 'M-.14,.06 Q-.4,.1 -.62,.02 M-.16,-.12 Q-.34,-.32 -.56,-.34'), { stroke: 'd', w: 0.5 }, g);
    });
    // Knot: wrinkles wrapping around top and bottom
    h.blob(RR(-.14, -.17, .28, .33, .1), { shade: 'M.03,-.3 L.3,-.3 L.3,.3 L.03,.3Z', hi: 'M-.09,-.12 L-.04,-.12 L-.04,.1 L-.09,.1Z', hiOpacity: 0.55 }, g);
    h.path('M-.13,-.06 Q0,-.02 .13,-.07 M-.13,.07 Q0,.1 .13,.06', { stroke: 'dd', w: 0.45 }, g);
  } }] },
  flower: { label: 'Hair flower', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    const g = h.group('translate(-.6,-.82) scale(1.35)');
    // Two leaves (behind the large flower)
    leafAt(h, .06, .04, .56, 28, g);
    leafAt(h, -.04, .04, .62, 166, g);
    const petal = 'M0,-.05 C-.2,-.1 -.25,-.36 -.11,-.43 Q-.04,-.44 0,-.4 Q.04,-.44 .11,-.43 C.25,-.36 .2,-.1 0,-.05Z';
    for (let i = 0; i < 5; i++) {
      const pg = h.group(`rotate(${i * 72 + 10})`, g);
      h.blob(petal, { fill: 'l', shade: 'M-.3,-.3 C-.1,-.22 .1,-.22 .3,-.3 L.3,0 L-.3,0Z', shadeColor: 'm', hi: 'M-.12,-.34 Q-.08,-.42 .0,-.4 Q-.06,-.36 -.08,-.3Z', hiOpacity: 0.85, w: 0.85 }, pg);
      h.path('M0,-.12 V-.3 M-.05,-.14 L-.08,-.24 M.05,-.14 L.08,-.24', { stroke: 'c', w: 0.4, opacity: 0.6 }, pg);
    }
    h.blob(E(0, 0, .11), { fill: GOLD, rim: [0.02, 0.03], shadeColor: GOLD_D, hi: E(-.04, -.04, .03, .02), hiOpacity: 0.8, w: 0.8 }, g);
    [[-0.03, -0.0], [0.04, 0.02], [0.0, 0.05], [.03, -.04]].forEach(([x, y]) => h.circ(x, y, 0.014, { fill: GOLD_DD, stroke: 'n' }, g));
  } }] },
  buns: { label: 'Twin buns', cat: 'hair', parts: [
    // This is a single layer, so draw the hair tie where the head does not hide it (outside the base of the bun)
    { layer: 'back', draw: h => [-1, 1].forEach(sx => {
      const cx = sx * 0.6, cy = -0.98;
      const at = (x: number, y: number) => `${f2(cx + sx * x)},${f2(cy + y)}`;
      h.blob(E(cx, cy, .36), {
        rim: [sx * 0.04, 0.07],
        hi: `M${f2(cx - 0.24)},${f2(cy - 0.06)} Q${f2(cx - 0.2)},${f2(cy - 0.26)} ${f2(cx)},${f2(cy - 0.29)} Q${f2(cx - 0.16)},${f2(cy - 0.2)} ${f2(cx - 0.2)},${f2(cy - 0.02)}Z`, hiOpacity: 0.5,
      });
      // Swirl of wrapped hair
      h.path(`M${at(-.26, .14)} C${at(-.34, -.16)} ${at(-.08, -.32)} ${at(.12, -.24)} C${at(.3, -.16)} ${at(.3, .08)} ${at(.14, .16)}`, { stroke: 'd', w: 0.65 });
      h.path(`M${at(-.12, .1)} C${at(-.18, -.08)} ${at(0, -.16)} ${at(.1, -.1)} C${at(.18, -.04)} ${at(.12, .06)} ${at(.04, .06)}`, { stroke: 'd', w: 0.6 });
      h.path(`M${at(.06, .3)} Q${at(.24, .26)} ${at(.32, .12)}`, { stroke: 'd', w: 0.55 });
      // Scrunchie: a pleated ring
      const tg = h.group(`translate(${f2(sx * 0.82)},-.72) rotate(${sx * 40})`);
      h.blob(fluffy(0, 0, .15, 8), { fill: GOLD, rim: [0.02, 0.04], shadeColor: GOLD_D, hi: E(-.05, -.07, .04, .025), hiOpacity: 0.8, w: 0.8 }, tg);
      h.path('M-.08,-.04 Q0,.02 .08,-.04 M-.06,.06 Q0,.1 .06,.06', { stroke: GOLD_DD, w: 0.4 }, tg);
    }) },
  ] },
  topbun: { label: 'Bun', cat: 'hair', parts: [{ layer: 'back', draw: h => {
    // Far side of the hairpin (behind the bun)
    tube(h, 'M-.6,-.97 L-.1,-1.17', 0.8, '#a3754a');
    h.blob(E(0, -1.18, .38, .34), {
      rim: [0.05, 0.07],
      hi: 'M-.26,-1.24 Q-.2,-1.44 .02,-1.48 Q-.14,-1.38 -.2,-1.2Z', hiOpacity: 0.5,
    });
    h.path('M-.26,-1.02 C-.32,-1.3 -.1,-1.44 .08,-1.4 C.28,-1.34 .3,-1.14 .16,-1.06 M-.06,-1.1 C-.1,-1.22 .02,-1.28 .1,-1.22', { stroke: 'd', w: 0.65 });
    // Hair tie at the base
    h.blob('M-.3,-.94 Q0,-.86 .3,-.94 L.27,-1.02 Q0,-.95 -.27,-1.02Z', { fill: 'dd', w: 0.7 });
    // Near side of the hairpin, with bead ornaments and dangling decorations
    tube(h, 'M.2,-1.29 L.62,-1.46', 0.8, '#a3754a');
    h.path('M.56,-1.42 Q.6,-1.24 .58,-1.1', { stroke: 'k', w: 0.45 });
    h.blob(E(.58, -1.06, .045, .06), { fill: 'l', rim: [0.01, 0.015], shadeColor: 'm', w: 0.55 });
    h.blob(E(.68, -1.49, .1), { fill: GOLD, rim: [0.02, 0.03], shadeColor: GOLD_D, hi: E(.65, -1.53, .03, .02), hiOpacity: 0.9, w: 0.8 });
  } }] },
  ahoge: { label: 'Cowlick', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    // Two thin pointed strands (tips curl round)
    h.path('M.02,-.96 C0,-1.18 -.16,-1.32 -.34,-1.27 C-.4,-1.25 -.38,-1.2 -.33,-1.21 C-.2,-1.22 -.1,-1.12 -.08,-.96Z', { fill: 'k', w: 0.5 });
    h.path('M-.05,-.96 C-.12,-1.3 .1,-1.56 .38,-1.46 C.52,-1.4 .56,-1.28 .48,-1.22 C.46,-1.3 .38,-1.36 .28,-1.34 C.14,-1.32 .08,-1.18 .1,-.96Z', { fill: 'k', w: 0.5 });
    h.path('M-.01,-1.06 C-.02,-1.28 .14,-1.42 .3,-1.42', { stroke: '#fff', w: 0.35, opacity: 0.25 });
  } }] },
  bearears: { label: 'Bear ears', cat: 'hair', parts: [{ layer: 'back', draw: h => [-1, 1].forEach(sx => {
    h.blob(E(sx * 0.72, -.78, .33, .31), { rim: [sx * 0.04, 0.06], hi: E(sx * 0.72 - 0.12, -.96, .09, .05), hiOpacity: 0.55 });
    // Inside: add a little shadow at the edge so it looks hollow
    h.blob(E(sx * 0.74, -.8, .18, .17), { fill: 'l', shade: E(sx * 0.74, -.86, .18, .14), shadeColor: 'm', w: 0.5 });
  }) }] },
  catears: { label: 'Cat ears', cat: 'hair', parts: [{ layer: 'back', draw: h => [-1, 1].forEach(sx => {
    const ear = mx(sx, 'M.28,-.9 C.48,-1.08 .7,-1.3 .84,-1.42 Q.92,-1.47 .95,-1.36 C1.0,-1.12 .98,-.8 .93,-.5Z');
    h.blob(ear, { rim: [sx * 0.05, 0.03], hi: mx(sx, 'M.8,-1.3 Q.86,-1.38 .9,-1.32 Q.88,-1.2 .86,-1.12Z'), hiOpacity: 0.6 });
    h.blob(mx(sx, 'M.46,-.86 C.6,-1.0 .72,-1.12 .81,-1.22 C.87,-1.04 .87,-.88 .84,-.72Z'), { fill: EAR_PINK, shade: mx(sx, 'M.66,-1.3 L.95,-1.3 L.95,-.6 L.76,-.6Z'), shadeColor: '#f4a6b4', w: 0.45 });
    // Hair inside the ear
    h.path(mx(sx, 'M.58,-.84 Q.62,-.94 .7,-1.0 M.68,-.8 Q.72,-.9 .76,-.95 M.78,-.78 Q.8,-.86 .8,-.9'), { stroke: 'k', w: 0.4 });
  }) }] },
  bunnyears: { label: 'Bunny ears', cat: 'hair', parts: [{ layer: 'back', draw: h => {
    // Left: ear standing straight up
    h.blob('M-.24,-.88 C-.46,-1.5 -.62,-2.24 -.38,-2.36 C-.12,-2.46 .04,-1.72 .04,-.94Z', {
      rim: [0.05, 0.03], hi: 'M-.42,-1.5 C-.52,-1.86 -.52,-2.14 -.44,-2.26 C-.42,-2.04 -.4,-1.76 -.36,-1.5Z', hiOpacity: 0.55,
    });
    h.blob('M-.16,-.98 C-.3,-1.5 -.42,-2.06 -.34,-2.2 C-.2,-2.22 -.1,-1.62 -.05,-.98Z', { fill: EAR_PINK, shade: 'M-.5,-1.3 C-.3,-1.2 -.1,-1.2 0,-1.3 L0,-.9 L-.5,-.9Z', shadeColor: '#f4a6b4', w: 0.45 });
    // Right: ear with a folded tip
    h.blob('M.08,-.92 C.1,-1.5 .26,-1.92 .52,-1.98 C.8,-2.04 1.04,-1.86 1.0,-1.64 C.82,-1.76 .62,-1.68 .52,-1.5 C.44,-1.32 .4,-1.1 .36,-.86Z', {
      rim: [0.05, 0.04], shade: 'M.5,-1.5 C.62,-1.68 .82,-1.76 1.0,-1.64 L1.1,-1.5 L.5,-1.4Z',
      hi: 'M.2,-1.4 C.24,-1.66 .36,-1.84 .5,-1.9 C.4,-1.76 .3,-1.6 .26,-1.4Z', hiOpacity: 0.5,
    });
    h.blob('M.16,-.98 C.18,-1.4 .3,-1.76 .48,-1.82 C.38,-1.6 .32,-1.3 .28,-.98Z', { fill: EAR_PINK, w: 0.45 });
    h.path('M.52,-1.5 Q.58,-1.62 .7,-1.68', { stroke: 'd', w: 0.5 });
  } }] },
  horns: { label: 'Horns', cat: 'hair', parts: [{ layer: 'back', draw: h => [-1, 1].forEach(sx => {
    const d = mx(sx, 'M.24,-.94 C.3,-1.24 .62,-1.42 .98,-1.54 C.88,-1.3 .8,-1.04 .7,-.74Z');
    h.blob(d, { rim: [sx * -0.04, 0.05], hi: mx(sx, 'M.34,-1.08 C.46,-1.26 .66,-1.38 .88,-1.46 C.64,-1.32 .5,-1.2 .4,-1.02Z'), hiOpacity: 0.55 });
    // Joints: spaced wider toward the base
    const g = h.clip(d);
    h.path(mx(sx, 'M.3,-1.18 Q.46,-1.0 .72,-.98 M.48,-1.32 Q.6,-1.16 .8,-1.16 M.66,-1.42 Q.74,-1.3 .88,-1.32'), { stroke: 'd', w: 0.55 }, g);
  }) }] },
  halo: { label: 'Halo', cat: 'hair', parts: [{ layer: 'back', draw: h => {
    h.ellipse(0, -1.4, 0.64, 0.2, { stroke: '#fff3a0', w: 5.2, opacity: 0.35 });
    h.ellipse(0, -1.4, 0.64, 0.2, { stroke: 'k', w: 2.6 });
    h.ellipse(0, -1.4, 0.64, 0.2, { stroke: GOLD, w: 1.5 });
    // Far side (top) is light, near side (bottom) is dark
    h.path('M-.5,-1.52 Q-.2,-1.61 .14,-1.6', { stroke: '#fffbe0', w: 0.6 });
    h.path('M-.5,-1.27 Q-.1,-1.18 .3,-1.22 Q.5,-1.25 .6,-1.32', { stroke: GOLD_D, w: 0.6 });
    h.path(sparkle(.86, -1.66, .13), { fill: '#fffbe0', w: 0.6 });
    h.path(sparkle(-.84, -1.22, .08), { fill: GOLD, w: 0.5 });
    h.circ(-.74, -1.62, 0.025, { fill: GOLD, stroke: 'n' });
  } }] },
  tiara: { label: 'Tiara', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    // Crown plate: tall peak in the middle, small peaks on both sides
    const t = 'M-.76,-.68 L-.64,-.92 L-.5,-.84 L-.34,-1.04 L-.18,-.94 L0,-1.32 L.18,-.94 L.34,-1.04 L.5,-.84 L.64,-.92 L.76,-.68 Q0,-.98 -.76,-.68Z';
    h.blob(t, { fill: SILVER, shadeColor: SILVER_D, shade: 'M.06,-1.4 L.36,-.9 L.8,-.6 L1.2,-.6 L1.2,-1.4Z', hi: 'M-.62,-.76 L-.6,-.88 L-.5,-.8 L-.38,-.96 L-.34,-.86 L-.52,-.76Z', hiOpacity: 0.85 });
    // Openwork pattern
    h.path('M-.28,-.88 Q-.18,-.98 -.08,-.9 M.28,-.88 Q.18,-.98 .08,-.9', { stroke: SILVER_D, w: 0.45 });
    h.path('M-.82,-.62 Q0,-.98 .82,-.62', { stroke: 'k', w: 2.1 });
    h.path('M-.82,-.62 Q0,-.98 .82,-.62', { stroke: SILVER, w: 1.0 });
    h.path('M-.6,-.71 Q0,-.92 .6,-.71', { stroke: '#fff', w: 0.35, opacity: 0.8 });
    // Gems (color-changeable) and pearls on the tips of the peaks
    h.blob('M0,-1.17 L.1,-1.06 L.07,-.95 L-.07,-.95 L-.1,-1.06Z', { shade: 'M0,-1.2 L.2,-1.2 L.2,-.9 L0,-.9Z', hi: 'M-.06,-1.06 L0,-1.13 L0,-1.06Z', hiOpacity: 0.9, w: 0.75 });
    [-1, 1].forEach(sx => {
      h.blob(E(sx * 0.34, -.92, .055, .065), { rim: [0.015, 0.02], hi: E(sx * 0.34 - .015, -.94, .015, .02), hiOpacity: 0.9, w: 0.65 });
      [[.64, -.95], [.34, -1.08]].forEach(([x, y]) => h.blob(E(sx * x, y, .035), { fill: '#fff', rim: [0.008, 0.012], shadeColor: SILVER_D, w: 0.5 }));
    });
    h.blob(E(0, -1.36, .045), { fill: '#fff', rim: [0.01, 0.015], shadeColor: SILVER_D, w: 0.55 });
    h.path(sparkle(.3, -1.32, .09), { fill: '#fff', w: 0.5 });
  } }] },
  hairpin: { label: 'Hairpin', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    // Snap clip: a plate tapering to the tip, with a long narrow slot (the head shows through)
    const pin = 'M-.3,-.11 C-.4,-.11 -.4,.11 -.3,.11 L.24,.055 C.32,.05 .32,-.05 .24,-.055Z';
    const slot = 'M-.22,-.032 L.14,-.016 Q.17,0 .14,.016 L-.22,.032 Q-.25,0 -.22,-.032Z';
    [[.36, -.93, -26], [.7, -.65, -42]].forEach(([x, y, r]) => {
      const g = h.group(`translate(${x},${y}) rotate(${r}) scale(1.35)`);
      evenodd(h.path(`${pin} ${slot}`, { fill: 'c', stroke: 'n' }, g));
      const cg = h.clip(pin, g);
      h.path('M-.4,.06 L.4,.026 L.4,.2 L-.4,.2Z', { fill: 'd', stroke: 'n' }, cg);
      h.path('M-.3,-.07 L.2,-.036', { stroke: '#fff', w: 0.4, opacity: 0.6 }, cg);
      h.path(slot, { stroke: 'k', w: 0.5 }, g);
      h.path(pin, { stroke: 'k', w: 0.8 }, g);
    });
    // Star ornament
    const sg = h.group('translate(.9,-1.02) rotate(12) scale(1.3)');
    h.blob(star(0, 0, .16), { fill: GOLD, shadeColor: GOLD_D, shade: 'M0,0 L.3,0 L.3,.3 L-.3,.3Z', hi: 'M-.02,-.12 L.0,-.04 L-.08,-.02Z', hiOpacity: 0.8, w: 0.8 }, sg);
    h.path(sparkle(.16, -.18, .05), { fill: '#fff', w: 0.4 }, sg);
  } }] },
  dogears: { label: 'Dog ears', cat: 'hair', parts: [{ layer: 'front', draw: h => [-1, 1].forEach(sx => {
    // Ear hanging at the side of the head (follows the edge of the head so it does not cover the face). The lower edge waves slightly at the hair tips
    const ear = mx(sx, 'M.5,-.86 C.86,-1.06 1.26,-.96 1.34,-.6 C1.42,-.22 1.42,.26 1.26,.5 Q1.2,.62 1.12,.56 Q1.06,.7 .96,.62 Q.84,.66 .82,.48 C.78,.1 .86,-.24 .8,-.5 C.76,-.66 .64,-.74 .5,-.72Z');
    h.blob(ear, { rim: [sx * -0.06, 0.08], hi: mx(sx, 'M.92,-.9 C1.12,-.88 1.24,-.76 1.28,-.56 C1.16,-.7 1.04,-.8 .9,-.82Z'), hiOpacity: 0.5 });
    // Fold at the base and fur direction
    h.path(mx(sx, 'M.62,-.8 Q.78,-.72 .84,-.56'), { stroke: 'dd', w: 0.5 });
    h.path(mx(sx, 'M1.06,.44 Q.98,.1 1.02,-.3 M1.2,.34 Q1.18,.06 1.22,-.16'), { stroke: 'd', w: 0.5 });
  }) }] },
  leaf: { label: 'Leaf', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    tube(h, 'M0,-.96 Q.06,-1.16 .02,-1.32', 0.9, GREEN_D);
    const big = 'M.02,-1.3 C.28,-1.64 .8,-1.7 1.0,-1.44 C.74,-1.18 .32,-1.12 .02,-1.3Z';
    h.blob(big, { fill: GREEN, shade: 'M0,-1.3 C.3,-1.2 .7,-1.22 1.0,-1.44 L1.1,-1.1 L0,-1.1Z', shadeColor: GREEN_D, hi: 'M.2,-1.42 C.36,-1.56 .6,-1.62 .76,-1.56 C.56,-1.54 .38,-1.48 .26,-1.38Z', hiOpacity: 0.5 });
    // Leaf veins
    h.path('M.08,-1.32 Q.5,-1.4 .9,-1.44 M.36,-1.37 L.48,-1.5 M.6,-1.41 L.7,-1.52 M.4,-1.38 L.5,-1.3', { stroke: GREEN_D, w: 0.45 });
    const sm = 'M.02,-1.28 C-.14,-1.5 -.48,-1.52 -.6,-1.34 C-.44,-1.18 -.18,-1.16 .02,-1.28Z';
    h.blob(sm, { fill: GREEN, rim: [0.02, 0.04], shadeColor: GREEN_D, hi: 'M-.14,-1.4 C-.26,-1.46 -.4,-1.46 -.48,-1.4 C-.36,-1.42 -.24,-1.4 -.16,-1.36Z', hiOpacity: 0.5 });
    h.path('M-.04,-1.3 Q-.3,-1.34 -.52,-1.34', { stroke: GREEN_D, w: 0.4 });
    // Droplet
    h.blob('M.86,-1.62 Q.92,-1.54 .91,-1.5 A.05,.05 0 0 1 .81,-1.5 Q.8,-1.54 .86,-1.62Z', { fill: '#bfe8ff', rim: [0.01, 0.015], shadeColor: '#8cc8ec', hi: E(.845, -1.52, .012, .016), hiOpacity: 0.9, w: 0.5 });
  } }] },
  katyusha: { label: 'Headband', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    // Thick band: sandwiched between an outer arc and an inner arc
    const band = 'M-.99,-.38 C-1.07,-1.42 1.07,-1.42 .99,-.38 Q.93,-.31 .87,-.38 C.88,-1.1 -.88,-1.1 -.87,-.38 Q-.93,-.31 -.98,-.38Z';
    h.blob(band, { rim: [0, 0.05], hi: 'M-.84,-.66 C-.84,-.98 -.54,-1.13 -.24,-1.16 C-.5,-1.1 -.76,-.96 -.78,-.64Z', hiOpacity: 0.6 });
    // Polka-dot pattern
    [[-0.62, -.94], [-0.22, -1.1], [0.22, -1.1], [0.62, -.94], [-.86, -.6], [.86, -.6]].forEach(([x, y]) => h.circ(x, y, 0.04, { fill: '#fff', stroke: 'n', opacity: 0.85 }));
  } }] },

  /* ---------- Added ---------- */
  twintails: { label: 'Pigtails', cat: 'hair', parts: [{ layer: 'back', draw: h => [-1, 1].forEach(sx => {
    // Bulges outward from the side of the head, with the tips flipping inward
    const tail = mx(sx, 'M.72,-.82 C1.04,-1.06 1.5,-.94 1.62,-.5 C1.74,-.04 1.58,.44 1.26,.72 C1.32,.5 1.3,.36 1.22,.26 C1.18,.42 1.08,.54 .96,.6 C1.06,.36 1.06,.02 .96,-.26 C.92,-.4 .86,-.5 .78,-.56Z');
    h.blob(tail, { rim: [sx * -0.07, 0.06], hi: mx(sx, 'M1.12,-.86 C1.34,-.8 1.5,-.6 1.54,-.32 C1.44,-.52 1.3,-.7 1.1,-.78Z'), hiOpacity: 0.5 });
    h.path(mx(sx, 'M1.0,-.72 C1.36,-.62 1.46,-.2 1.38,.28 M1.12,-.52 C1.24,-.3 1.26,0 1.2,.22'), { stroke: 'd', w: 0.55 });
    // Star hair tie
    const tg = h.group(`translate(${f2(sx * 0.86)},-.72) rotate(${sx * 18})`);
    h.blob(RR(-.08, -.11, .16, .22, .07), { fill: 'dd', w: 0.7 }, tg);
    h.blob(star(0, -.02, .17), { fill: GOLD, shadeColor: GOLD_D, shade: 'M0,-.02 L.3,-.02 L.3,.3 L-.3,.3Z', hi: 'M-.02,-.14 L0,-.06 L-.08,-.04Z', hiOpacity: 0.8, w: 0.75 }, tg);
  }) }] },
  ponytail: { label: 'Ponytail', cat: 'hair', parts: [{ layer: 'back', draw: h => {
    // Flows from the upper back of the head to the right and hangs down
    const tail = 'M.44,-.94 C.74,-1.3 1.34,-1.24 1.56,-.88 C1.8,-.5 1.7,.04 1.44,.4 C1.48,.2 1.46,.08 1.4,0 C1.36,.14 1.28,.24 1.16,.3 C1.34,0 1.36,-.4 1.2,-.62 C1.06,-.78 .88,-.8 .72,-.7Z';
    h.blob(tail, { rim: [-0.07, 0.07], hi: 'M.86,-1.1 C1.1,-1.16 1.36,-1.06 1.48,-.84 C1.32,-.98 1.1,-1.04 .9,-1.04Z', hiOpacity: 0.55 });
    h.path('M.9,-.96 C1.3,-.98 1.54,-.6 1.46,-.1 M1.1,-.84 C1.36,-.7 1.42,-.38 1.36,-.04 M1.56,-.6 Q1.6,-.3 1.54,-.12', { stroke: 'd', w: 0.55 });
    // Scrunchie
    const tg = h.group('translate(.68,-.9) rotate(40)');
    h.blob(fluffy(0, 0, .16, 8), { fill: 'l', rim: [0.02, 0.04], shadeColor: 'm', hi: E(-.05, -.08, .045, .025), hiOpacity: 0.8, w: 0.8 }, tg);
    h.path('M-.09,-.04 Q0,.02 .09,-.04 M-.07,.06 Q0,.1 .07,.06', { stroke: 'm', w: 0.45 }, tg);
  } }] },
  flowercrown: { label: 'Flower crown', cat: 'hair', parts: [{ layer: 'front', draw: h => {
    // Along the edge of the head, line up leaves and small flowers on a vine
    const at = (deg: number, r = 0.97): [number, number] => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
    const vine = [-78, -40, 0, 40, 78].map(a => at(a).map(f2).join(','));
    tube(h, `M${vine[0]} Q${at(-58, 1.06).map(f2).join(',')} ${vine[1]} Q${at(-20, 1.0).map(f2).join(',')} ${vine[2]} Q${at(20, 1.0).map(f2).join(',')} ${vine[3]} Q${at(58, 1.06).map(f2).join(',')} ${vine[4]}`, 0.7, GREEN_D);
    [-70, -46, -14, 14, 46, 70].forEach((a, i) => {
      const [x, y] = at(a);
      leafAt(h, x, y, .26, a - 90 + (i % 2 ? 50 : -50) + (a > 0 ? 0 : 180));
    });
    const flowers: [number, number, string, string][] = [
      [-62, .15, 'l', 'm'], [-30, .17, 'c', 'd'], [0, .2, 'w', '#e3d6cc'], [30, .17, 'c', 'd'], [62, .15, 'l', 'm'],
    ];
    flowers.forEach(([a, r, fill, sc], i) => {
      const [x, y] = at(a, 1.0);
      bloom(h, x, y, r, fill, sc, a + i * 13);
    });
    [-82, 82].forEach(a => { const [x, y] = at(a, 1.0); h.blob(E(x, y, .06), { fill: 'm', rim: [0.01, 0.02], w: 0.55 }); });
  } }] },
  antennae: { label: 'Antennae', cat: 'hair', parts: [{ layer: 'back', draw: h => [-1, 1].forEach(sx => {
    // Flexible stem and a round bead at the tip
    tube(h, mx(sx, 'M.22,-.9 C.24,-1.3 .36,-1.56 .6,-1.74'), 0.8, '#3a3f4a');
    const cx = sx * 0.66, cy = -1.8;
    h.blob(E(cx, cy, .17), { rim: [0.03, 0.05], hi: E(cx - .06, cy - .06, .05, .035), hiOpacity: 0.85 });
    h.circ(cx + .07, cy + .07, 0.02, { fill: '#fff', stroke: 'n', opacity: 0.6 });
  }) }] },
  foxears: { label: 'Fox ears', cat: 'hair', parts: [{ layer: 'back', draw: h => [-1, 1].forEach(sx => {
    // Larger and more pointed than cat ears, with a dark tip and fluffy white fur inside
    const ear = mx(sx, 'M.22,-.92 C.42,-1.24 .68,-1.6 .92,-1.82 Q.98,-1.86 1.0,-1.78 C1.08,-1.38 1.06,-.9 .94,-.5Z');
    h.blob(ear, { rim: [sx * 0.05, 0.03], shade: mx(sx, 'M.7,-1.62 Q.86,-1.5 1.1,-1.56 L1.1,-2 L.6,-2Z'), shadeColor: 'dd', hi: mx(sx, 'M.42,-1.12 C.56,-1.34 .72,-1.54 .86,-1.68 C.74,-1.46 .6,-1.28 .48,-1.08Z'), hiOpacity: 0.45 });
    h.blob(mx(sx, 'M.42,-.88 C.56,-1.1 .72,-1.34 .88,-1.5 C.94,-1.24 .92,-.98 .86,-.74 Q.8,-.84 .76,-.76 Q.7,-.86 .64,-.8 Q.56,-.88 .42,-.88Z'), { fill: '#fff7ec', shade: mx(sx, 'M.7,-1.6 L1,-1.6 L1,-.6 L.82,-.6Z'), shadeColor: '#f0dcc4', w: 0.5 });
    h.path(mx(sx, 'M.66,-.9 Q.7,-1.04 .78,-1.16 M.76,-.88 Q.8,-1.0 .84,-1.08'), { stroke: '#d9bfa0', w: 0.4 });
  }) }] },
  ramhorns: { label: 'Ram horns', cat: 'hair', parts: [{ layer: 'front', draw: h => [-1, 1].forEach(sx => {
    // At the side of the head so it does not cover the face. Grows from the top of the head and spirals outward at the side
    const cx = sx * 1.0, cy = -.5, k = .66;
    const p = (x: number, y: number) => `${f2(cx + sx * x * k)},${f2(cy + y * k)}`;
    const coil = `M${p(-.66, -.3)} C${p(-.4, -.7)} ${p(.36, -.62)} ${p(.42, -.08)} C${p(.46, .34)} ${p(.04, .5)} ${p(-.2, .34)} C${p(-.4, .2)} ${p(-.34, -.12)} ${p(-.12, -.16)} C${p(.04, -.18)} ${p(.1, .02)} ${p(.02, .1)}`;
    h.path(coil, { stroke: 'k', w: 3.6 });
    h.path(coil, { stroke: 'd', w: 2.6 });
    h.path(coil, { stroke: 'c', w: 1.7 });
    h.path(`M${p(-.5, -.5)} C${p(-.2, -.66)} ${p(.26, -.56)} ${p(.36, -.22)}`, { stroke: '#fff', w: 0.6, opacity: 0.5 });
    // Segment lines (perpendicular to the spiral)
    const ridges: [number, number, number][] = [[-.3, -.52, 72], [-.02, -.56, 90], [.22, -.44, 125], [.4, -.18, 165], [.38, .12, 205], [.16, .34, 245], [-.12, .36, 300]];
    ridges.forEach(([x, y, a]) => {
      const g = h.group(`translate(${p(x, y)}) rotate(${sx * a})`);
      h.path('M0,-.07 Q.025,0 0,.07', { stroke: 'dd', w: 0.45 }, g);
    });
  }) }] },
  chonmage: { label: 'Topknot', cat: 'hair', parts: [{ layer: 'back', draw: h => {
    // Topknot (mage) on the top of the head. The base is tied with a white cord (motoyui), and the tip fans out slightly like a brush
    h.blob('M-.36,-.9 C-.28,-1.16 .28,-1.16 .36,-.9Z', { rim: [0.02, 0.04], hi: 'M-.22,-1.04 Q-.1,-1.1 .02,-1.11 Q-.1,-1.06 -.18,-1.0Z', hiOpacity: 0.5 });
    const mage = 'M-.32,-1.06 C-.32,-1.2 -.16,-1.28 .04,-1.28 L.4,-1.29 Q.5,-1.36 .6,-1.34 Q.58,-1.22 .62,-1.1 Q.5,-1.1 .4,-1.15 L.04,-1.15 C-.1,-1.15 -.2,-1.1 -.32,-1.06Z';
    h.blob(mage, { rim: [0.02, 0.04], hi: 'M-.18,-1.2 C-.08,-1.25 .1,-1.25 .38,-1.26 L.38,-1.24 L0,-1.22 Z', hiOpacity: 0.6 });
    h.path('M.42,-1.25 Q.5,-1.26 .58,-1.3 M.42,-1.2 Q.5,-1.19 .58,-1.17', { stroke: 'd', w: 0.45 });
    h.blob(RR(-.02, -1.32, .11, .2, .03), { fill: '#fff', shade: 'M.05,-1.4 L.2,-1.4 L.2,-1.1 L.05,-1.1Z', shadeColor: '#dde3ea', w: 0.7 });
  } }] },
};
