import { DARK, DARK_D, E, GOLD, GOLD_D, GOLD_DD, GREEN, GREEN_D, RR, SILVER, SILVER_D, STRAW, STRAW_D, STRAW_DD, WHITE_D, WHITE_DD, f2, fluffy, mx, sparkle, star, type Accessory } from './shapes';

/** Make a line dotted (for stitches; length is in head-local units) */
const dash = (e: Element, a = 0.07, b = 0.06) => { e.setAttribute('stroke-dasharray', `${a} ${b}`); return e; };

// Hat (only one allowed)
export const HATS: Record<string, Accessory> = {
  cap: { label: 'Cap', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Six-panel crown → stitches and eyelets → patch → top button → brim
    const crown = 'M-.97,-.46 C-1.02,-1.4 1.02,-1.4 .97,-.46 Q0,-.56 -.97,-.46Z';
    h.blob(crown, {
      shade: 'M.36,-1.4 C.74,-1.12 .8,-.74 .7,-.4 L1.3,-.4 L1.3,-1.4Z',
      hi: 'M-.76,-.62 C-.78,-.96 -.56,-1.13 -.28,-1.17 C-.5,-1.03 -.62,-.86 -.62,-.62Z', hiOpacity: 0.55, w: 0,
    });
    const g = h.clip(crown);
    h.path('M0,-1.17 C-.34,-1.1 -.54,-.86 -.6,-.5 M0,-1.17 C.34,-1.1 .54,-.86 .6,-.5', { stroke: 'd', w: 0.65 }, g);
    dash(h.path('M-.08,-1.12 C-.4,-1.04 -.56,-.82 -.66,-.52 M.08,-1.12 C.4,-1.04 .56,-.82 .66,-.52', { stroke: 'd', w: 0.4, opacity: 0.8 }, g));
    dash(h.path('M-.92,-.58 Q0,-.68 .92,-.58', { stroke: 'd', w: 0.4, opacity: 0.8 }, g));
    [-1, 1].forEach(sx => h.circ(sx * 0.7, -.98, 0.035, { fill: 'dd', stroke: 'd', w: 0.4 }, g));
    h.path(crown, {});
    h.blob(E(0, -.82, .21, .18), { fill: 'w', rim: [0.02, 0.03], shadeColor: WHITE_D, w: 0.7 });
    dash(h.path(E(0, -.82, .16, .135), { stroke: 'c', w: 0.35 }), 0.04, 0.04);
    h.path(star(0, -.815, .1), { fill: 'c', stroke: 'n' });
    h.blob(E(0, -1.17, .09, .075), { fill: 'd', hi: E(-.03, -1.2, .035, .025), hiOpacity: 0.6, w: 0.8 });
    // Brim: sticks out front so it bulges downward; stitched edge
    const brim = 'M-1.05,-.5 Q0,-.66 1.05,-.5 Q1.13,-.38 .98,-.31 Q0,-.1 -.98,-.31 Q-1.13,-.38 -1.05,-.5Z';
    h.blob(brim, {
      fill: 'd', shade: 'M-1.3,-.36 Q0,-.16 1.3,-.36 L1.3,0 L-1.3,0Z', shadeColor: 'dd',
      hi: 'M-.84,-.47 Q0,-.58 .84,-.47 Q0,-.53 -.84,-.43Z', hiOpacity: 0.35, w: 0,
    });
    const bg = h.clip(brim);
    dash(h.path('M-.94,-.42 Q0,-.5 .94,-.42 M-.88,-.33 Q0,-.17 .88,-.33', { stroke: 'c', w: 0.4, opacity: 0.9 }, bg), 0.06, 0.05);
    h.path(brim, {});
  } }] },
  beanie: { label: 'Beanie', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Crown (vertical knit) → folded cuff (ribbing) → tag → pom-pom
    const dome = 'M-.94,-.52 C-.98,-1.44 .98,-1.44 .94,-.52Z';
    h.blob(dome, { shade: 'M.34,-1.44 C.72,-1.14 .78,-.8 .72,-.5 L1.3,-.5 L1.3,-1.44Z', w: 0 });
    const g = h.clip(dome);
    [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72].forEach(x => {
      h.path(`M${x},-.5 Q${f2(x * 0.92)},-.95 ${f2(x * 0.45)},-1.34`, { stroke: 'd', w: 0.55 }, g);
      // Knit stitch 'V'
      for (let t = 0.15; t < 0.9; t += 0.2) {
        const px = f2(x * (1 - t * 0.5) + 0.12), py = f2(-.5 - t * 0.8);
        h.path(`M${f2(px - 0.05)},${f2(py - 0.04)} L${px},${py} L${f2(px + 0.05)},${f2(py - 0.04)}`, { stroke: 'd', w: 0.35, opacity: 0.55 }, g);
      }
    });
    h.path('M-.66,-.66 C-.7,-.96 -.5,-1.12 -.3,-1.16', { stroke: '#fff', w: 1.6, opacity: 0.45 }, g);
    h.path(E(0, -.62, 1.0, .16), { fill: 'dd', stroke: 'n', opacity: 0.35 }, g);
    h.path(E(0, -1.28, .3, .1), { fill: 'dd', stroke: 'n', opacity: 0.25 }, g);
    h.path(dome, {});
    const cuff = RR(-1.03, -0.68, 2.06, 0.34, 0.15);
    h.blob(cuff, { fill: 'd', rim: [0, 0.07], shadeColor: 'dd', w: 0 });
    const cg = h.clip(cuff);
    for (let x = -0.95; x <= 0.96; x += 0.13) h.rect(f2(x - 0.035), -0.66, 0.07, 0.3, 0.03, { fill: 'c', stroke: 'n', opacity: 0.45 }, cg);
    for (let x = -0.885; x <= 0.9; x += 0.13) h.path(`M${f2(x)},-.64 V-.38`, { stroke: 'dd', w: 0.5 }, cg);
    h.path('M-.96,-.64 Q0,-.7 .96,-.64', { stroke: '#fff', w: 0.9, opacity: 0.35 }, cg);
    h.path(cuff, {});
    h.blob(RR(.52, -.6, .2, .16, .03), { fill: 'w', rim: [0, 0.03], shadeColor: WHITE_D, w: 0.6 });
    h.path('M.57,-.55 H.67 M.57,-.5 H.64', { stroke: 'c', w: 0.45 });
    // Pom-pom with fur strokes
    const pom = fluffy(0, -1.3, 0.24, 11);
    h.blob(pom, { fill: 'l', rim: [0.03, 0.05], shadeColor: 'm', hi: E(-.08, -1.39, .08, .06), hiOpacity: 0.75, w: 0 });
    const pg = h.clip(pom);
    [[-.1, -1.2, -.04, -1.27], [.06, -1.18, .04, -1.26], [.14, -1.3, .07, -1.31], [-.15, -1.33, -.08, -1.33], [.02, -1.42, .02, -1.36]].forEach(([a, b, c, d]) =>
      h.path(`M${a},${b} L${c},${d}`, { stroke: 'm', w: 0.5 }, pg));
    h.path(pom, { w: 0.95 });
  } }] },
  beret: { label: 'Beret', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Small stem → bulge flowing to the right → leather trim at the edge
    h.path('M.24,-1.2 Q.22,-1.37 .37,-1.43', { stroke: 'k', w: 2.4 });
    h.path('M.24,-1.21 Q.22,-1.36 .36,-1.42', { stroke: 'd', w: 1.0 });
    const b = 'M-.98,-.6 C-1.12,-1.02 -.36,-1.3 .34,-1.23 C1.06,-1.16 1.42,-.82 1.16,-.58 C.9,-.38 -.84,-.36 -.98,-.6Z';
    h.blob(b, {
      rim: [0.03, 0.1],
      shade: 'M-1.3,-.6 C-.6,-.5 .6,-.5 1.3,-.72 L1.3,-.2 L-1.3,-.2Z',
      hi: 'M-.68,-.9 C-.46,-1.1 -.06,-1.18 .22,-1.15 C-.08,-1.08 -.38,-1.0 -.56,-.84Z', hiOpacity: 0.5, w: 0,
    });
    const g = h.clip(b);
    // Soft wrinkles
    h.path('M.62,-1.18 Q.92,-1.0 .9,-.74 M-.34,-1.22 Q-.58,-1.0 -.62,-.72 M.2,-1.08 Q.3,-.9 .2,-.7', { stroke: 'd', w: 0.55, opacity: 0.6 }, g);
    h.path('M.98,-1.02 Q1.2,-.86 1.12,-.66', { stroke: '#fff', w: 1.0, opacity: 0.3 }, g);
    h.path('M-1.0,-.6 C-.86,-.42 .9,-.4 1.16,-.6', { stroke: 'dd', w: 3.2 }, g);
    dash(h.path('M-.9,-.56 C-.6,-.47 .7,-.45 1.06,-.6', { stroke: 'c', w: 0.4 }, g), 0.05, 0.05);
    h.path(b, {});
    h.path('M-.9,-.63 C-.5,-.5 .7,-.48 1.08,-.64', { stroke: 'dd', w: 0.6 });
  } }] },
  flatcap: { label: 'Flat cap', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Crown flowing forward → herringbone → front snap → short brim
    const crown = 'M-1,-.46 Q-1.06,-1.02 -.3,-1.12 Q.62,-1.2 .98,-.8 Q1.07,-.58 1,-.46 Q0,-.56 -1,-.46Z';
    h.blob(crown, { shade: 'M.3,-1.3 Q.84,-1.0 .76,-.4 L1.3,-.4 L1.3,-1.3Z', w: 0 });
    // Herringbone weave: direction alternates per row
    const g = h.clip(crown);
    for (let i = 0, x = -1.0; x < 1.05; x += 0.12, i++)
      for (let y = -1.18; y < -0.45; y += 0.09)
        h.path(`M${f2(x)},${f2(y)} l${i % 2 ? 0.06 : -0.06},.05`, { stroke: 'd', w: 0.4, opacity: 0.5 }, g);
    h.path('M-.9,-.62 Q-.3,-.94 .6,-.98 Q.88,-.94 .96,-.72', { stroke: 'd', w: 0.7 }, g);
    dash(h.path('M-.88,-.56 Q-.3,-.86 .6,-.9 Q.84,-.86 .9,-.7', { stroke: 'dd', w: 0.4, opacity: 0.8 }, g), 0.05, 0.05);
    h.path('M-.82,-.9 Q-.5,-1.06 -.16,-1.08', { stroke: '#fff', w: 1.4, opacity: 0.35 }, g);
    h.path(crown, {});
    h.blob(E(.06, -.78, .075, .06), { fill: 'dd', hi: E(.04, -.8, .03, .02), hiOpacity: 0.6, w: 0.7 });
    const brim = 'M-.76,-.5 Q0,-.66 .76,-.5 Q.7,-.27 0,-.24 Q-.7,-.27 -.76,-.5Z';
    h.blob(brim, {
      fill: 'd', shade: 'M-1,-.36 Q0,-.22 1,-.36 L1,0 L-1,0Z', shadeColor: 'dd',
      hi: 'M-.6,-.5 Q0,-.6 .6,-.5 Q0,-.55 -.6,-.47Z', hiOpacity: 0.3, w: 0,
    });
    const bg = h.clip(brim);
    dash(h.path('M-.66,-.44 Q0,-.4 .66,-.44', { stroke: 'c', w: 0.4, opacity: 0.8 }, bg), 0.05, 0.05);
    h.path(brim, {});
  } }] },
  chefhat: { label: 'Chef\'s hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Puff (three bumps) → pleats → band (pleats and colored line)
    const top = 'M-.62,-.98 C-.7,-1.2 -1.02,-1.28 -1.0,-1.64 C-.98,-2.0 -.62,-2.1 -.44,-1.96 C-.38,-2.32 .38,-2.32 .44,-1.96 C.62,-2.1 .98,-2.0 1.0,-1.64 C1.02,-1.28 .7,-1.2 .62,-.98Z';
    h.blob(top, {
      fill: '#fff', rim: [0.1, 0.1], shadeColor: WHITE_D,
      shade: 'M.44,-1.96 C.62,-1.86 .66,-1.5 .5,-1.0 L1.2,-1.0 L1.2,-2.4Z', w: 0,
    });
    const tg = h.clip(top);
    h.path('M-.34,-1.02 Q-.44,-1.4 -.3,-1.8 M.34,-1.02 Q.44,-1.4 .3,-1.8 M0,-1.02 V-1.95 M-.16,-1.02 Q-.2,-1.3 -.14,-1.6 M.16,-1.02 Q.2,-1.3 .14,-1.6', { stroke: WHITE_DD, w: 0.6 }, tg);
    h.path('M-.44,-1.96 Q-.36,-1.8 -.52,-1.62 M.44,-1.96 Q.36,-1.8 .52,-1.62', { stroke: WHITE_DD, w: 0.7 }, tg);
    h.path('M-.78,-1.6 C-.8,-1.86 -.64,-1.96 -.5,-1.92 M-.22,-2.1 C-.12,-2.18 .04,-2.2 .14,-2.18', { stroke: '#fff', w: 1.6 }, tg);
    h.path(top, {});
    const band = 'M-.72,-.7 Q0,-.88 .72,-.7 L.68,-1.02 Q0,-1.15 -.68,-1.02Z';
    h.blob(band, { fill: '#fff', rim: [0.04, 0.06], shadeColor: WHITE_D, w: 0 });
    const bg = h.clip(band);
    for (let x = -0.6; x <= 0.61; x += 0.15) h.path(`M${f2(x)},-1.1 L${f2(x * 1.03)},-.7`, { stroke: WHITE_DD, w: 0.4, opacity: 0.8 }, bg);
    h.path('M-.72,-.87 Q0,-1.03 .72,-.87', { stroke: 'c', w: 1.6 }, bg);
    h.path(band, {});
  } }] },
  silkhat: { label: 'Top hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Upturned brim → slightly tapered cylinder → ribbon band → top surface
    const brim = 'M-1.18,-.92 Q-1.14,-.7 -.74,-.64 Q0,-.56 .74,-.64 Q1.14,-.7 1.18,-.92 Q.98,-.84 .6,-.86 Q0,-.88 -.6,-.86 Q-.98,-.84 -1.18,-.92Z';
    h.blob(brim, { rim: [0, 0.07], hi: 'M-1.08,-.86 Q-.9,-.76 -.6,-.74 Q-.9,-.8 -1.08,-.86Z', hiOpacity: 0.5 });
    const crown = 'M-.6,-.8 Q-.56,-1.4 -.68,-1.94 Q0,-2.04 .68,-1.94 Q.56,-1.4 .6,-.8 Q0,-.74 -.6,-.8Z';
    h.blob(crown, {
      shade: 'M.28,-2.2 Q.24,-1.4 .34,-.7 L1,-.7 L1,-2.2Z', w: 0,
    });
    const cg = h.clip(crown);
    h.path('M-.46,-1.86 Q-.42,-1.5 -.44,-1.16', { stroke: '#fff', w: 2.0, opacity: 0.4 }, cg);
    h.path('M-.32,-1.86 Q-.29,-1.5 -.3,-1.16', { stroke: '#fff', w: 0.7, opacity: 0.3 }, cg);
    h.path('M.44,-1.88 Q.4,-1.5 .42,-1.16', { stroke: '#fff', w: 0.6, opacity: 0.2 }, cg);
    h.path('M-1,-1.14 Q0,-1.2 1,-1.14 L1,-.6 L-1,-.6Z', { fill: 'dd', stroke: 'n' }, cg);
    h.path('M-1,-1.1 Q0,-1.16 1,-1.1', { stroke: '#fff', w: 0.8, opacity: 0.3 }, cg);
    h.path(crown, {});
    h.path('M-.6,-.86 Q0,-.8 .6,-.86', { stroke: 'k', w: 0.6 });
    // Ribbon knot (side)
    h.blob('M.36,-1.12 L.5,-1.14 L.52,-.86 L.38,-.84Z', { fill: 'dd', hi: 'M.4,-1.1 L.46,-1.11 L.47,-.9 L.41,-.89Z', hiOpacity: 0.25, w: 0.7 });
    h.blob(E(0, -1.94, .68, .11), { fill: 'd', hi: E(-.2, -1.96, .32, .04), hiOpacity: 0.25 });
  } }] },
  crown: { label: 'Crown', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Velvet cap (changeable color) → gold crown → jewels
    const velvet = 'M-.74,-.9 C-.82,-1.62 .82,-1.62 .74,-.9Z';
    h.blob(velvet, { shade: 'M.2,-1.7 C.6,-1.4 .66,-1.1 .6,-.9 L1,-.9 L1,-1.7Z', hi: 'M-.5,-1.1 C-.5,-1.3 -.36,-1.4 -.2,-1.44 C-.32,-1.32 -.4,-1.22 -.4,-1.1Z', hiOpacity: 0.4 });
    h.path('M-.24,-1.4 Q-.1,-1.2 -.24,-1.0 M.28,-1.4 Q.16,-1.2 .3,-1.0', { stroke: 'd', w: 0.5 });
    const body = 'M-.76,-.82 L-.9,-1.54 L-.46,-1.18 L0,-1.72 L.46,-1.18 L.9,-1.54 L.76,-.82 Q0,-.94 -.76,-.82Z';
    h.blob(body, {
      fill: GOLD, shadeColor: GOLD_D, shade: 'M.12,-1.9 L.46,-1.18 L.62,-.6 L1.3,-.6 L1.3,-1.9Z',
      hi: 'M-.72,-1.02 L-.8,-1.38 L-.66,-1.26 L-.62,-1.0Z', hiOpacity: 0.7,
    });
    h.path('M-.34,-1.24 L0,-1.6 M.34,-1.24 L0,-1.6 M-.78,-1.3 L-.6,-1.12', { stroke: GOLD_D, w: 0.55 });
    h.path('M0,-1.6 V-1.38', { stroke: '#fff', w: 0.8, opacity: 0.6 });
    const ring = 'M-.8,-1.02 Q0,-1.14 .8,-1.02 L.76,-.8 Q0,-.92 -.76,-.8Z';
    h.blob(ring, { fill: GOLD, rim: [0, 0.06], shadeColor: GOLD_D, hi: 'M-.76,-1.0 Q0,-1.11 .76,-1.0 L.76,-.97 Q0,-1.08 -.76,-.97Z', hiOpacity: 0.7 });
    [-0.9, 0, 0.9].forEach((x, i) => h.blob(E(x, i === 1 ? -1.74 : -1.56, .1), { fill: GOLD, rim: [0.03, 0.03], shadeColor: GOLD_D, hi: E(x - .03, (i === 1 ? -1.74 : -1.56) - .03, .03), hiOpacity: 0.8, w: 0.8 }));
    // Large center jewel (facets)
    h.blob(E(0, -1.22, .13, .16), { rim: [0.03, 0.05], hi: E(-.04, -1.28, .04, .05), hiOpacity: 0.85 });
    h.path('M-.13,-1.22 H.13 M0,-1.38 V-1.06', { stroke: 'd', w: 0.35, opacity: 0.6 });
    [-0.46, 0.46].forEach(x => h.blob('M' + f2(x) + ',-1.0 l.07,.08 l-.07,.08 l-.07,-.08Z', { fill: '#6ec6ff', rim: [0.01, 0.03], shadeColor: '#3f8fd1', w: 0.6 }));
    [-0.22, 0.22].forEach(x => h.blob(E(x, -.95, .065), { rim: [0.02, 0.03], hi: E(x - .02, -.97, .02), hiOpacity: 0.9, w: 0.6 }));
    [-0.64, 0.64].forEach(x => h.circ(x, -.91, 0.03, { fill: GOLD_DD, stroke: 'n' }));
  } }] },
  partyhat: { label: 'Party hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    const g = h.group('rotate(12)');
    const cone = 'M-.56,-.86 L-.05,-2.08 Q0,-2.14 .05,-2.08 L.56,-.86 Q0,-.74 -.56,-.86Z';
    h.path(cone, { fill: 'c', stroke: 'n' }, g);
    const cg = h.clip(cone, g);
    // Diagonal stripes (spiral) and confetti dots
    [-1.0, -1.42, -1.84].forEach(y => h.path(`M-1,${f2(y + 0.16)} Q0,${f2(y + 0.06)} 1,${f2(y - 0.12)} L1,${f2(y - 0.26)} Q0,${f2(y - 0.08)} -1,${f2(y + 0.02)}Z`, { fill: '#fff', stroke: 'n', opacity: 0.92 }, cg));
    [[-0.22, -1.18], [0.18, -1.24], [-0.02, -1.62], [0.2, -1.06], [-.12, -1.92], [.1, -1.5]].forEach(([x, y], i) => h.circ(x, y, 0.045, { fill: i % 2 ? GOLD : '#6ec6ff', stroke: 'n' }, cg));
    h.path('M.08,-2.2 L.62,-.7 L1,-.7 L1,-2.2Z', { fill: '#000', opacity: 0.16, stroke: 'n' }, cg);
    h.path('M-.36,-1.08 L-.1,-1.76', { stroke: '#fff', w: 1.2, opacity: 0.5 }, cg);
    h.path(cone, {}, g);
    // Paper fringe at the hem
    let fr = 'M-.62,-.9';
    for (let i = 0; i <= 12; i++) { const x = -0.62 + i * 0.103, t = x / 0.62; fr += ` L${f2(x)},${f2(-.86 + 0.1 * t * t + (i % 2 ? 0.14 : 0.02))}`; }
    fr += ' L.62,-.9 Q0,-.8 -.62,-.9Z';
    h.blob(fr, { fill: GOLD, rim: [0, 0.04], shadeColor: GOLD_D, w: 0.8 }, g);
    h.blob(fluffy(0, -2.14, 0.19, 9), { fill: GOLD, rim: [0.03, 0.05], shadeColor: GOLD_D, hi: E(-.06, -2.2, .06, .04), hiOpacity: 0.7, w: 0.9 }, g);
    h.path('M-.06,-2.1 L-.02,-2.18 M.06,-2.08 L.08,-2.16', { stroke: GOLD_D, w: 0.45 }, g);
  } }] },
  headband: { label: 'Headband (hachimaki)', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Fluttering tied ends (two) → band → knot
    h.blob('M.96,-.46 Q1.2,-.62 1.42,-.88 Q1.46,-.8 1.56,-.76 Q1.48,-.66 1.54,-.56 Q1.28,-.5 1.02,-.36Z', { rim: [0, 0.06], w: 0 });
    h.blob('M.98,-.38 Q1.26,-.36 1.5,-.2 Q1.46,-.12 1.5,-.02 Q1.42,-.02 1.36,.06 Q1.18,-.16 .96,-.3Z', { rim: [0, 0.06], w: 0 });
    h.path('M1.14,-.54 Q1.3,-.66 1.42,-.72 M1.16,-.32 Q1.3,-.24 1.4,-.12', { stroke: 'd', w: 0.5 });
    h.path('M.96,-.46 Q1.2,-.62 1.42,-.88 Q1.46,-.8 1.56,-.76 Q1.48,-.66 1.54,-.56 Q1.28,-.5 1.02,-.36Z', {});
    h.path('M.98,-.38 Q1.26,-.36 1.5,-.2 Q1.46,-.12 1.5,-.02 Q1.42,-.02 1.36,.06 Q1.18,-.16 .96,-.3Z', {});
    const band = 'M-.99,-.52 Q0,-.7 .99,-.52 L.97,-.3 Q0,-.48 -.97,-.3Z';
    h.blob(band, { rim: [0, 0.07], hi: 'M-.95,-.5 Q0,-.68 .95,-.5 L.95,-.47 Q0,-.64 -.95,-.47Z', hiOpacity: 0.45, w: 0 });
    const bg = h.clip(band);
    h.path('M-.6,-.47 Q0,-.6 .6,-.47 M.5,-.52 Q.7,-.5 .9,-.44 M.5,-.4 Q.7,-.38 .9,-.36', { stroke: 'd', w: 0.55 }, bg);
    h.path(band, {});
    h.blob('M.88,-.52 Q1.0,-.58 1.1,-.5 Q1.14,-.4 1.08,-.32 Q.98,-.26 .88,-.32 Q.84,-.42 .88,-.52Z', { rim: [0.02, 0.05], hi: E(.96, -.48, .04, .03), hiOpacity: 0.5 });
    h.path('M.92,-.46 Q1.0,-.42 1.06,-.36', { stroke: 'd', w: 0.5 });
  } }] },
  helmet: { label: 'Helmet', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Crown (center reinforcing rib) → emblem → surrounding brim
    const dome = 'M-1.0,-.42 C-1.0,-1.46 1.0,-1.46 1.0,-.42Z';
    h.blob(dome, {
      shade: 'M.4,-1.5 C.82,-1.2 .86,-.8 .78,-.4 L1.3,-.4 L1.3,-1.5Z',
      hi: 'M-.8,-.62 C-.82,-.98 -.58,-1.15 -.32,-1.19 C-.54,-1.05 -.66,-.86 -.66,-.62Z', hiOpacity: 0.65, w: 0,
    });
    const g = h.clip(dome);
    h.path('M-.13,-1.3 L-.13,-.4 L.13,-.4 L.13,-1.3Z', { fill: 'm', stroke: 'n', opacity: 0.55 }, g);
    h.path('M-.13,-1.18 V-.5 M.13,-1.18 V-.5', { stroke: 'd', w: 0.65 }, g);
    h.path('M-.66,-1.1 Q-.5,-.84 -.48,-.5 M.66,-1.1 Q.5,-.84 .48,-.5', { stroke: 'd', w: 0.5, opacity: 0.7 }, g);
    h.path('M-.62,-1.0 C-.56,-1.08 -.48,-1.12 -.4,-1.14', { stroke: '#fff', w: 1.0, opacity: 0.7 }, g);
    h.path(dome, {});
    h.blob(RR(-.26, -1.0, .52, .36, .08), { fill: '#fff', rim: [0.02, 0.03], shadeColor: WHITE_D, w: 0.75 });
    h.path('M-.13,-.82 H.13 M0,-.95 V-.69', { stroke: GREEN, w: 1.7 });
    h.path('M-.1,-.84 H.13 M0,-.95 V-.72', { stroke: GREEN_D, w: 0.4, opacity: 0.6 });
    const brim = 'M-1.16,-.5 Q0,-.64 1.16,-.5 Q1.23,-.36 1.08,-.31 Q0,-.44 -1.08,-.31 Q-1.23,-.36 -1.16,-.5Z';
    h.blob(brim, {
      rim: [0, 0.06], hi: 'M-1.0,-.5 Q0,-.62 1.0,-.5 Q0,-.58 -1.0,-.46Z', hiOpacity: 0.5,
    });
  } }] },
  strawhat: { label: 'Straw hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Brim (spiral weave) → crown (horizontal weave) → ribbon (changeable color)
    const brim = 'M-1.58,-.52 C-1.58,-.78 -.9,-.86 0,-.86 C.9,-.86 1.58,-.78 1.58,-.52 C1.58,-.3 .9,-.26 0,-.26 C-.9,-.26 -1.58,-.3 -1.58,-.52Z';
    h.blob(brim, { fill: STRAW, rim: [0, 0.07], shadeColor: STRAW_D, w: 0 });
    const bg = h.clip(brim);
    [1.4, 1.22, 1.04].forEach(rx => h.ellipse(0, -.55, rx, rx * 0.21, { stroke: STRAW_D, w: 0.45 }, bg));
    for (let a = -180; a <= 0; a += 12) { const r = (a * Math.PI) / 180; h.path(`M${f2(Math.cos(r) * 0.9)},${f2(-.55 - Math.sin(r) * 0.19)} L${f2(Math.cos(r) * 1.54)},${f2(-.55 - Math.sin(r) * 0.3)}`, { stroke: STRAW_D, w: 0.35, opacity: 0.6 }, bg); }
    h.path('M-1.4,-.5 Q-1.2,-.36 -.7,-.32', { stroke: '#fff', w: 1.0, opacity: 0.4 }, bg);
    h.path(E(0, -.54, 1.5, .26), { stroke: STRAW_DD, w: 0.45, opacity: 0.7 }, bg);
    h.path(brim, {});
    const crown = 'M-.78,-.62 C-.86,-1.6 .86,-1.6 .78,-.62 Q0,-.72 -.78,-.62Z';
    h.blob(crown, { fill: STRAW, shade: 'M.36,-1.62 C.7,-1.16 .74,-.86 .68,-.6 L1.2,-.6 L1.2,-1.44Z', shadeColor: STRAW_D,
      hi: 'M-.6,-.86 C-.62,-1.08 -.46,-1.22 -.26,-1.26 C-.42,-1.12 -.5,-1.0 -.5,-.86Z', hiOpacity: 0.5, w: 0 });
    const cg = h.clip(crown);
    [-1.3, -1.18, -1.06, -.94].forEach(y => h.path(`M-.9,${y} Q0,${f2(y - 0.1)} .9,${y}`, { stroke: STRAW_DD, w: 0.35, opacity: 0.55 }, cg));
    for (let y = -1.36; y < -.84; y += 0.12) for (let x = -0.8 + ((Math.round(y * 100) % 2) ? 0.06 : 0); x < 0.85; x += 0.12)
      h.path(`M${f2(x)},${f2(y - (0.1 - x * x * 0.1))} v.05`, { stroke: STRAW_D, w: 0.3, opacity: 0.6 }, cg);
    h.path(crown, {});
    const band = 'M-.8,-.66 Q0,-.78 .8,-.66 L.79,-.86 Q0,-.96 -.79,-.86Z';
    h.blob(band, { rim: [0, 0.05], hi: 'M-.76,-.84 Q0,-.94 .76,-.84 L.76,-.81 Q0,-.91 -.76,-.81Z', hiOpacity: 0.45 });
    // Ribbon bow (two loops + two tails)
    const bow = h.group('translate(.6,-.76) rotate(-8)');
    h.blob('M-.02,.02 Q-.1,.2 -.16,.34 L-.06,.3 L0,.38 Q.04,.2 .04,.02Z', { fill: 'd', w: 0.7 }, bow);
    h.blob('M.02,.02 Q.14,.18 .24,.3 L.14,.32 L.14,.4 Q.04,.22 -.02,.04Z', { fill: 'd', w: 0.7 }, bow);
    [-1, 1].forEach(sx => {
      h.blob(mx(sx, 'M0,0 C-.1,-.2 -.36,-.22 -.36,-.02 C-.36,.16 -.1,.14 0,0Z'), { rim: [0.02, 0.03], w: 0.8 }, bow);
      h.path(mx(sx, 'M-.06,-.02 Q-.18,-.08 -.26,-.04'), { stroke: 'd', w: 0.45 }, bow);
    });
    h.blob(E(0, 0, .07, .08), { fill: 'd', hi: E(-.02, -.03, .025), hiOpacity: 0.5, w: 0.8 }, bow);
  } }] },
  witchhat: { label: 'Witch hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Bent point → patch → wavy brim → buckle
    const cone = 'M-.74,-.66 Q-.46,-1.42 -.12,-1.96 Q.24,-2.46 .94,-2.3 Q.5,-2.16 .38,-1.72 Q.52,-1.12 .74,-.66 Q0,-.78 -.74,-.66Z';
    h.blob(cone, { shade: 'M.2,-1.9 Q.36,-1.2 .5,-.6 L1.2,-.6 L1.2,-2.5Z',
      hi: 'M-.56,-.86 Q-.36,-1.4 -.12,-1.8 Q-.3,-1.36 -.44,-.86Z', hiOpacity: 0.4, w: 0 });
    const cg = h.clip(cone);
    h.path('M-.12,-1.96 Q.1,-1.84 .38,-1.72', { stroke: 'd', w: 0.7 }, cg);
    h.path('M-.36,-1.5 Q-.12,-1.42 .1,-1.5 M-.04,-2.1 Q.12,-2.06 .22,-2.12', { stroke: 'd', w: 0.5, opacity: 0.7 }, cg);
    h.path(cone, {});
    // Patch (stitches)
    const patch = 'M.08,-1.34 L.34,-1.38 L.38,-1.12 L.12,-1.08Z';
    h.blob(patch, { fill: 'l', rim: [0.01, 0.03], shadeColor: 'm', w: 0.7 });
    dash(h.path('M.13,-1.3 L.31,-1.33 L.34,-1.15 L.16,-1.12Z', { stroke: 'd', w: 0.35 }), 0.035, 0.035);
    const brim = 'M-1.52,-.48 Q-1.3,-.62 -1.12,-.66 Q-.6,-.8 0,-.78 Q.6,-.8 1.12,-.7 Q1.32,-.64 1.54,-.56 Q1.3,-.44 1.1,-.4 Q.6,-.32 0,-.36 Q-.7,-.32 -1.2,-.4 Q-1.36,-.42 -1.52,-.48Z';
    h.blob(brim, { fill: 'd', shade: 'M-1.6,-.46 Q0,-.3 1.6,-.46 L1.6,-.2 L-1.6,-.2Z', shadeColor: 'dd', hi: 'M-1.2,-.62 Q0,-.74 1.2,-.62 Q0,-.7 -1.2,-.58Z', hiOpacity: 0.3 });
    h.blob('M-.72,-.7 Q0,-.82 .72,-.7 L.66,-.92 Q0,-1.02 -.66,-.92Z', { fill: 'dd', hi: 'M-.66,-.9 Q0,-1.0 .66,-.9 L.66,-.88 Q0,-.98 -.66,-.88Z', hiOpacity: 0.3, w: 0.9 });
    h.blob(RR(-.17, -.98, .34, .3, .05), { fill: GOLD, rim: [0.02, 0.03], shadeColor: GOLD_D, hi: 'M-.14,-.95 H.1 V-.93 H-.14Z', hiOpacity: 0.8, w: 0.8 });
    h.path(RR(-.08, -.91, .16, .16, .02), { fill: 'dd', w: 0.6 });
    h.path('M0,-.83 H.12', { stroke: GOLD_D, w: 0.8 });
    h.path(sparkle(1.06, -1.86, .14), { fill: GOLD, w: 0.6 });
    h.path(sparkle(-.82, -1.4, .07), { fill: GOLD, w: 0.5 });
    h.path(star(-.3, -1.32, .1), { fill: GOLD, stroke: 'n' });
  } }] },
  santahat: { label: 'Santa hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Slouched drooping bag → fluffy fur trim → pom-pom
    const cap = 'M-.9,-.66 C-.96,-1.4 .14,-1.74 .78,-1.36 C1.14,-1.14 1.3,-.84 1.38,-.5 L1.12,-.52 C1.02,-.8 .94,-.86 .88,-.66Z';
    h.blob(cap, { shade: 'M.3,-1.8 C.86,-1.4 .96,-1.0 .9,-.6 L1.6,-.6 L1.6,-1.8Z',
      hi: 'M-.7,-.84 C-.7,-1.18 -.4,-1.4 -.1,-1.46 C-.36,-1.3 -.54,-1.1 -.56,-.84Z', hiOpacity: 0.45, w: 0 });
    const g = h.clip(cap);
    h.path('M.72,-1.32 Q.98,-1.08 1.08,-.72 M.3,-1.5 Q.5,-1.2 .5,-.9', { stroke: 'd', w: 0.6 }, g);
    h.path(cap, {});
    // Fur trim: make the upper and lower outlines wavy
    let fur = 'M-1.02,-.92';
    for (let i = 1; i <= 8; i++) fur += ` Q${f2(-1.02 + (i - .5) * .255)},${f2(-1.06 + (i % 2) * .02)} ${f2(-1.02 + i * .255)},-.92`;
    fur += ' Q1.12,-.72 1.02,-.52';
    for (let i = 7; i >= 0; i--) fur += ` Q${f2(-1.02 + (i + .5) * .255)},${f2(-.4 - (i % 2) * .02)} ${f2(-1.02 + i * .255)},-.52`;
    fur += ' Q-1.12,-.72 -1.02,-.92Z';
    h.blob(fur, { fill: '#fff', rim: [0, 0.08], shadeColor: WHITE_D, w: 0 });
    const fg = h.clip(fur);
    [[-.78, -.78], [-.5, -.68], [-.2, -.8], [.12, -.68], [.42, -.8], [.72, -.68], [-.62, -.58], [.0, -.58], [.58, -.58]].forEach(([x, y]) =>
      h.path(E(x, y, .07, .05), { fill: WHITE_D, stroke: 'n', opacity: 0.8 }, fg));
    h.path('M-.9,-.86 Q0,-.92 .9,-.86', { stroke: '#fff', w: 1.4 }, fg);
    h.path(fur, {});
    const pom = fluffy(1.26, -.42, .21, 10);
    h.blob(pom, { fill: '#fff', rim: [0.03, 0.06], shadeColor: WHITE_D, hi: E(1.2, -.5, .07, .05), hiOpacity: 0.9, w: 0.9 });
  } }] },
  gradcap: { label: 'Graduation cap', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Part worn on the head → board (with thickness) → button → tassel
    h.blob('M-.74,-.58 L-.74,-1.0 Q0,-.84 .74,-1.0 L.74,-.58 Q0,-.7 -.74,-.58Z', {
      fill: 'd', shade: 'M.3,-1.1 L.3,-.5 L1,-.5 L1,-1.1Z', shadeColor: 'dd',
      hi: 'M-.66,-.62 L-.66,-.9 L-.56,-.88 L-.56,-.63Z', hiOpacity: 0.2,
    });
    h.blob('M-1.34,-1.1 L0,-.76 L1.34,-1.1 L1.34,-1.02 L0,-.66 L-1.34,-1.02Z', { fill: 'dd', w: 0.9 });
    const board = 'M-1.34,-1.1 L0,-1.44 L1.34,-1.1 L0,-.76Z';
    h.blob(board, { rim: [0, 0.06], hi: 'M-1.1,-1.1 L0,-1.38 L.3,-1.3 L-.9,-1.02Z', hiOpacity: 0.3 });
    const cord = 'M0,-1.1 Q.6,-1.16 1.02,-1.02 L1.04,-.62';
    h.path(cord, { stroke: 'k', w: 2.4 });
    h.path(cord, { stroke: GOLD, w: 1.2 });
    // Tassel: knot → bundle of threads
    const tassel = 'M.96,-.6 L1.12,-.6 L1.2,-.26 Q1.04,-.2 .88,-.26Z';
    h.blob(tassel, { fill: GOLD, rim: [0.03, 0.04], shadeColor: GOLD_D, w: 0 });
    const tg = h.clip(tassel);
    [.96, 1.02, 1.08, 1.14].forEach(x => h.path(`M${x},-.56 L${f2(x + (x - 1.04) * 0.6)},-.22`, { stroke: GOLD_D, w: 0.4 }, tg));
    h.path(tassel, { w: 0.8 });
    h.blob(RR(.94, -.68, .2, .1, .04), { fill: GOLD, rim: [0, 0.03], shadeColor: GOLD_DD, w: 0.8 });
    h.blob(E(0, -1.1, .09, .06), { fill: GOLD, hi: E(-.02, -1.12, .03, .02), hiOpacity: 0.8, w: 0.8 });
  } }] },

  /* ---------- Added below ---------- */
  fedora: { label: 'Fedora', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Brim (front droops, sides curl slightly) → crown (center crease and front pinches) → band → small feather
    const brim = 'M-1.32,-.84 Q-1.34,-.68 -.92,-.6 Q0,-.46 .92,-.6 Q1.34,-.68 1.32,-.84 Q1.04,-.9 .66,-.88 L-.66,-.88 Q-1.04,-.9 -1.32,-.84Z';
    h.blob(brim, { fill: 'd', rim: [0, 0.07], shadeColor: 'dd', hi: 'M-1.22,-.8 Q-1.1,-.68 -.8,-.64 Q-1.1,-.72 -1.22,-.8Z', hiOpacity: 0.4 });
    const crown = 'M-.66,-.82 C-.72,-1.24 -.66,-1.5 -.4,-1.56 Q-.18,-1.48 0,-1.52 Q.18,-1.48 .4,-1.56 C.66,-1.5 .72,-1.24 .66,-.82 Q0,-.76 -.66,-.82Z';
    h.blob(crown, { shade: 'M.3,-1.7 C.5,-1.3 .5,-1.0 .44,-.7 L1,-.7 L1,-1.7Z', w: 0 });
    const cg = h.clip(crown);
    // Center crease and left/right pinches at the front
    h.path('M0,-1.52 Q-.05,-1.3 0,-1.1', { stroke: 'dd', w: 0.65 }, cg);
    [-1, 1].forEach(sx => h.path(mx(sx, 'M-.36,-1.54 Q-.24,-1.36 -.3,-1.14 Q-.42,-1.3 -.36,-1.54Z'), { fill: 'd', stroke: 'n', opacity: 0.6 }, cg));
    h.path('M-.56,-1.06 C-.58,-1.28 -.52,-1.42 -.44,-1.46', { stroke: '#fff', w: 1.3, opacity: 0.4 }, cg);
    h.path('M-1,-1.0 Q0,-1.06 1,-1.0 L1,-.6 L-1,-.6Z', { fill: DARK, stroke: 'n' }, cg);
    h.path('M-1,-.97 Q0,-1.03 1,-.97', { stroke: '#fff', w: 0.6, opacity: 0.3 }, cg);
    h.path(crown, {});
    // Feather
    const fg = h.group('translate(.5,-.94) rotate(-40)');
    const feather = 'M0,0 Q-.06,-.2 0,-.42 Q.07,-.2 0,0Z';
    h.blob(feather, { fill: 'l', shade: 'M0,0 L0,-.5 L.2,-.5 L.2,0Z', shadeColor: 'm', w: 0.65 }, fg);
    h.path('M0,.02 V-.38', { stroke: 'd', w: 0.4 }, fg);
  } }] },
  cowboy: { label: 'Cowboy hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Brim with strongly curled sides → dented crown → leather cord and ornament
    const brim = 'M-1.64,-1.12 Q-1.58,-.74 -1.04,-.62 Q0,-.44 1.04,-.62 Q1.58,-.74 1.64,-1.12 Q1.42,-.9 .98,-.86 Q.4,-.84 0,-.84 Q-.4,-.84 -.98,-.86 Q-1.42,-.9 -1.64,-1.12Z';
    h.blob(brim, { rim: [0, 0.09], hi: 'M-1.56,-1.0 Q-1.44,-.78 -1.0,-.7 Q-1.4,-.82 -1.56,-1.0Z', hiOpacity: 0.45, w: 0 });
    const bg = h.clip(brim);
    h.path('M-1.5,-.94 Q-1.3,-.72 -.9,-.66 Q0,-.52 .9,-.66 Q1.3,-.72 1.5,-.94', { stroke: 'd', w: 0.5 }, bg);
    dash(h.path('M-1.56,-1.02 Q-1.46,-.74 -1.02,-.64 Q0,-.48 1.02,-.64 Q1.46,-.74 1.56,-1.02', { stroke: 'l', w: 0.35, opacity: 0.8 }, bg), 0.05, 0.05);
    h.path(brim, {});
    const crown = 'M-.68,-.82 C-.76,-1.3 -.64,-1.62 -.38,-1.64 Q-.18,-1.5 0,-1.5 Q.18,-1.5 .38,-1.64 C.64,-1.62 .76,-1.3 .68,-.82 Q0,-.76 -.68,-.82Z';
    h.blob(crown, { shade: 'M.3,-1.8 C.54,-1.4 .52,-1.0 .46,-.7 L1,-.7 L1,-1.8Z', w: 0 });
    const cg = h.clip(crown);
    h.path('M0,-1.5 Q-.04,-1.36 0,-1.2 M-.38,-1.62 Q-.32,-1.4 -.4,-1.16 M.38,-1.62 Q.32,-1.4 .4,-1.16', { stroke: 'd', w: 0.6 }, cg);
    h.path('M-.58,-1.1 C-.62,-1.34 -.54,-1.52 -.42,-1.56', { stroke: '#fff', w: 1.3, opacity: 0.4 }, cg);
    h.path('M-1,-1.0 Q0,-1.06 1,-1.0 L1,-.6 L-1,-.6Z', { fill: '#7a4a2a', stroke: 'n' }, cg);
    for (let x = -0.6; x <= 0.61; x += 0.15) h.path(`M${f2(x)},-.99 l.06,.08 l-.06,.08`, { stroke: '#4e2e18', w: 0.4 }, cg);
    h.path(crown, {});
    h.blob(E(-.36, -.91, .09, .08), { fill: SILVER, rim: [0.02, 0.03], shadeColor: SILVER_D, hi: E(-.38, -.93, .03, .02), hiOpacity: 0.9, w: 0.7 });
    h.path(star(-.36, -.91, .05), { fill: SILVER_D, stroke: 'n' });
  } }] },
  captain: { label: 'Captain\'s hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // White puffy top → colored band → gold cord → anchor emblem → black visor
    const top = 'M-1.04,-1.02 Q-1.1,-1.34 0,-1.38 Q1.1,-1.34 1.04,-1.02 Q.9,-.9 .8,-.86 L-.8,-.86 Q-.9,-.9 -1.04,-1.02Z';
    h.blob(top, { fill: '#fff', rim: [0.02, 0.07], shadeColor: WHITE_D, shade: 'M.5,-1.5 Q.9,-1.2 .7,-.8 L1.2,-.8 L1.2,-1.5Z', w: 0 });
    const tg = h.clip(top);
    h.path('M-.96,-1.06 Q0,-1.2 .96,-1.06', { stroke: WHITE_DD, w: 0.5 }, tg);
    h.path('M-.7,-1.24 Q-.2,-1.32 .2,-1.32', { stroke: '#fff', w: 1.2 }, tg);
    h.path(top, {});
    const band = 'M-.82,-.9 Q0,-.98 .82,-.9 L.82,-.6 Q0,-.68 -.82,-.6Z';
    h.blob(band, { rim: [0, 0.05], hi: 'M-.8,-.88 Q0,-.96 .8,-.88 L.8,-.86 Q0,-.94 -.8,-.86Z', hiOpacity: 0.35 });
    // Gold cord (double strand) and button
    h.path('M-.74,-.68 Q0,-.78 .74,-.68', { stroke: 'k', w: 1.9 });
    h.path('M-.74,-.68 Q0,-.78 .74,-.68', { stroke: GOLD, w: 0.9 });
    dash(h.path('M-.74,-.68 Q0,-.78 .74,-.68', { stroke: GOLD_D, w: 0.5 }), 0.03, 0.05);
    [-1, 1].forEach(sx => h.blob(E(sx * .74, -.68, .06), { fill: GOLD, hi: E(sx * .74 - .02, -.7, .02), hiOpacity: 0.9, w: 0.7 }));
    // Anchor emblem (gold outline)
    h.blob(E(0, -.98, .2, .17), { fill: GOLD, rim: [0.02, 0.03], shadeColor: GOLD_D, w: 0.75 });
    h.blob(E(0, -.98, .14, .115), { fill: DARK, w: 0 });
    h.path('M0,-1.06 V-.89 M-.05,-1.02 H.05 M-.07,-.93 Q0,-.86 .07,-.93', { stroke: GOLD, w: 0.55 });
    h.circ(0, -1.07, 0.02, { stroke: GOLD, w: 0.4 });
    // Visor (glossy black)
    const visor = 'M-.84,-.62 Q0,-.72 .84,-.62 Q.76,-.34 0,-.3 Q-.76,-.34 -.84,-.62Z';
    h.blob(visor, { fill: DARK, shade: 'M-1,-.44 Q0,-.3 1,-.44 L1,0 L-1,0Z', shadeColor: DARK_D, hi: 'M-.56,-.58 Q0,-.64 .4,-.6 Q0,-.56 -.56,-.52Z', hiOpacity: 0.45 });
  } }] },
  bandana: { label: 'Bandana', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Knotted ends (two) → cloth covering the head → paisley-like pattern and white edge → side knot
    h.blob('M.92,-.54 Q1.18,-.56 1.42,-.3 Q1.28,-.26 1.22,-.14 Q1.06,-.36 .9,-.42Z', { fill: 'd', rim: [0, 0.05], shadeColor: 'dd' });
    h.blob('M.9,-.46 Q1.12,-.3 1.14,.02 Q1.0,0 .9,.08 Q.92,-.18 .84,-.36Z', { fill: 'd', rim: [0, 0.05], shadeColor: 'dd' });
    h.path('M1.04,-.44 Q1.18,-.4 1.28,-.3 M.96,-.3 Q1.02,-.16 1.02,-.04', { stroke: 'dd', w: 0.45 });
    const cloth = 'M-1.0,-.42 C-1.06,-1.44 1.06,-1.44 1.0,-.42 Q.5,-.58 0,-.52 Q-.5,-.58 -1.0,-.42Z';
    h.blob(cloth, { shade: 'M.36,-1.44 C.74,-1.12 .8,-.74 .74,-.4 L1.3,-.4 L1.3,-1.44Z', hi: 'M-.76,-.66 C-.78,-.98 -.56,-1.14 -.3,-1.18 C-.52,-1.04 -.64,-.88 -.64,-.66Z', hiOpacity: 0.35, w: 0 });
    const g = h.clip(cloth);
    const teardrop = (x: number, y: number, r: number) => `M${f2(x)},${f2(y + r)} C${f2(x - r * 1.3)},${f2(y + r * .2)} ${f2(x - r * .6)},${f2(y - r * 1.2)} ${f2(x + r * .3)},${f2(y - r * 1.4)} C${f2(x + r * .1)},${f2(y - r * .8)} ${f2(x + r * 1.1)},${f2(y - r * .4)} ${f2(x)},${f2(y + r)}Z`;
    [[-.56, -.86], [0, -1.0], [.56, -.86], [-.3, -1.22], [.3, -1.2], [-.84, -.66], [.84, -.66]].forEach(([x, y]) => {
      h.path(teardrop(x, y, .09), { fill: '#fff', stroke: 'n', opacity: 0.9 }, g);
      h.circ(x, y - .02, .025, { fill: 'c', stroke: 'n' }, g);
    });
    [[-.28, -.74], [.28, -.74], [-.62, -1.08], [.62, -1.08], [0, -1.3], [0, -.72]].forEach(([x, y]) => h.circ(x, y, .03, { fill: '#fff', stroke: 'n', opacity: 0.9 }, g));
    h.path('M-1.0,-.5 Q-.5,-.64 0,-.6 Q.5,-.64 1.0,-.5', { stroke: '#fff', w: 0.8, opacity: 0.9 }, g);
    dash(h.path('M-1.0,-.56 Q-.5,-.7 0,-.66 Q.5,-.7 1.0,-.56', { stroke: '#fff', w: 0.4, opacity: 0.9 }, g), 0.04, 0.05);
    h.path('M-.36,-1.3 Q-.2,-.9 -.4,-.62 M.42,-1.24 Q.5,-.9 .4,-.64', { stroke: 'd', w: 0.5, opacity: 0.6 }, g);
    h.path(cloth, {});
    const knot = 'M.8,-.62 Q.92,-.7 1.02,-.62 Q1.08,-.5 1.02,-.4 Q.9,-.34 .8,-.4 Q.74,-.5 .8,-.62Z';
    h.blob(knot, { fill: 'c', rim: [0.02, 0.05], hi: E(.88, -.58, .04, .03), hiOpacity: 0.5 });
    h.path('M.84,-.56 Q.92,-.5 .98,-.44', { stroke: 'd', w: 0.5 });
  } }] },
  gymcap: { label: 'Red-white cap', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Chin elastic (sides only) → soft four-panel crown → short brim with white underside
    [-1, 1].forEach(sx => {
      h.path(mx(sx, 'M-.9,-.5 Q-1.0,-.14 -.9,.16'), { stroke: 'k', w: 1.8 });
      h.path(mx(sx, 'M-.9,-.5 Q-1.0,-.14 -.9,.16'), { stroke: '#fff', w: 0.8 });
    });
    const crown = 'M-.98,-.46 C-1.0,-1.36 1.0,-1.36 .98,-.46 Q0,-.56 -.98,-.46Z';
    h.blob(crown, { shade: 'M.34,-1.36 C.72,-1.08 .78,-.72 .7,-.4 L1.3,-.4 L1.3,-1.4Z', hi: 'M-.76,-.6 C-.78,-.92 -.56,-1.08 -.3,-1.12 C-.52,-.98 -.62,-.82 -.62,-.6Z', hiOpacity: 0.45, w: 0 });
    const g = h.clip(crown);
    h.path('M0,-1.14 V-.52 M0,-1.14 C-.4,-1.06 -.62,-.84 -.66,-.5 M0,-1.14 C.4,-1.06 .62,-.84 .66,-.5', { stroke: 'd', w: 0.55 }, g);
    dash(h.path('M-.94,-.56 Q0,-.66 .94,-.56', { stroke: 'd', w: 0.4, opacity: 0.8 }, g), 0.06, 0.05);
    h.path(crown, {});
    h.blob(E(0, -1.14, .07, .055), { fill: 'd', w: 0.7 });
    // Name patch (white)
    h.blob(RR(-.5, -.82, .3, .18, .04), { fill: '#fff', rim: [0, 0.03], shadeColor: WHITE_D, w: 0.6 });
    h.path('M-.44,-.75 H-.27 M-.44,-.7 H-.33', { stroke: WHITE_DD, w: 0.45 });
    const brim = 'M-.86,-.52 Q0,-.64 .86,-.52 Q.8,-.32 0,-.26 Q-.8,-.32 -.86,-.52Z';
    h.blob(brim, { fill: 'c', rim: [0, 0.04], hi: 'M-.6,-.52 Q0,-.6 .6,-.52 Q0,-.56 -.6,-.49Z', hiOpacity: 0.35, w: 0 });
    const bg = h.clip(brim);
    h.path('M-1,-.36 Q0,-.24 1,-.36 L1,0 L-1,0Z', { fill: '#fff', stroke: 'n' }, bg);
    h.path('M-1,-.36 Q0,-.24 1,-.36', { stroke: WHITE_DD, w: 0.5 }, bg);
    dash(h.path('M-.74,-.46 Q0,-.5 .74,-.46', { stroke: 'd', w: 0.4 }, bg), 0.05, 0.05);
    h.path(brim, {});
  } }] },
  pumpkin: { label: 'Pumpkin hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Ridges (five) → glowing carved face → stem → leaf and vine
    const body = 'M-1.02,-.6 C-1.14,-1.0 -.86,-1.44 -.36,-1.42 Q0,-1.5 .36,-1.42 C.86,-1.44 1.14,-1.0 1.02,-.6 C.9,-.42 .5,-.42 0,-.44 C-.5,-.42 -.9,-.42 -1.02,-.6Z';
    h.blob(body, { rim: [0.04, 0.1], shade: 'M.5,-1.5 C.9,-1.2 .92,-.8 .74,-.4 L1.3,-.4 L1.3,-1.5Z', w: 0 });
    const g = h.clip(body);
    [[-.36, -.42], [0, -.4], [.36, -.42]].forEach(([x]) => {
      h.path(`M${f2(x * 1.1)},-1.44 Q${f2(x * 1.5 - .06 * Math.sign(x))},-.94 ${f2(x * 1.1)},-.44`, { stroke: 'd', w: 0.7 }, g);
    });
    h.path('M-.66,-1.36 Q-1.02,-.96 -.74,-.46 M.66,-1.36 Q1.02,-.96 .74,-.46', { stroke: 'd', w: 0.6 }, g);
    h.path('M-.82,-.74 C-.88,-1.0 -.74,-1.2 -.56,-1.28', { stroke: '#fff', w: 1.4, opacity: 0.45 }, g);
    h.path('M-.14,-1.3 Q-.18,-1.1 -.14,-.9', { stroke: '#fff', w: 0.9, opacity: 0.3 }, g);
    h.path(body, {});
    // Carved face (glowing inside)
    const glow = (d: string) => { h.path(d, { fill: GOLD, stroke: 'k', w: 0.7 }); };
    glow('M-.48,-.88 L-.3,-1.1 L-.14,-.88Z');
    glow('M.14,-.88 L.3,-1.1 L.48,-.88Z');
    glow('M-.44,-.72 Q0,-.58 .44,-.72 Q.36,-.52 .16,-.54 L.1,-.62 L.02,-.54 L-.06,-.62 L-.14,-.54 Q-.36,-.52 -.44,-.72Z');
    // Stem
    h.blob('M-.08,-1.42 Q-.1,-1.6 -.04,-1.72 Q.06,-1.78 .14,-1.74 Q.08,-1.6 .1,-1.42Z', { fill: '#7a5233', shade: 'M.04,-1.8 L.04,-1.4 L.2,-1.4 L.2,-1.8Z', shadeColor: '#5a3a22', w: 0.85 });
    // Leaf and curly vine
    const leaf = 'M.1,-1.46 Q.28,-1.72 .6,-1.66 Q.52,-1.48 .1,-1.46Z';
    h.blob(leaf, { fill: GREEN, rim: [0.01, 0.04], shadeColor: GREEN_D, w: 0.8 });
    h.path('M.16,-1.48 Q.36,-1.6 .52,-1.63', { stroke: GREEN_D, w: 0.45 });
    h.path('M-.08,-1.5 Q-.3,-1.56 -.38,-1.7 Q-.42,-1.84 -.3,-1.84 Q-.2,-1.8 -.26,-1.72', { stroke: GREEN_D, w: 0.8 });
  } }] },
  propeller: { label: 'Propeller hat', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Crown of differently colored panels → short brim → shaft → blades (spinning lines)
    const dome = 'M-.96,-.48 C-1.0,-1.4 1.0,-1.4 .96,-.48 Q0,-.58 -.96,-.48Z';
    h.blob(dome, { w: 0 });
    const g = h.clip(dome);
    h.path('M0,-1.18 C-.3,-1.1 -.5,-.86 -.56,-.4 L.56,-.4 C.5,-.86 .3,-1.1 0,-1.18Z', { fill: GOLD, stroke: 'n' }, g);
    h.path('M0,-1.18 C-.3,-1.1 -.5,-.86 -.56,-.4 M0,-1.18 C.3,-1.1 .5,-.86 .56,-.4', { stroke: 'k', w: 0.6 }, g);
    h.path('M.4,-1.4 C.78,-1.12 .82,-.76 .72,-.4 L1.3,-.4 L1.3,-1.4Z', { fill: '#000', stroke: 'n', opacity: 0.18 }, g);
    h.path('M-.72,-.64 C-.74,-.92 -.56,-1.06 -.36,-1.1', { stroke: '#fff', w: 1.4, opacity: 0.45 }, g);
    h.path('M-.2,-1.02 Q-.3,-.84 -.32,-.62', { stroke: '#fff', w: 1.0, opacity: 0.5 }, g);
    h.path(dome, {});
    const brim = 'M-.82,-.52 Q0,-.64 .82,-.52 Q.76,-.32 0,-.28 Q-.76,-.32 -.82,-.52Z';
    h.blob(brim, { fill: 'd', shade: 'M-1,-.38 Q0,-.26 1,-.38 L1,0 L-1,0Z', shadeColor: 'dd', hi: 'M-.6,-.52 Q0,-.6 .6,-.52 Q0,-.56 -.6,-.49Z', hiOpacity: 0.35 });
    // Shaft
    h.blob(RR(-.04, -1.42, .08, .26, .03), { fill: SILVER, shade: 'M.0,-1.5 H.1 V-1.1 H0Z', shadeColor: SILVER_D, w: 0.75 });
    // Spinning lines
    [-1, 1].forEach(sx => h.path(mx(sx, 'M-.74,-1.36 Q-.84,-1.44 -.7,-1.52'), { stroke: 'd', w: 0.6, opacity: 0.6 }));
    // Blades (left and right)
    [-1, 1].forEach(sx => h.blob(mx(sx, 'M0,-1.44 Q-.3,-1.58 -.62,-1.52 Q-.7,-1.44 -.6,-1.38 Q-.3,-1.34 0,-1.44Z'), {
      fill: sx < 0 ? '#5aa9e6' : '#ff6b6b', shade: mx(sx, 'M0,-1.42 L-.8,-1.42 L-.8,-1.3 L0,-1.3Z'), shadeColor: sx < 0 ? '#3c7fb8' : '#d94a4a',
      hi: mx(sx, 'M-.12,-1.48 Q-.34,-1.55 -.56,-1.5 Q-.34,-1.51 -.12,-1.46Z'), hiOpacity: 0.7, w: 0.85,
    }));
    h.blob(E(0, -1.44, .07, .06), { fill: SILVER, hi: E(-.02, -1.46, .025, .02), hiOpacity: 0.9, w: 0.75 });
  } }] },

  /* ---------- Morning/night and school hats ---------- */
  nightcap: { label: 'Nightcap', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Triangular bag flopping to the right → stripes → ribbed cuff → pom-pom at the tip
    const cone = 'M-.96,-.62 C-1.04,-1.34 -.36,-1.72 .3,-1.66 C.98,-1.58 1.4,-1.1 1.56,-.5 L1.66,-.2 L1.38,-.2 C1.28,-.6 1.1,-.88 .9,-.94 C.94,-.8 .96,-.7 .96,-.62Z';
    h.blob(cone, { w: 0 });
    const g = h.clip(cone);
    // Stripes: the round crown has horizontal bands; the drooping tip has bands narrowing toward the end
    h.path('M-1.2,-1.0 Q0,-1.14 1.2,-1.0 L1.2,-1.17 Q0,-1.31 -1.2,-1.17Z M-1.2,-1.36 Q0,-1.5 1.2,-1.36 L1.2,-1.52 Q0,-1.66 -1.2,-1.52Z', { fill: 'l', stroke: 'n' }, g);
    h.path('M.9,-.74 Q1.2,-.8 1.7,-.72 L1.7,-.58 Q1.2,-.66 .9,-.6Z M1.2,-.44 Q1.45,-.48 1.7,-.44 L1.7,-.33 Q1.45,-.37 1.2,-.33Z', { fill: 'l', stroke: 'n' }, g);
    // Shadow where it folds over, and highlight at upper left
    h.path('M.2,-1.7 C.9,-1.5 1.3,-1.0 1.5,-.2 L1.9,-.2 L1.9,-1.8Z', { fill: '#000', stroke: 'n', opacity: 0.14 }, g);
    h.path('M.9,-.94 C1.1,-.88 1.28,-.6 1.38,-.2 L1.2,-.2 C1.1,-.56 .96,-.8 .82,-.86Z', { fill: '#000', stroke: 'n', opacity: 0.22 }, g);
    h.path('M-.74,-.8 C-.76,-1.14 -.48,-1.4 -.14,-1.48', { stroke: '#fff', w: 1.5, opacity: 0.4 }, g);
    h.path('M.06,-1.42 Q.5,-1.18 .7,-.86 M.9,-.94 Q.86,-1.2 .62,-1.38', { stroke: 'd', w: 0.5, opacity: 0.6 }, g);
    h.path(cone, {});
    // Cuff (soft ribbing)
    const cuff = 'M-1.06,-.74 Q0,-.86 1.06,-.74 Q1.12,-.56 1.04,-.38 Q0,-.48 -1.04,-.38 Q-1.12,-.56 -1.06,-.74Z';
    h.blob(cuff, { fill: '#fff', rim: [0, 0.06], shadeColor: WHITE_D, w: 0 });
    const cg = h.clip(cuff);
    for (let x = -0.96; x <= 0.97; x += 0.12) h.path(`M${f2(x)},-.84 Q${f2(x * 1.02)},-.6 ${f2(x)},-.38`, { stroke: WHITE_DD, w: 0.45 }, cg);
    h.path('M-1,-.72 Q0,-.82 1,-.72', { stroke: '#fff', w: 1.0, opacity: 0.9 }, cg);
    h.path(cuff, {});
    // Pom-pom
    const pom = fluffy(1.52, -.08, .22, 10);
    h.blob(pom, { fill: '#fff', rim: [0.03, 0.05], shadeColor: WHITE_D, hi: E(1.45, -.16, .07, .05), hiOpacity: 0.9, w: 0 });
    const pg = h.clip(pom);
    [[1.42, .0, 1.47, -.06], [1.6, .02, 1.56, -.05], [1.66, -.12, 1.59, -.11], [1.38, -.14, 1.45, -.12]].forEach(([a, b, c, d]) =>
      h.path(`M${a},${b} L${c},${d}`, { stroke: WHITE_DD, w: 0.45 }, pg));
    h.path(pom, { w: 0.95 });
  } }] },
  schoolcap: { label: 'School cap', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // Cylinder widening slightly at the top → lower band → gold badge → glossy black brim
    // The crown is always black (school-cap look); the theme color goes on the thin line of the band
    const crown = 'M-.92,-.5 L-1.0,-1.1 Q0,-1.26 1.0,-1.1 L.92,-.5 Q0,-.6 -.92,-.5Z';
    h.blob(crown, { fill: DARK, shade: 'M.42,-1.3 L.5,-.5 L1.3,-.5 L1.3,-1.3Z', shadeColor: DARK_D, w: 0 });
    const g = h.clip(crown);
    // Bulge at the top edge and stitching at the front
    h.path('M-1.0,-1.1 Q0,-1.26 1.0,-1.1 L1.0,-1.02 Q0,-1.17 -1.0,-1.02Z', { fill: '#fff', stroke: 'n', opacity: 0.18 }, g);
    h.path('M-.38,-1.18 Q-.42,-.9 -.36,-.6 M.38,-1.18 Q.42,-.9 .36,-.6', { stroke: '#000', w: 0.5, opacity: 0.5 }, g);
    h.path('M-.76,-1.0 Q-.8,-.86 -.74,-.74', { stroke: '#fff', w: 1.6, opacity: 0.22 }, g);
    // Band (slightly darker), thin theme-color line, and chin strap
    h.path('M-1.2,-.78 Q0,-.88 1.2,-.78 L1.2,-.4 L-1.2,-.4Z', { fill: DARK_D, stroke: 'n' }, g);
    h.path('M-1.2,-.76 Q0,-.86 1.2,-.76', { stroke: 'c', w: 0.8 }, g);
    h.path('M-.9,-.6 Q0,-.68 .9,-.6', { stroke: 'k', w: 1.9 }, g);
    h.path('M-.9,-.6 Q0,-.68 .9,-.6', { stroke: DARK, w: 0.9 }, g);
    h.path('M-.86,-.625 Q0,-.705 .86,-.625', { stroke: '#fff', w: 0.3, opacity: 0.35 }, g);
    h.path(crown, {});
    [-1, 1].forEach(sx => h.blob(E(sx * .86, -.6, .065), { fill: GOLD, shadeColor: GOLD_D, rim: [0.01, 0.02], w: 0.6 }));
    // Badge: gold ornament with five petals (a shape that doesn't suggest any particular school)
    const cy = -.92;
    let petals = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 * Math.PI) / 180, px = f2(Math.sin(a) * .1), py = f2(cy - Math.cos(a) * .1);
      petals += E(px, py, .085);
    }
    h.blob(petals, { fill: GOLD, rim: [0.02, 0.03], shadeColor: GOLD_D, w: 0.7 });
    h.blob(E(0, cy, .06), { fill: GOLD_D, hi: E(-.02, cy - .02, .025, .02), hiOpacity: 0.9, w: 0.5 });
    // Brim: black and glossy
    const brim = 'M-.94,-.52 Q0,-.64 .94,-.52 Q.96,-.36 .7,-.3 Q0,-.2 -.7,-.3 Q-.96,-.36 -.94,-.52Z';
    h.blob(brim, { fill: DARK, shade: 'M-1.2,-.36 Q0,-.22 1.2,-.36 L1.2,0 L-1.2,0Z', shadeColor: DARK_D, hi: 'M-.66,-.5 Q-.2,-.58 .2,-.57 Q-.2,-.53 -.62,-.44Z', hiOpacity: 0.55 });
    h.path('M.36,-.5 Q.54,-.5 .66,-.47', { stroke: '#fff', w: 0.5, opacity: 0.4 });
  } }] },
  kerchief: { label: 'Kerchief', cat: 'hat', parts: [{ layer: 'front', draw: h => {
    // White cloth wrapping the head → wrinkles → folded edge (the knot at the back is not visible from the front)
    const cloth = 'M-1.03,-.4 C-1.1,-1.46 1.1,-1.46 1.03,-.4 Q.5,-.56 0,-.52 Q-.5,-.56 -1.03,-.4Z';
    h.blob(cloth, { fill: '#fff', shadeColor: WHITE_D, shade: 'M.36,-1.46 C.76,-1.12 .82,-.74 .76,-.4 L1.3,-.4 L1.3,-1.46Z', hi: 'M-.76,-.7 C-.78,-1.0 -.56,-1.16 -.3,-1.2 C-.52,-1.06 -.64,-.9 -.64,-.7Z', hiOpacity: 0.9, w: 0 });
    const g = h.clip(cloth);
    // Cloth wrinkles: flowing from the top to the knot at the back
    h.path('M-.1,-1.28 Q-.5,-1.0 -.78,-.66 M.2,-1.26 Q.56,-1.02 .8,-.68 M0,-1.1 Q-.1,-.86 -.24,-.68 M.3,-1.0 Q.36,-.8 .3,-.66', { stroke: WHITE_DD, w: 0.5 }, g);
    // Folded edge (edging tape in theme color)
    h.path('M-1.1,-.6 Q-.5,-.74 0,-.7 Q.5,-.74 1.1,-.6 L1.1,-.3 L-1.1,-.3Z', { fill: '#fff', stroke: 'n' }, g);
    h.path('M-1.1,-.6 Q-.5,-.74 0,-.7 Q.5,-.74 1.1,-.6', { stroke: WHITE_DD, w: 0.6 }, g);
    h.path('M-1.1,-.48 Q-.5,-.6 0,-.57 Q.5,-.6 1.1,-.48', { stroke: 'c', w: 1.1 }, g);
    dash(h.path('M-1.0,-.65 Q-.5,-.78 0,-.75 Q.5,-.78 1.0,-.65', { stroke: 'c', w: 0.35, opacity: 0.9 }, g), 0.05, 0.05);
    h.path(cloth, {});
  } }] },
};
