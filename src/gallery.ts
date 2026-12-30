// Dev only: a page that lays out items, held items and effects large to check their shape and color
import { render } from './figure';
import { ACCESSORIES, ACC_CATS, EFFECTS, HELD } from './parts';
import { DEFAULT_STATE, STAND, type State } from './state';
import { el } from './svg';

const root = document.getElementById('g')!;
// ?sec=hat|hair|face|body|held|fx filters by kind. ?name=a,b filters by name. ?big=1 shows larger
const q = new URLSearchParams(location.search);
const SEC = q.get('sec');
const NAMES = q.get('name')?.split(',');
const want = (sec: string, name: string) => (!SEC || SEC.split(',').includes(sec)) && (!NAMES || NAMES.includes(name));
if (q.get('big')) document.body.classList.add('big');
const base = (): State => {
  const s = structuredClone(DEFAULT_STATE);
  s.scene = { ...s.scene, shadow: false, bg: 'none' };
  s.face.expr = 'Smile';
  s.hands = ['Round', 'Round'];
  return s;
};

/** Draw one picture and crop out the part to look at. focus = [center x, center y, width] (screen coordinates) */
function pic(s: State, focus: (L: ReturnType<typeof render>) => [number, number, number]) {
  const svg = el('svg', {});
  const L = render(svg, s);
  const [cx, cy, w] = focus(L);
  svg.setAttribute('viewBox', `${cx - w / 2} ${cy - w / 2} ${w} ${w}`);
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  return svg;
}
const headFocus = (L: ReturnType<typeof render>): [number, number, number] => {
  const r = L.spec.r * L.k;
  return [L.ox + L.skel.head[0] * L.k, L.oy + L.skel.head[1] * L.k - r * 0.5, r * 4.6];
};
const bodyFocus = (L: ReturnType<typeof render>): [number, number, number] => [L.ox, L.oy - 150, 200];

function section(title: string, items: { label: string; variants: (() => SVGSVGElement)[] }[]) {
  root.append(Object.assign(document.createElement('h2'), { textContent: title }));
  const grid = document.createElement('div');
  grid.className = 'grid';
  items.forEach(it => {
    const f = document.createElement('figure');
    const [main, ...rest] = it.variants;
    f.append(main());
    if (rest.length) {
      const row = document.createElement('div');
      row.className = 'row';
      rest.forEach(v => row.append(v()));
      f.append(row);
    }
    f.append(it.label);
    grid.append(f);
  });
  root.append(grid);
}

// Also check with different colors and a filled head
const COLORS = ['#ff7a59', '#1a1a1a', '#ffffff'];
ACC_CATS.forEach(cat => {
  const names = Object.keys(ACCESSORIES).filter(k => ACCESSORIES[k].cat === cat.id && want(cat.id, k));
  if (!names.length) return;
  const focus = cat.id === 'body' ? bodyFocus : headFocus;
  section(`Items: ${cat.label}`, names.map(name => ({
    label: ACCESSORIES[name].label,
    variants: [
      () => pic({ ...base(), acc: [name] }, focus),
      ...COLORS.slice(1).map(c => () => { const s = base(); s.acc = [name]; s.accColors[cat.id] = c; return pic(s, focus); }),
      () => { const s = base(); s.acc = [name]; s.body.head = 'solid'; return pic(s, focus); },
      // Full body (about the size seen in the app)
      () => pic({ ...base(), acc: [name] }, L => [L.ox, L.oy - 120, 330]),
    ],
  })));
});

const heldNames = Object.keys(HELD).filter(k => k !== 'None' && want('held', k));
if (heldNames.length) section('Held items', heldNames.map(name => ({
  label: name,
  variants: [
    () => { const s = base(); s.pose = { ...structuredClone(STAND), arms: [[-22, 0], [55, 75]] }; s.held = ['None', name]; s.scene.zoom = 0.8; return pic(s, L => [L.ox + 30, L.oy - 150, 330]); },
    ...['#4a7bd0', '#1a1a1a', '#ffd23f'].map(c => () => { const s = base(); s.pose = { ...structuredClone(STAND), arms: [[-22, 0], [55, 75]] }; s.held = ['None', name]; s.heldColor = c; s.scene.zoom = 0.8; return pic(s, L => [L.ox + 30, L.oy - 150, 330]); }),
  ],
})));

const fxNames = Object.keys(EFFECTS).filter(k => want('fx', k));
if (fxNames.length) section('Effects', fxNames.map(name => ({
  label: name,
  variants: [
    () => { const s = base(); s.effects = [name]; return pic(s, headFocus); },
    ...['#4a7bd0', '#1a1a1a'].map(c => () => { const s = base(); s.effects = [name]; s.effectColor = c; return pic(s, headFocus); }),
    () => { const s = base(); s.effects = [name]; s.body.head = 'solid'; return pic(s, headFocus); },
    () => { const s = base(); s.effects = [name]; return pic(s, L => [L.ox, L.oy - 120, 330]); },
  ],
})));
