import { APP_NAME, LANGS, lang, setLang, t, type Lang } from './i18n';
import { SHAPES, TEXT_FONTS, figColor, layerUnit, layout, render, shapeOf, usesColor, type FigLayout, type Layout } from './figure';
import { figName, isFigurePart, layerLabel, layerOrder, moveFigure, moveLayer } from './layers';
import { ADD_LABEL, addFigure, clearFigureLayers, mirrorFigure, removeFigure, type AddKind } from './figures';
import { MAX_PX, MIN_PX, download, toBlob, type Format } from './export';
import { SettingsError, readSettingsFile, settingsBlob } from './settings';
import { ACCESSORIES, ACC_CATS, EFFECTS, FACES, FACE_GROUPS, HANDS, HELD } from './parts';
import { DEFAULT_STATE, HEADS_RANGE, NO_OFFSET, BLANK_TEXT, TEXT_SIZE_RANGE, OUTLINE_RANGE, TEXT_FONT_IDS, BUBBLE_IDS, TAIL_IDS, type TextFont, type Bubble, type Tail, TEXT_SLOTS, OFFSET_LIMITS, freeTextId, POSES, POS_LIMIT, STAND, Store, normalize, MAX_FIGURES, ZOOM_RANGE, fid, figCount, figureOf, splitId, type FigureState, type Joint, type Offset, type Pose, type State } from './state';
import { NS, angleOf, el, wrap, type Pt } from './svg';
import { bubbleShape } from './bubble';
import { MAX_DESIGNS, NAME_MAX, loadDesigns, newId, nextName, storeDesigns, type Design } from './designs';
import { chips, color, field, h, segmented, slider, toast, toggle, type Control, type Sync } from './ui';

/* ---------- Loading state (URL -> local storage -> defaults) ---------- */
const STORAGE_KEY = 'stickman-generator:v1';

function encodeState(s: State) {
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  let bin = '';
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeState(str: string): State | null {
  try {
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    return normalize(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))));
  } catch {
    return null;
  }
}
function loadInitial(): State {
  const m = location.hash.match(/^#s=(.+)$/);
  if (m) {
    const s = decodeState(m[1]);
    history.replaceState(null, '', location.pathname + location.search);
    if (s) return s;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch { /* fall back to defaults if unreadable */ }
  return structuredClone(DEFAULT_STATE);
}

const store = new Store(loadInitial());
const S = () => store.state;
const set = (fn: (s: State) => void, merge: boolean | 'start' = false) => store.update(fn, merge);
/** Index of the stickman currently being edited (0 = first; UI-only state, not persisted).
  *  The pose, face, body, item, held-item and effect tabs change this stickman */
let cur = 0;
const curFig = () => Math.min(cur, figCount(S()) - 1);
/** The stickman currently being edited */
const F = () => figureOf(S(), curFig());
/** Change the stickman currently being edited (f = that stickman, s = the whole picture) */
const setF = (fn: (f: FigureState, s: State) => void, merge: boolean | 'start' = false) => set(s => fn(figureOf(s, curFig()), s), merge);
/** Layer ID of the stickman currently being edited (local = acc:name etc.) */
const curId = (local: string) => fid(curFig(), local);

/* ---------- Thumbnails ---------- */
// Settings from other tabs (worn items, held items, effects, face, etc.) are not carried over.
// Only the shared body look (line color, proportions, etc.) is common; each tab adds its own settings via mut
function thumbState(mut: (s: State) => void): State {
  const s = structuredClone(DEFAULT_STATE);
  s.body = structuredClone(F().body);
  s.pose = structuredClone(STAND);
  s.acc = [];
  s.held = ['None', 'None'];
  s.effects = [];
  s.scene = { ...s.scene, bg: 'none', texts: [], shadow: false, size: '1:1', zoom: 1, x: 0, y: 0 };
  mut(s);
  return s;
}
// Do not redraw thumbnails with an identical look (keeps slider dragging light)
const thumbCache = new Map<string, SVGSVGElement>();
function thumb(s: State, focus: 'face' | 'head' | 'body' | 'all'): SVGSVGElement {
  const key = focus + JSON.stringify(s);
  const hit = thumbCache.get(key);
  if (hit) return hit;
  if (thumbCache.size > 600) thumbCache.clear();
  const svg = el('svg', { class: 'thumb', 'aria-hidden': 'true' });
  thumbCache.set(key, svg);
  const L = render(svg, s, { headOnly: focus === 'head' || focus === 'face' });
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  if (focus === 'head') {
    const r = L.spec.r * L.k, cx = L.ox + L.skel.head[0] * L.k, cy = L.oy + L.skel.head[1] * L.k;
    svg.setAttribute('viewBox', `${cx - 2.05 * r} ${cy - 2.65 * r} ${4.1 * r} ${4.1 * r}`);
  } else if (focus === 'face') {
    // For faces, enlarge only the face (exclude hats etc. around the head)
    const r = L.spec.r * L.k, cx = L.ox + L.skel.head[0] * L.k, cy = L.oy + L.skel.head[1] * L.k;
    svg.setAttribute('viewBox', `${cx - 1.2 * r} ${cy - 1.2 * r} ${2.4 * r} ${2.4 * r}`);
  } else if (focus === 'body') {
    // Normally a uniformly sized frame (so poses are comparable in size). Poses that extend beyond it, such as lying down, widen it to fit the whole body
    const b = L.box, x1 = L.ox + b.left * L.k, x2 = L.ox + b.right * L.k, y1 = L.oy + b.top * L.k, y2 = L.oy + b.bottom * L.k;
    const side = Math.max(300, (x2 - x1) * 1.12, (y2 - y1) * 1.12);
    const cx = (x1 + x2) / 2, cy = Math.min((y1 + y2) / 2, L.oy + 15 - side / 2 + 15);
    svg.setAttribute('viewBox', `${cx - side / 2} ${cy - side / 2} ${side} ${side}`);
  }
  return svg;
}

/** Invisible holder for measuring (an element must be in the document to be measured) */
const measureHost = h('div', { 'aria-hidden': 'true', style: 'position:absolute;left:-10000px;top:0;width:400px;height:400px;overflow:hidden;visibility:hidden;pointer-events:none' });
document.body.append(measureHost);
/** Thumbnail of only items / held items (no stickman). id = layer ID (acc:name / held:0|1) */
function itemThumb(s: State, id: string): SVGSVGElement {
  const key = 'item:' + id + JSON.stringify(s);
  const hit = thumbCache.get(key);
  if (hit) return hit;
  if (thumbCache.size > 600) thumbCache.clear();
  const svg = el('svg', { class: 'thumb', 'aria-hidden': 'true' });
  thumbCache.set(key, svg);
  render(svg, s);
  // Keep only the layer of the selected item
  svg.querySelectorAll('[data-layer]').forEach(n => { if (n.getAttribute('data-layer') !== id) n.remove(); });
  svg.setAttribute('width', '400');
  svg.setAttribute('height', '400');
  measureHost.append(svg);
  const node = svg.querySelector(`[data-layer="${CSS.escape(id)}"]`);
  const r = node && visibleRect(node);
  const m = svg.getScreenCTM()?.inverse();
  if (r && m) {
    const p1 = new DOMPoint(r.left, r.top).matrixTransform(m), p2 = new DOMPoint(r.right, r.bottom).matrixTransform(m);
    // Make it square with a little margin around
    const side = Math.max(p2.x - p1.x, p2.y - p1.y) * 1.14;
    const cx = (p1.x + p2.x) / 2, cy = (p1.y + p2.y) / 2;
    svg.setAttribute('viewBox', `${cx - side / 2} ${cy - side / 2} ${side} ${side}`);
  }
  svg.remove();
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  return svg;
}

/* ---------- Building the UI ---------- */
document.title = APP_NAME;
document.querySelector('meta[name="description"]')?.setAttribute('content', t('Dress up a stickman — pose, faces, items and text — and save it as SVG, PNG, JPG or WebP.'));
const app = document.getElementById('app')!;
const syncs: Sync[] = [];
const sectionSyncs = new Map<string, Sync[]>();
let activeTab = 'pose';

/** Put switches and sliders inside an element (their contents are also synced to the UI state) */
function block(tag: keyof HTMLElementTagNameMap, attrs: Record<string, unknown>, children: (Control | HTMLElement)[]): Control {
  const list: Sync[] = [];
  const nodes = children.map(c => {
    if (c instanceof HTMLElement) return c;
    list.push(c.sync);
    return c.el;
  });
  return { el: h(tag, attrs, ...nodes), sync: () => list.forEach(f => f()) };
}
/** Group a heading, colors and options into one box (so it is clear which colors affect which options) */
const group = (title: string, controls: (Control | HTMLElement)[]) => block('div', { class: 'opt-group' }, [h('h3', {}, title), ...controls]);

function section(id: string, controls: (Control | HTMLElement)[]) {
  const list: Sync[] = [];
  const nodes = controls.map(c => {
    if (c instanceof HTMLElement) return c;
    list.push(c.sync);
    return c.el;
  });
  sectionSyncs.set(id, list);
  return h('section', { class: 'panel-section', id: `tab-${id}`, role: 'tabpanel', hidden: true }, ...nodes);
}

// -- Body
function curveSeg() {
  return segmented(t('Limbs and body'), [
    { value: 'straight', label: t('Straight') },
    { value: 'curve', label: t('Curved') },
  ], () => (F().body.curve ? 'curve' : 'straight'), v => setF(s => { s.body.curve = v === 'curve'; }));
}
/** Place a "Reset" button next to a slider. When one button resets several sliders at once, make it span them vertically */
function resetGrid(rows: { sliders: Control[]; btn: HTMLElement }[]): Control {
  const grid = h('div', { class: 'reset-grid' });
  let line = 1;
  rows.forEach(({ sliders, btn }) => {
    sliders.forEach((c, i) => { c.el.style.gridRow = String(line + i); c.el.style.gridColumn = '1'; grid.append(c.el); });
    btn.style.gridRow = `${line} / span ${sliders.length}`;
    btn.style.gridColumn = '2';
    grid.append(btn);
    line += sliders.length;
  });
  const all = rows.flatMap(r => r.sliders);
  return { el: grid, sync: () => all.forEach(c => c.sync()) };
}
// The hand shape is also chosen here as part of the body
const handPicker = (i: 0 | 1) => chips(i === 0 ? t('Left hand shape') : t('Right hand shape'), Object.keys(HANDS).map(v => ({ value: v, label: t(v) })), v => F().hands[i] === v, v => setF(s => { s.hands[i] = v; }));
const bodySection = section('body', [
  group(t('Build'), [
    resetGrid([{
      sliders: [slider(t('Proportions'), HEADS_RANGE[0], HEADS_RANGE[1], 0.1, () => F().body.heads, v => setF(s => { s.body.heads = v; }, true), t(' heads'))],
      btn: h('button', { type: 'button', class: 'btn', onclick: () => setF(s => { s.body.heads = DEFAULT_STATE.body.heads; }) }, t('Reset proportions')),
    }]),
    toggle(t('Ground shadow'), () => F().scene.shadow, v => setF(s => { s.scene.shadow = v; })),
    segmented(t('Head'), [
      { value: 'ring', label: t('White') },
      { value: 'solid', label: t('Filled') },
    ], () => F().body.head, v => setF(s => { s.body.head = v; })),
  ]),
  // Overall size and position of the stickman (can also be moved by dragging the body in the picture)
  group(t('Size and position'), [
    resetGrid([
      { sliders: [slider(t('Size'), ZOOM_RANGE[0], ZOOM_RANGE[1], 0.01, () => F().scene.zoom, v => setF(s => { s.scene.zoom = v; }, true), '×')],
        btn: h('button', { type: 'button', class: 'btn', onclick: () => setF(s => { s.scene.zoom = 1; }) }, t('Reset size')) },
      { sliders: [
          slider(t('Horizontal'), -POS_LIMIT, POS_LIMIT, 1, () => F().scene.x, v => setF(s => { s.scene.x = v; }, true), '%'),
          slider(t('Vertical'), -POS_LIMIT, POS_LIMIT, 1, () => F().scene.y, v => setF(s => { s.scene.y = v; }, true), '%'),
        ],
        btn: h('button', { type: 'button', class: 'btn', onclick: () => setF(s => { s.scene.x = 0; s.scene.y = 0; }) }, t('Reset position')) },
    ]),
  ]),
  group(t('Colors'), [
    color(t('Line color'), () => F().body.line, v => setF(s => { s.body.line = v; }, true)),
    color(t('Head fill color'), () => F().body.fill, v => setF(s => { s.body.fill = v; }, true)),
  ]),
  group(t('Hand shapes'), [handPicker(0), handPicker(1)]),
]);

// -- Pose
const presetPose = (name: string): Pose => ({ ...structuredClone(STAND), ...structuredClone(POSES[name].pose) });
const samePose = (a: Pose, b: Pose) =>
  a.torso === b.torso && a.head === b.head && a.lift === b.lift && (a.bend ?? 0) === (b.bend ?? 0) &&
  JSON.stringify(a.arms) === JSON.stringify(b.arms) && JSON.stringify(a.legs) === JSON.stringify(b.legs);
const poseThumbs = chips(null, Object.keys(POSES).map(name => ({
  value: name,
  label: t(name),
  thumb: () => thumb(thumbState(s => { s.pose = presetPose(name); if (POSES[name].hands) s.hands = [...POSES[name].hands!]; }), 'body'),
  // Mark the one matching the current pose (cleared when a joint is moved)
})), name => samePose(F().pose, presetPose(name)), name => setF(s => {
  s.pose = presetPose(name);
  if (POSES[name].hands) s.hands = [...POSES[name].hands!];
}), 'grid-poses');

/** Slider shown only for curves */
function onlyWhenCurve(c: Control): Control {
  return { el: c.el, sync: () => { c.el.hidden = !F().body.curve; c.sync(); } };
}
const limb = (get: () => Joint, setJ: (j: Joint) => void, root: string, mid: string) => [
  slider(root, -180, 180, 1, () => get()[0], v => set(() => setJ([v, get()[1]]), true)),
  slider(mid, -180, 180, 1, () => get()[1], v => set(() => setJ([get()[0], v]), true)),
];
const fineGroups = [
  group(t('Torso and neck'), [
    slider(t('Torso tilt'), -90, 90, 1, () => F().pose.torso, v => setF(s => { s.pose.torso = v; }, true)),
    onlyWhenCurve(slider(t('Torso bend'), -60, 60, 1, () => F().pose.bend ?? 0, v => setF(s => { s.pose.bend = v; }, true), '%')),
    slider(t('Neck tilt'), -60, 60, 1, () => F().pose.head, v => setF(s => { s.pose.head = v; }, true)),
  ]),
  group(t('Arms'), [
    ...limb(() => F().pose.arms[0], j => { F().pose.arms[0] = j; }, t('Left arm angle'), t('Left elbow')),
    ...limb(() => F().pose.arms[1], j => { F().pose.arms[1] = j; }, t('Right arm angle'), t('Right elbow')),
  ]),
  group(t('Legs'), [
    ...limb(() => F().pose.legs[0], j => { F().pose.legs[0] = j; }, t('Left leg angle'), t('Left knee')),
    ...limb(() => F().pose.legs[1], j => { F().pose.legs[1] = j; }, t('Right leg angle'), t('Right knee')),
    slider(t('Jump'), 0, 8, 0.1, () => F().pose.lift, v => setF(s => { s.pose.lift = v; }, true), ''),
  ]),
];
// Sliders are normally collapsed (dragging the preview's dots is usually enough)
const fine = block('details', { class: 'fine' }, [
  h('summary', {}, t('Fine-tune angles with sliders')),
  h('p', { class: 'fine-note' }, t('Left and right are as seen on screen. Double-click a slider to reset it to 0.')),
  ...fineGroups,
]);
const poseSection = section('pose', [
  h('div', { class: 'tab-lead' },
    h('span', {}, t('Pick a pose, or drag the ● handles in the preview.')),
    h('button', { type: 'button', class: 'btn', onclick: () => set(s => mirrorFigure(s, curFig())) }, t('⇆ Flip'))),
  poseThumbs,
  curveSeg(),
  fine,
]);

// -- Face
const faceChips = (names: string[]) => chips(null, names.map(name => ({
  value: name,
  label: t(name),
  thumb: () => thumb(thumbState(s => { s.face = { ...structuredClone(F().face), expr: name }; }), 'face'),
})), v => F().face.expr === v, v => setF(s => { s.face.expr = v; }), 'grid-faces');
const faceSection = section('face', [
  // Cheeks affect the whole face, so they come first. Choosing a color also turns on display
  block('div', { class: 'cheek-row' }, [
    toggle(t('Blush'), () => F().face.cheek, v => setF(s => { s.face.cheek = v; })),
    color(t('Blush color'), () => F().face.cheekColor, v => setF(s => { s.face.cheekColor = v; s.face.cheek = true; }, true), ['#ffb8c8', '#ff8fa8', '#ffc9a0', '#ff6b6b', '#f0a0ff']),
  ]),
  ...FACE_GROUPS.flatMap(g => [h('h3', {}, t(g.label)), faceChips(g.names)]),
]);

// -- Per-item colors
interface ColorItem { id: string; label: string; kind: 'acc' | 'held' | 'fx'; name: string }
/** Only that one item changes color (other items and thumbnails of unselected ones stay the same) */
function setItemColor(s: FigureState, item: ColorItem, v: string) {
  s.colors[item.id] = v;
}
/** Thumbnail color: the chosen color for selected items, the initial color for unselected ones */
const thumbColor = (id: string, on: boolean) => figColor(on ? F() : { ...F(), colors: {} }, id);
/** Color of each selected item (re-sorted when the selection changes) */
/** hideLabel = do not show the "<name> color" heading on screen (kept for screen readers) */
function itemColorList(items: () => ColorItem[], empty = '', hideLabel = false): Control {
  const box = h('div', { class: 'item-colors' + (hideLabel ? ' no-label' : '') });
  let key: string | null = null;
  let rows: Control[] = [];
  return {
    el: box,
    sync: () => {
      const list = items();
      const k = list.map(x => `${x.id}=${x.name}`).join('|');
      if (k !== key) {
        key = k;
        const colorable = list.filter(x => usesColor(x.kind, x.name));
        const fixed = list.filter(x => !usesColor(x.kind, x.name));
        rows = colorable.map(x => color(t('{name} color', { name: x.label }), () => figColor(F(), x.id), v => setF(s => setItemColor(s, x, v), true)));
        box.replaceChildren(
          ...rows.map(r => r.el),
          ...(fixed.length ? [h('p', { class: 'fine-note' }, t('{names}: fixed colors', { names: fixed.map(x => x.label).join(t(', ')) }))] : []),
          ...(!list.length && empty ? [h('p', { class: 'fine-note' }, empty)] : []),
        );
        box.hidden = !box.childElementCount;
      }
      rows.forEach(r => r.sync());
    },
  };
}

// -- Held items
// Held items can be chosen for the left and right hand separately (thumbnails are also built per hand)
const heldPicker = (i: 0 | 1) => chips(null, Object.keys(HELD).map(name => ({
  value: name,
  label: t(name),
  thumb: name === 'None' ? undefined : () => itemThumb(thumbState(s => {
    s.pose = { ...structuredClone(STAND), arms: i === 1 ? [[-22, 0], [55, 75]] : [[55, 75], [-22, 0]] };
    s.held = i === 1 ? ['None', name] : [name, 'None'];
    // Each hand holds only one item, so show that hand's whole list in the currently selected color
    s.colors = { [`held:${i}`]: figColor(F(), `held:${i}`) };
    s.hands = ['Round', 'Round'];
    s.scene.zoom = 0.75;
  }), `held:${i}`),
})), v => F().held[i] === v, v => setF(s => {
  // Color is kept per hand (swapping items keeps the color chosen for that hand)
  s.held[i] = v;
}), 'grid-items');
const handSection = section('hands', [
  group(t('Held items'), [
    // Per hand, in order: heading -> color of that hand's item -> options
    ...([0, 1] as const).map(i => block('div', { class: 'sub-group' }, [
      h('h4', {}, i === 0 ? t('Left hand holds') : t('Right hand holds')),
      // Always show the palette (a color chosen while set to none is used for the next item held)
      block('div', { class: 'item-colors no-label' }, [
        color(i === 0 ? t('Left-hand item color') : t('Right-hand item color'), () => figColor(F(), `held:${i}`), v => setF(s => { s.colors[`held:${i}`] = v; }, true)),
      ]),
      heldPicker(i),
    ])),
    h('p', { class: 'fine-note' }, t('Held items move with the hand. To change position or size, select one in the picture and drag it, or use the bar below the preview.')),
  ]),
]);

// -- Items (worn)
const accControls: (Control | HTMLElement)[] = [];
ACC_CATS.forEach(cat => {
  const names = Object.keys(ACCESSORIES).filter(k => ACCESSORIES[k].cat === cat.id);
  const picker = chips(null, names.map(name => ({
    value: name,
    label: t(ACCESSORIES[name].label),
    thumb: () => itemThumb(thumbState(s => {
      s.acc = [name];
      s.colors = { [`acc:${name}`]: thumbColor(`acc:${name}`, F().acc.includes(name)) };
      s.face.expr = 'Smile';
      s.hands = ['None', 'None'];
    }), `acc:${name}`),
  })), v => F().acc.includes(v), v => setF(s => {
    // Clear the color of a removed item (re-adding it uses the initial color)
    const drop = (a: string) => { delete s.colors[`acc:${a}`]; return false; };
    if (s.acc.includes(v)) s.acc = s.acc.filter(a => a !== v || drop(a));
    else {
      if (cat.single) s.acc = s.acc.filter(a => ACCESSORIES[a]?.cat !== cat.id || drop(a));
      s.acc.push(v);
    }
  }), 'grid-faces');
  accControls.push(group(t(cat.label) + (cat.single ? t(' (one only)') : ''), [
    // Show the color below the options (so the options do not shift when one is chosen)
    picker,
    itemColorList(() => F().acc.filter(a => ACCESSORIES[a]?.cat === cat.id).map(a => ({ id: `acc:${a}`, label: t(ACCESSORIES[a].label), kind: 'acc' as const, name: a }))),
  ]));
});
accControls.push(h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => setF(s => { s.acc.forEach(a => delete s.colors[`acc:${a}`]); s.acc = []; }) }, t('Remove all items'))));
const accSection = section('acc', accControls);

// -- Effects
const fxSection = section('fx', [group(t('Effects'), [
  chips(null, Object.keys(EFFECTS).map(name => ({
    value: name,
    label: t(name),
    thumb: () => itemThumb(thumbState(s => { s.effects = [name]; s.colors = { [`fx:${name}`]: thumbColor(`fx:${name}`, F().effects.includes(name)) }; }), `fx:${name}`),
  })), v => F().effects.includes(v), v => setF(s => {
    if (s.effects.includes(v)) { s.effects = s.effects.filter(e => e !== v); delete s.colors[`fx:${v}`]; }
    else s.effects = [...s.effects, v];
  }), 'grid-faces'),
  // Show the color below the options (so the options do not shift when one is chosen)
  itemColorList(() => F().effects.map(e => ({ id: `fx:${e}`, label: t(e), kind: 'fx' as const, name: e })), t('Once selected, you can change each effect\'s color here (some, like sweat and sparkles, have fixed colors).')),
]), h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => setF(s => { s.effects.forEach(e => delete s.colors[`fx:${e}`]); s.effects = []; }) }, t('Remove all effects')))]);

// -- Text
// Text is added with "+ Add text" and removed with each "Delete" (up to TEXT_SLOTS)
const textBox = (id: number): Control => {
  const area = h('textarea', { rows: 2, placeholder: t('e.g. Thank you! (line breaks OK)'), maxlength: 60 });
  const T = () => S().scene.texts.find(t => t.id === id);
  const edit = (fn: (t: State['scene']['texts'][number]) => void, merge = false) =>
    set(s => { const t = s.scene.texts.find(x => x.id === id); if (t) fn(t); }, merge);
  area.addEventListener('input', () => edit(t => { t.text = area.value; }, true));
  const title = h('h3', {});
  const del = h('button', { type: 'button', class: 'btn ghost text-del', onclick: () => set(s => {
    s.scene.texts = s.scene.texts.filter(t => t.id !== id);
    delete s.offsets[`text:${id}`];
  }) }, t('Delete'));
  const get = <K extends keyof typeof BLANK_TEXT>(k: K) => (T() ?? BLANK_TEXT)[k];
  // Show each font option in its own font
  const fontSeg = segmented<TextFont>(t('Font'), TEXT_FONT_IDS.map(v => ({ value: v, label: t(TEXT_FONTS[v].label) })), () => get('font'), v => edit(t => { t.font = v; }));
  fontSeg.el.querySelectorAll<HTMLElement>('.seg-btn').forEach((b, k) => { b.style.fontFamily = TEXT_FONTS[TEXT_FONT_IDS[k]].family; });
  const bubbleOnly = (c: Control): Control => ({ el: c.el, sync: () => { c.el.hidden = get('bubble') === 'none'; c.sync(); } });
  const ctrls = [
    { el: field(t('Text'), area), sync: () => { const v = T()?.text ?? ''; if (area.value !== v) area.value = v; } },
    block('div', { class: 'sub-group' }, [
      h('h4', {}, t('Text style')),
      fontSeg,
      segmented(t('Alignment'), [
        { value: 'left', label: t('Left') },
        { value: 'center', label: t('Center') },
        { value: 'right', label: t('Right') },
      ], () => get('align'), v => edit(t => { t.align = v; })),
      slider(t('Size'), TEXT_SIZE_RANGE[0], TEXT_SIZE_RANGE[1], 1, () => get('size'), v => edit(t => { t.size = v; }, true), 'px'),
      color(t('Text color'), () => get('color'), v => edit(t => { t.color = v; }, true)),
    ]),
    block('div', { class: 'sub-group' }, [
      h('h4', {}, t('Outline')),
      slider(t('Outline width'), OUTLINE_RANGE[0], OUTLINE_RANGE[1], 1, () => get('outlineW'), v => edit(t => { t.outlineW = v; }, true), '%'),
      color(t('Outline color'), () => get('outline'), v => edit(t => { t.outline = v; if (!t.outlineW) t.outlineW = BLANK_TEXT.outlineW; }, true)),
    ]),
    block('div', { class: 'sub-group' }, [
      h('h4', {}, t('Speech bubble')),
      chips(null, BUBBLE_IDS.map(v => ({ value: v, label: BUBBLE_LABEL[v], thumb: () => bubbleIcon(v) })), v => get('bubble') === v, v => edit(t => { t.bubble = v as Bubble; }), 'grid-bubbles'),
      bubbleOnly(segmented<Tail>(t('Tail direction'), TAIL_IDS.map(v => ({ value: v, label: TAIL_LABEL[v] })), () => get('tail'), v => edit(t => { t.tail = v; }))),
      bubbleOnly(color(t('Bubble fill color'), () => get('bubbleFill'), v => edit(t => { t.bubbleFill = v; }, true))),
      bubbleOnly(color(t('Bubble line color'), () => get('bubbleLine'), v => edit(t => { t.bubbleLine = v; }, true))),
    ]),
  ];
  const box = h('div', { class: 'opt-group' }, h('div', { class: 'text-head' }, title, del), ...ctrls.map(c => c.el));
  return {
    el: box,
    sync: () => {
      title.textContent = t('Text {n}', { n: S().scene.texts.findIndex(x => x.id === id) + 1 });
      ctrls.forEach(c => c.sync());
    },
  };
};
const BUBBLE_LABEL: Record<Bubble, string> = { none: t('None'), round: t('Circle'), rect: t('Box'), think: t('Thinking'), shout: t('Shout') };
const TAIL_LABEL: Record<Tail, string> = { none: t('None'), bl: '↙', b: '↓', br: '↘', l: '←', r: '→', tl: '↖', t: '↑', tr: '↗' };
/** Small picture for speech-bubble options (two lines instead of text) */
function bubbleIcon(kind: Bubble): SVGSVGElement {
  const svg = el('svg', { class: 'thumb', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
  if (kind === 'none') {
    el('text', { x: 50, y: 52, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 34, 'font-weight': 900, fill: '#1a1a1a', stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }, svg).textContent = t('A');
    return svg;
  }
  const b = bubbleShape(kind, 'bl', 52, 44, 36, 18, 16);
  const g = el('g', { fill: '#fff', stroke: '#1a1a1a', 'stroke-width': 3, 'stroke-linejoin': kind === 'shout' ? 'miter' : 'round' }, svg);
  el('path', { d: b.d }, g);
  b.dots.forEach(([cx, cy, r]) => el('circle', { cx, cy, r }, g));
  el('path', { d: 'M38,40 H66 M38,49 H58', stroke: '#9aa3ad', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  return svg;
}
const textBoxes = new Map<number, Control>();
const textList = h('div', { class: 'text-list' });
const addTextBtn = h('button', { type: 'button', class: 'btn', onclick: () => {
  const id = freeTextId(S().scene.texts);
  if (id === null) return;
  set(s => { s.scene.texts.push({ id, ...BLANK_TEXT }); });
  // So the added field can be typed into immediately
  requestAnimationFrame(() => {
    const box = textBoxes.get(id)?.el;
    box?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    box?.querySelector('textarea')?.focus({ preventScroll: true });
  });
} }, t('+ Add text'));
const textNote = h('p', { class: 'fine-note' });
let textKey: string | null = null;
const textSection = section('text', [
  h('p', { class: 'tab-lead' }, t('You can add up to {n} texts. Drag them around in the picture (they may overlap the stickman).', { n: TEXT_SLOTS })),
  {
    el: textList,
    sync: () => {
      const ids = S().scene.texts.map(t => t.id);
      const key = ids.join(',');
      if (key !== textKey) {
        // Re-sort only when text is added or removed (the field being typed in is reused, so the cursor does not jump)
        textKey = key;
        [...textBoxes.keys()].forEach(id => { if (!ids.includes(id)) textBoxes.delete(id); });
        ids.forEach(id => { if (!textBoxes.has(id)) textBoxes.set(id, textBox(id)); });
        textList.replaceChildren(...ids.map(id => textBoxes.get(id)!.el));
      }
      ids.forEach(id => textBoxes.get(id)!.sync());
      const full = ids.length >= TEXT_SLOTS;
      addTextBtn.toggleAttribute('disabled', full);
      textNote.textContent = full ? t('Up to {n}.', { n: TEXT_SLOTS }) : '';
    },
  },
  h('div', { class: 'row' }, addTextBtn, textNote),
]);

// -- Background (chosen together with the canvas shape in the "Save" tab)
const bgControls: Control[] = [
  segmented(t('Background'), [
    { value: 'none', label: t('Transparent') },
    { value: 'color', label: t('Solid') },
    { value: 'dots', label: t('Polka dots') },
    { value: 'rays', label: t('Focus lines') },
  ], () => S().scene.bg, v => set(s => { s.scene.bg = v; })),
  color(t('Background color'), () => S().scene.bgColor, v => set(s => { s.scene.bgColor = v; if (s.scene.bg === 'none') s.scene.bg = 'color'; }, true)),
];
bgControls.forEach(c => syncs.push(c.sync));

// -- Layers (move the selected item, change stacking order)
/** Selected layer (UI-only state; not persisted) */
let selected: string | null = null;
/** Select a layer. For a stickman layer, make that stickman the edit target */
function select(id: string | null) {
  selected = id;
  const f = id ? splitId(id).fig : -1;
  if (f >= 0) cur = f;
}
const currentOrder = () => layerOrder(S());
function reorder(id: string, how: 1 | -1 | 'front' | 'back') {
  set(s => { s.layerOrder = moveLayer(layerOrder(s), id, how); });
}
/** Move all layers of stickman i in front of / behind the other stickmen */
function reorderFigure(i: number, how: 1 | -1) {
  set(s => { s.layerOrder = moveFigure(layerOrder(s), i, how); });
}
const offsetOf = (id: string) => S().offsets[id] ?? NO_OFFSET;
function setOffset(id: string, patch: Partial<Offset>, merge = false) {
  set(s => { s.offsets[id] = { ...(s.offsets[id] ?? NO_OFFSET), ...patch }; }, merge);
}
/** Reset position, size and rotation separately */
function resetPart(id: string, what: 'pos' | 's' | 'r') {
  if (isFigurePart(id)) {
    if (what === 'pos') set(s => { const f = figureOf(s, splitId(id).fig); f.scene.x = 0; f.scene.y = 0; });
    return;
  }
  set(s => {
    const o = { ...(s.offsets[id] ?? NO_OFFSET) };
    if (what === 'pos') { o.x = 0; o.y = 0; }
    if (what === 's') o.s = 1;
    if (what === 'r') o.r = 0;
    if (JSON.stringify(o) === JSON.stringify(NO_OFFSET)) delete s.offsets[id];
    else s.offsets[id] = o;
  });
}
/** Remove the selected item (item, held item, effect or text) from the picture.
  *  For a stickman's body, head or arm, remove the whole stickman if there are 2 or more (cannot remove when there is only 1) */
function removeLayer(id: string) {
  const { fig, local } = splitId(id);
  if (isFigurePart(id)) {
    if (figCount(S()) > 1 && confirm(t('Delete stickman {who}? (You can bring it back with Undo.)', { who: figName(fig) }))) deleteFigure(fig);
    return;
  }
  const [kind, name] = local.split(':');
  set(s => {
    delete s.offsets[id];
    const f = figureOf(s, fig);
    if (kind === 'acc') { f.acc = f.acc.filter(a => a !== name); delete f.colors[local]; }
    // Keep the held item's color per hand (used for the next item held)
    else if (kind === 'held') f.held[Number(name)] = 'None';
    else if (kind === 'fx') { f.effects = f.effects.filter(e => e !== name); delete f.colors[local]; }
    else if (kind === 'text') s.scene.texts = s.scene.texts.filter(t => t.id !== Number(name));
  });
  if (selected === id) selected = null;
  refresh();
}
/** Whether the selection can be removed (a stickman's body etc. only when there are 2 or more) */
const canRemove = (id: string) => !isFigurePart(id) || figCount(S()) > 1;
const deleteBtn = () => h('button', { type: 'button', class: 'btn danger', title: t('Remove from picture (Delete)'), onclick: () => selected && removeLayer(selected) }, t('🗑 Delete'));
const resetBtn = (what: 'pos' | 's' | 'r', label: string) =>
  h('button', { type: 'button', class: 'btn', onclick: () => selected && resetPart(selected, what) }, label);
/** The set of sliders that adjust the selected layer (built separately for the bar and the tab) */
function offsetControls(withXY: boolean) {
  const sel = () => selected ?? '';
  const ctrls: Control[] = [];
  if (withXY) {
    ctrls.push(slider(t('Move horizontally'), -200, 200, 1, () => offsetOf(sel()).x, v => setOffset(sel(), { x: v }, true), ''));
    ctrls.push(slider(t('Move vertically'), -200, 200, 1, () => offsetOf(sel()).y, v => setOffset(sel(), { y: v }, true), ''));
  }
  ctrls.push(slider(t('Size'), OFFSET_LIMITS.s[0], OFFSET_LIMITS.s[1], 0.05, () => offsetOf(sel()).s, v => setOffset(sel(), { s: v }, true), '×'));
  ctrls.push(slider(t('Rotation'), -180, 180, 1, () => offsetOf(sel()).r, v => setOffset(sel(), { r: v }, true)));
  return ctrls;
}
const orderBtns = () => h('div', { class: 'row order-btns' },
  h('button', { type: 'button', class: 'btn', title: t('Send to back'), onclick: () => selected && reorder(selected, 'back') }, t('⇊ To back')),
  h('button', { type: 'button', class: 'btn', title: t('Send backward'), onclick: () => selected && reorder(selected, -1) }, t('↓ Backward')),
  h('button', { type: 'button', class: 'btn', title: t('Bring forward'), onclick: () => selected && reorder(selected, 1) }, t('↑ Forward')),
  h('button', { type: 'button', class: 'btn', title: t('Bring to front'), onclick: () => selected && reorder(selected, 'front') }, t('⇈ To front')),
);

// "Selected" bar below the preview
const selLabel = h('strong', { class: 'sel-label' });
const selHint = h('span', { class: 'sel-hint' }, t('Click an item, held item, effect or text in the picture to select it and drag it around. Drag a stickman\'s body to move the whole stickman.'));
const selSliders = offsetControls(false);
const selResetBtn = resetBtn('pos', t('Reset position'));
const selResetS = resetBtn('s', t('Reset size'));
const selResetR = resetBtn('r', t('Reset rotation'));
const selDeleteBtn = deleteBtn();
// Show only the selected item small (copy that layer from the preview and crop around it)
const selThumb = document.createElementNS(NS, 'svg') as SVGSVGElement;
selThumb.setAttribute('class', 'sel-thumb');
selThumb.setAttribute('aria-hidden', 'true');
function syncSelThumb(id: string) {
  const node = preview.querySelector(`[data-layer="${CSS.escape(id)}"]`) as SVGGraphicsElement | null;
  const pr = preview.getBoundingClientRect();
  const r = node && visibleRect(node);
  if (!node || !r || !pr.width || !lastLayout) { selThumb.style.visibility = 'hidden'; return; }
  // On-screen size -> preview coordinates (viewBox = 0 0 w h)
  const k = lastLayout.w / pr.width;
  const x = (r.left - pr.left) * k, y = (r.top - pr.top) * k, w = Math.max(1, (r.right - r.left) * k), hh = Math.max(1, (r.bottom - r.top) * k);
  const side = Math.max(w, hh) * 1.15;
  selThumb.setAttribute('viewBox', `${x + w / 2 - side / 2} ${y + hh / 2 - side / 2} ${side} ${side}`);
  const g = el('g', { color: figureOf(S(), Math.max(0, splitId(id).fig)).body.line });
  g.append(node.cloneNode(true));
  selThumb.replaceChildren(g);
  selThumb.style.visibility = '';
}
// Pack into 2 rows to keep the height down (so the height does not change whether or not something is selected, and the preview size stays put)
const selBody = h('div', { class: 'sel-body' },
  h('div', { class: 'sel-head' },
    selThumb,
    h('div', { class: 'sel-name' }, h('span', { class: 'sel-cap' }, t('Selected')), selLabel),
    orderBtns(),
    selDeleteBtn,
    h('button', { type: 'button', class: 'btn ghost sel-close', 'aria-label': t('Deselect'), title: t('Deselect (Esc)'), onclick: () => { select(null); refresh(); } }, '×')),
  // Size and rotation get one row each with their own "Reset" beside them. "Reset position" is at the right edge
  h('div', { class: 'sel-sliders' }, selSliders[0].el, selResetS, selSliders[1].el, selResetR, selResetBtn),
);
const selBar = h('div', { class: 'sel-bar card' }, selHint, selBody);
syncs.push(() => {
  // If the selected item was removed (e.g. an item was taken off), also clear the selection
  if (selected && !currentOrder().includes(selected)) selected = null;
  selHint.hidden = !!selected;
  selBody.hidden = !selected;
  if (!selected) return;
  const fig = isFigurePart(selected);
  selLabel.textContent = fig ? t('Stickman ({name})', { name: layerLabel(selected, S()) }) : layerLabel(selected, S());
  selSliders.forEach(c => { c.el.hidden = fig; if (!fig) c.sync(); });
  selResetS.hidden = selResetR.hidden = fig;
  selDeleteBtn.hidden = !canRemove(selected);
  selDeleteBtn.title = fig ? t('Delete this stickman') : t('Remove from picture (Delete)');
  selResetBtn.textContent = fig ? t('Reset stickman position') : t('Reset position');
  syncSelThumb(selected);
});

// Layers tab
const layerList = h('ol', { class: 'layer-list', 'aria-label': t('Layers (top is front)') });
const tabSliders = offsetControls(true);
const tabEditorTitle = h('h3', {});
// Slider order: horizontal/vertical (position) / size / rotation, each with its own reset beside it
const tabResetGrid = resetGrid([
  { sliders: [tabSliders[0], tabSliders[1]], btn: resetBtn('pos', t('Reset position')) },
  { sliders: [tabSliders[2]], btn: resetBtn('s', t('Reset size')) },
  { sliders: [tabSliders[3]], btn: resetBtn('r', t('Reset rotation')) },
]);
const tabDeleteBtn = deleteBtn();
const tabEditor = h('div', { class: 'layer-editor' }, tabEditorTitle, h('div', { class: 'row' }, orderBtns(), tabDeleteBtn), tabResetGrid.el);
const figNote = h('p', { class: 'hint' }, t('For a stickman\'s body, head and arms, only the stacking order can be changed. Change size and position in the Body tab, or drag in the picture.'));
function syncLayerList() {
  const order = currentOrder();
  if (selected && !order.includes(selected)) selected = null;
  const rows = [...order].reverse().map(id => {
    const i = order.indexOf(id);
    const moved = !isFigurePart(id) && JSON.stringify(offsetOf(id)) !== JSON.stringify(NO_OFFSET);
    const f = splitId(id).fig;
    return h('li', { class: 'layer-row' + (id === selected ? ' on' : '') + (isFigurePart(id) ? ' fig' : '') + (f > 0 ? ` fig-${f}` : ''), 'data-fig': f },
      h('button', { type: 'button', class: 'layer-name', 'aria-pressed': String(id === selected), onclick: () => { select(selected === id ? null : id); refresh(); } },
        isFigurePart(id) ? '🕺 ' : '', layerLabel(id, S()), moved ? h('span', { class: 'moved', title: t('Moved') }, ' ✥') : ''),
      h('button', { type: 'button', class: 'btn icon', title: t('Bring forward'), 'aria-label': t('Bring {name} forward', { name: layerLabel(id, S()) }), disabled: i === order.length - 1, onclick: () => reorder(id, 1) }, '↑'),
      h('button', { type: 'button', class: 'btn icon', title: t('Send backward'), 'aria-label': t('Send {name} backward', { name: layerLabel(id, S()) }), disabled: i === 0, onclick: () => reorder(id, -1) }, '↓'),
    );
  });
  layerList.replaceChildren(...rows);
  syncFigOrder();
  tabEditor.hidden = !selected;
  if (!selected) return;
  const fig = isFigurePart(selected);
  tabEditorTitle.textContent = t('Selected: {name}', { name: layerLabel(selected, S()) });
  figNote.hidden = !fig;
  tabResetGrid.el.hidden = fig;
  tabDeleteBtn.hidden = !canRemove(selected);
  if (!fig) tabSliders.forEach(c => c.sync());
}
// Per-stickman ordering when there are 2 or more (moves all layers of that stickman together)
const figOrderBox = h('div', { class: 'opt-group fig-order' });
let figOrderKey = '';
function syncFigOrder() {
  const n = figCount(S());
  figOrderBox.hidden = n < 2;
  // Sort by the average layer position so the frontmost stickman comes first
  const order = currentOrder();
  const pos = (i: number) => {
    const ix = order.flatMap((id, k) => (splitId(id).fig === i ? [k] : []));
    return ix.reduce((a, b) => a + b, 0) / Math.max(1, ix.length);
  };
  const figs = Array.from({ length: n }, (_, i) => i).sort((a, b) => pos(b) - pos(a));
  const key = figs.join(',') + '|' + curFig();
  if (key === figOrderKey) return;
  figOrderKey = key;
  figOrderBox.replaceChildren(
    h('h3', {}, t('Stickman order (top is front)')),
    h('ol', { class: 'layer-list' }, ...figs.map((i, k) => h('li', { class: 'layer-row fig' + (i === curFig() ? ' on' : '') },
      h('button', { type: 'button', class: 'layer-name', onclick: () => { cur = i; select(null); refresh(); } }, '🕺 ' + t('Stickman {who}', { who: figName(i) })),
      h('button', { type: 'button', class: 'btn icon', title: t('Bring forward one stickman'), 'aria-label': t('Bring {who} forward', { who: figName(i) }), disabled: k === 0, onclick: () => reorderFigure(i, 1) }, '↑'),
      h('button', { type: 'button', class: 'btn icon', title: t('Send back one stickman'), 'aria-label': t('Send {who} backward', { who: figName(i) }), disabled: k === figs.length - 1, onclick: () => reorderFigure(i, -1) }, '↓')))),
    h('p', { class: 'fine-note' }, t('Moves a stickman\'s body, head, arms, items and so on forward or backward together. Move layers one by one in the list below to interleave stickmen, e.g. for holding hands.')),
  );
}
const layerSection = section('layers', [
  figOrderBox,
  h('h3', {}, t('Layers (top is front)')),
  h('p', { class: 'hint' }, t('Click a name to select it, and use ↑↓ to change the stacking order. You can also drag the selected layer in the picture.')),
  { el: layerList, sync: syncLayerList },
  tabEditor,
  figNote,
  h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => set(s => { s.layerOrder = null; }) }, t('Reset stacking order'))),
]);

// -- My designs (keep many pictures in this browser; handy for making many pictures of the same character)
const CUR_KEY = 'stickman-generator:current-design';
let designs = loadDesigns();
/** The My design currently open (target of "Overwrite") */
let currentDesign: string | null = (() => { try { return localStorage.getItem(CUR_KEY); } catch { return null; } })();
if (currentDesign && !designs.some(d => d.id === currentDesign)) currentDesign = null;
function setCurrent(id: string | null) {
  currentDesign = id;
  try { if (id) localStorage.setItem(CUR_KEY, id); else localStorage.removeItem(CUR_KEY); } catch { /* ignore */ }
}
const designOf = (id: string | null) => designs.find(d => d.id === id);
/** Rewrite the list and save it (change nothing if saving fails) */
function commitDesigns(next: Design[], msg: string): boolean {
  if (!storeDesigns(next)) {
    toast(t('Couldn\'t save: browser storage is full. Delete designs you no longer need and try again.'), 'err');
    return false;
  }
  designs = next;
  toast(msg);
  refresh();
  return true;
}
const changedFrom = (d: Design | undefined) => !!d && JSON.stringify(d.state) !== JSON.stringify(S());
function saveAsNew() {
  if (designs.length >= MAX_DESIGNS) { toast(t('You can keep up to {n} designs. Please delete ones you no longer need.', { n: MAX_DESIGNS }), 'err'); return; }
  const d: Design = { id: newId(), name: nextName(designs), savedAt: Date.now(), state: structuredClone(S()) };
  if (commitDesigns([...designs, d], t('Saved “{name}” to My designs', { name: d.name }))) setCurrent(d.id);
  refresh();
}
function overwriteDesign(id: string, ask = true) {
  const d = designOf(id);
  if (!d) return;
  if (ask && !confirm(t('Overwrite “{name}” with the current picture?', { name: d.name }))) return;
  if (commitDesigns(designs.map(x => (x.id === id ? { ...x, savedAt: Date.now(), state: structuredClone(S()) } : x)), t('Overwrote “{name}”', { name: d.name }))) setCurrent(id);
  refresh();
}
function openDesign(id: string) {
  const d = designOf(id);
  if (!d) return;
  store.replace(d.state); // so undo can restore the picture from before opening
  setCurrent(id);
  select(null);
  cur = 0;
  toast(t('Opened “{name}” (Undo brings back the previous picture)', { name: d.name }));
}
function duplicateDesign(id: string) {
  const i = designs.findIndex(d => d.id === id);
  if (i < 0) return;
  if (designs.length >= MAX_DESIGNS) { toast(t('You can keep up to {n} designs', { n: MAX_DESIGNS }), 'err'); return; }
  const src = designs[i];
  const copy: Design = { id: newId(), name: nextName(designs, src.name.replace(/ \d+$/, '')).slice(0, NAME_MAX), savedAt: Date.now(), state: structuredClone(src.state) };
  // Insert the copy right after the original
  commitDesigns([...designs.slice(0, i + 1), copy, ...designs.slice(i + 1)], t('Created “{name}”', { name: copy.name }));
}
function deleteDesign(id: string) {
  const d = designOf(id);
  if (!d || !confirm(t('Delete “{name}”? (This can\'t be undone.)', { name: d.name }))) return;
  if (commitDesigns(designs.filter(x => x.id !== id), t('Deleted “{name}”', { name: d.name })) && currentDesign === id) setCurrent(null);
  refresh();
}
function renameDesign(id: string, name: string) {
  const d = designOf(id);
  const n = name.trim().slice(0, NAME_MAX);
  if (!d || !n || n === d.name) return;
  commitDesigns(designs.map(x => (x.id === id ? { ...x, name: n } : x)), t('Renamed to “{name}”', { name: n }));
}
/** Cmd+S / Ctrl+S: overwrite the open design (save as new if none) */
function quickSave() {
  if (designOf(currentDesign)) overwriteDesign(currentDesign!, false);
  else saveAsNew();
}

// Draw thumbnails from the saved state (once per saved timestamp)
const designThumbs = new Map<string, SVGSVGElement>();
function designThumb(d: Design): SVGSVGElement {
  const key = `${d.id}@${d.savedAt}`;
  let svg = designThumbs.get(key);
  if (!svg) {
    svg = el('svg', { class: 'design-svg', 'aria-hidden': 'true' });
    render(svg, d.state);
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    designThumbs.set(key, svg);
  }
  return svg;
}
const dateText = (t: number) => (t ? new Date(t).toLocaleString(lang(), { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const designStatus = h('p', { class: 'design-status' });
const overwriteBtn = h('button', { type: 'button', class: 'btn', title: t('Overwrite the open design with the current picture (⌘S / Ctrl+S)'), onclick: () => currentDesign && overwriteDesign(currentDesign) }, t('Overwrite'));
const designList = h('ol', { class: 'design-list', 'aria-label': t('List of my designs') });
const designEmpty = h('p', { class: 'hint' }, t('Nothing here yet. Press “+ Save as new” to add the current picture.'));
const designCount = h('span', { class: 'design-count' });
let designKey = '';
function syncDesigns() {
  const cur = designOf(currentDesign);
  const changed = changedFrom(cur);
  designStatus.replaceChildren(...(cur
    ? [t('Open: '), h('strong', {}, `「${cur.name}」`), changed ? h('span', { class: 'badge warn' }, t('Unsaved changes')) : h('span', { class: 'badge' }, t('Saved'))]
    : [t('The current picture isn\'t saved to My designs yet.')]));
  overwriteBtn.hidden = !cur;
  overwriteBtn.disabled = !changed;
  designCount.textContent = `${designs.length} / ${MAX_DESIGNS}`;
  designEmpty.hidden = designs.length > 0;
  // Re-sort only when the list changes (so a name field being typed in does not disappear)
  const key = designs.map(d => `${d.id}@${d.savedAt}:${d.name}`).join('|') + '#' + currentDesign;
  if (key === designKey) return;
  designKey = key;
  designList.replaceChildren(...designs.map((d, i) => {
    const name = h('input', { type: 'text', value: d.name, maxlength: NAME_MAX, class: 'design-name', 'aria-label': t('Name of design {n}', { n: i + 1 }) });
    name.addEventListener('change', () => renameDesign(d.id, name.value));
    name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });
    const on = d.id === currentDesign;
    const b = (label: string, fn: () => void, cls = 'btn') => h('button', { type: 'button', class: cls, onclick: fn }, label);
    return h('li', { class: 'design-card' + (on ? ' on' : '') },
      h('button', { type: 'button', class: 'design-thumb', title: t('Open “{name}”', { name: d.name }), 'aria-label': t('Open “{name}”', { name: d.name }), onclick: () => openDesign(d.id) }, designThumb(d),
        h('span', { class: 'design-no' }, String(i + 1))),
      name,
      h('div', { class: 'design-meta' }, dateText(d.savedAt), on ? h('span', { class: 'badge' }, t('Open now')) : ''),
      h('div', { class: 'design-btns' },
        b(t('Open'), () => openDesign(d.id)),
        b(t('Overwrite'), () => overwriteDesign(d.id)),
        b(t('Duplicate'), () => duplicateDesign(d.id)),
        b(t('Delete'), () => deleteDesign(d.id), 'btn danger')),
    );
  }));
}
const designsSection = section('designs', [
  h('p', { class: 'tab-lead' }, t('Keep as many pictures as you like in this browser. Handy for making a series with the same character in different poses or with different text.')),
  block('div', { class: 'opt-group' }, [
    h('h3', {}, t('Current picture')),
    designStatus,
    h('div', { class: 'row' },
      h('button', { type: 'button', class: 'btn primary', title: t('You can also save with ⌘S / Ctrl+S'), onclick: saveAsNew }, t('+ Save as new')),
      overwriteBtn),
  ]),
  h('div', { class: 'design-head' }, h('h3', {}, t('My designs')), designCount),
  designEmpty,
  { el: designList, sync: syncDesigns },
  h('p', { class: 'fine-note' }, t('My designs are stored only in this browser and are deleted if you clear browser data. Use “Export settings” to keep important ones as files too.')),
]);

// -- Stickman switcher (above the tabs; add a 2nd/3rd stickman and choose which one to edit)
function addFig(kind: AddKind) {
  if (figCount(S()) >= MAX_FIGURES) { toast(t('Up to {n} stickmen', { n: MAX_FIGURES }), 'err'); return; }
  let n: number | null = null;
  set(s => { n = addFigure(s, kind, curFig()); });
  if (n === null) return;
  cur = n;
  select(null);
  addMenu.open = false;
  toast(t('Added stickman {who} ({kind})', { who: figName(n), kind: t(ADD_LABEL[kind]) }));
  refresh();
}
function deleteFigure(i: number) {
  if (figCount(S()) <= 1) return;
  set(s => removeFigure(s, i));
  if (cur >= i && cur > 0) cur--;
  select(null);
  toast(t('Deleted stickman {who} (Undo brings it back)', { who: figName(i) }));
  refresh();
}
const figChips = h('div', { class: 'fig-chips', role: 'group', 'aria-label': t('Stickman to edit') });
const addMenu = h('details', { class: 'fig-add' },
  h('summary', { class: 'btn', title: t('Add a stickman (up to 4)') }, t('+ Add')),
  h('div', { class: 'fig-add-menu' }, ...(Object.keys(ADD_LABEL) as AddKind[]).map(k =>
    h('button', { type: 'button', class: 'btn', onclick: () => addFig(k) }, t(ADD_LABEL[k])))));
const dupFigBtn = h('button', { type: 'button', class: 'btn', title: t('Duplicate the selected stickman, with its items and colors, and place it alongside'), onclick: () => addFig('copy') }, t('Duplicate'));
const delFigBtn = h('button', { type: 'button', class: 'btn danger', title: t('Delete the selected stickman'), onclick: () => {
  if (confirm(t('Delete stickman {who}? (You can bring it back with Undo.)', { who: figName(curFig()) }))) deleteFigure(curFig());
} }, t('Delete'));
const figBar = h('div', { class: 'fig-bar' }, h('span', { class: 'fig-bar-cap' }, t('Stickmen')), figChips, addMenu, dupFigBtn, delFigBtn);
/** Small face on a switcher button (that stickman's body color and expression) */
const figFace = (f: FigureState) => thumb(thumbState(s => { s.body = structuredClone(f.body); s.face = structuredClone(f.face); }), 'face');
syncs.push(() => {
  const n = figCount(S());
  if (cur > n - 1) cur = n - 1;
  figChips.replaceChildren(...Array.from({ length: n }, (_, i) => {
    const on = i === curFig();
    return h('button', { type: 'button', class: 'chip fig-chip' + (on ? ' on' : ''), 'aria-pressed': String(on), title: t('Edit stickman {who}', { who: figName(i) }),
      onclick: () => { cur = i; if (selected && splitId(selected).fig !== i && splitId(selected).fig >= 0) select(null); refresh(); } },
      h('span', { class: 'chip-thumb' }, figFace(figureOf(S(), i)).cloneNode(true)), h('span', { class: 'chip-label' }, figName(i)));
  }));
  const full = n >= MAX_FIGURES;
  addMenu.hidden = dupFigBtn.hidden = full;
  delFigBtn.hidden = n < 2;
});

// The contents of the Save tab (format, size, etc.) are built and inserted later
const saveSection = h('section', { class: 'panel-section save-section', id: 'tab-save', role: 'tabpanel', hidden: true });
// Tabs are in three groups: the stickman itself / things to wear, hold and decorate with / finishing and saving
const TABS: { id: string; label: string; el: HTMLElement; group: number }[] = [
  { id: 'pose', label: t('Pose'), el: poseSection, group: 0 },
  { id: 'face', label: t('Face'), el: faceSection, group: 0 },
  { id: 'body', label: t('Body'), el: bodySection, group: 0 },
  { id: 'acc', label: t('Items'), el: accSection, group: 1 },
  { id: 'hands', label: t('Held items'), el: handSection, group: 1 },
  { id: 'fx', label: t('Effects'), el: fxSection, group: 1 },
  { id: 'text', label: t('Text'), el: textSection, group: 2 },
  { id: 'layers', label: t('Layers'), el: layerSection, group: 2 },
  { id: 'designs', label: t('My designs'), el: designsSection, group: 2 },
  { id: 'save', label: t('Save'), el: saveSection, group: 2 },
];
const tabBtns = TABS.map(t => h('button', { type: 'button', role: 'tab', class: 'tab', id: `tabbtn-${t.id}`, 'aria-controls': `tab-${t.id}`, onclick: () => showTab(t.id) }, t.label));
/** Lay out tabs group by group (when wrapping, never break in the middle of a group) */
const tabNavItems = [...new Set(TABS.map(t => t.group))].map(g =>
  h('div', { class: 'tab-group', role: 'presentation' }, ...tabBtns.filter((_, i) => TABS[i].group === g)));
const tabNav = h('nav', { class: 'tabs', role: 'tablist' }, ...tabNavItems);
new ResizeObserver(markTabLineStarts).observe(tabNav);
/** No divider for a group that wraps to the start of a row */
function markTabLineStarts() {
  let prevTop = NaN;
  tabNavItems.forEach(el => {
    el.classList.toggle('line-start', el.offsetTop !== prevTop);
    prevTop = el.offsetTop;
  });
}
function showTab(id: string) {
  activeTab = id;
  TABS.forEach((t, i) => {
    t.el.hidden = t.id !== id;
    tabBtns[i].classList.toggle('on', t.id === id);
    tabBtns[i].setAttribute('aria-selected', String(t.id === id));
  });
  sectionSyncs.get(id)?.forEach(f => f());
}

// -- Preview
const preview = document.createElementNS(NS, 'svg') as SVGSVGElement;
preview.classList.add('preview');
preview.setAttribute('role', 'img');
preview.setAttribute('aria-label', t('Stickman preview'));
let showJoints = true;
const jointsToggle = toggle(t('Show joint handles ●'), () => showJoints, v => { showJoints = v; refresh(); });
syncs.push(jointsToggle.sync);

// -- Canvas shape and saving (save settings are remembered in this browser)
const SAVE_KEY = 'stickman-generator:save';
const savePrefs = (() => {
  const d = { format: 'png' as Format, long: 1080, guide: false };
  try {
    const r = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return {
      format: (['png', 'webp', 'jpg', 'svg'] as Format[]).includes(r.format) ? (r.format as Format) : d.format,
      long: typeof r.long === 'number' && Number.isFinite(r.long) ? r.long : d.long,
      guide: typeof r.guide === 'boolean' ? r.guide : d.guide,
    };
  } catch { return d; }
})();
let format: Format = savePrefs.format;
/** Long side of the save size (px). The long side is kept when the shape changes, so 1920x1080 at 16:9 becomes 1080x1920 at 9:16 */
let outLong: number = savePrefs.long;
/** Show a guide for the margin (10px) in the preview (screen only; not included in the saved image) */
let showGuide: boolean = savePrefs.guide;
const storeSavePrefs = () => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ format, long: outLong, guide: showGuide })); } catch { /* ignore */ }
};
const clampPx = (v: number) => Math.max(MIN_PX, Math.min(MAX_PX, Math.round(v)));
const curShape = () => shapeOf(S().scene.size);
/** Save size (px). The whole canvas gets this size */
function outputSize(): [number, number] {
  const { rw, rh } = curShape();
  const long = clampPx(outLong);
  let w = rw >= rh ? long : Math.round((long * rw) / rh);
  let hh = rw >= rh ? Math.round((long * rh) / rw) : long;
  const short = Math.min(w, hh);
  if (short < MIN_PX) { w = Math.round((w * MIN_PX) / short); hh = Math.round((hh * MIN_PX) / short); }
  return [w, hh];
}

/** Canvas shape options (with a small rectangle showing the shape) */
const shapeIcon = (key: string) => {
  const { rw, rh } = SHAPES[key];
  const k = 22 / Math.max(rw, rh), w = rw * k, hh = rh * k;
  const svg = el('svg', { viewBox: '0 0 28 28', class: 'thumb', 'aria-hidden': 'true' });
  el('rect', { x: 14 - w / 2, y: 14 - hh / 2, width: w, height: hh, rx: 2, fill: '#fff', stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
  return svg;
};
const shapeIcons = Object.fromEntries(Object.keys(SHAPES).map(k => [k, shapeIcon(k)]));
// Canvas shape options in the "Save" tab
function shapePicker() {
  return chips(t('Canvas shape'), Object.keys(SHAPES).map(k => ({
  value: k,
  label: t(SHAPES[k].label),
  thumb: () => shapeIcons[k].cloneNode(true) as SVGSVGElement,
})), v => S().scene.size === v, v => setShape(v), 'grid-shapes');
}
/** Change the canvas shape */
function setShape(v: string) {
  if (S().scene.size === v) refresh();
  else set(s => { s.scene.size = v; });
}
const guideToggle = toggle(t('Show 10px margin guide'), () => showGuide, v => { showGuide = v; storeSavePrefs(); refresh(); });
syncs.push(guideToggle.sync);

const fmt = segmented<Format>(t('Format'), [
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
  { value: 'jpg', label: 'JPG' },
  { value: 'svg', label: 'SVG' },
], () => format, v => { format = v; storeSavePrefs(); refresh(); });

// Width and height are linked by the aspect ratio. Entering one determines the other
const pxInput = (label: string) => h('input', { type: 'number', min: MIN_PX, max: MAX_PX, step: 1, inputMode: 'numeric', class: 'px-input', 'aria-label': `${label} (px)` });
const wInput = pxInput(t('Width')), hInput = pxInput(t('Height'));
/** Derive the long side from the entered value (width or height) */
const longFrom = (v: number, isWidth: boolean) => {
  const { rw, rh } = curShape();
  const ratio = isWidth ? Math.max(1, rh / rw) : Math.max(1, rw / rh);
  return v * ratio;
};
const pxEdit = (input: HTMLInputElement, isWidth: boolean) => {
  input.addEventListener('input', () => {
    const v = Number(input.value);
    if (!Number.isFinite(v) || v <= 0) return;
    outLong = Math.round(longFrom(v, isWidth));
    storeSavePrefs();
    refresh();
  });
  // On commit (Enter / blur), clamp to the range and show that value
  input.addEventListener('change', () => {
    if (outLong !== clampPx(outLong)) toast(t('The long side must be between {min} and {max}px', { min: MIN_PX, max: MAX_PX }), 'err');
    outLong = clampPx(outLong);
    input.value = String(outputSize()[isWidth ? 0 : 1]);
    storeSavePrefs();
    refresh();
  });
};
pxEdit(wInput, true);
pxEdit(hInput, false);
const pxField = h('div', { class: 'field' },
  h('div', { class: 'field-label' }, t('Output size (width × height)')),
  h('div', { class: 'px-row' }, wInput, h('span', { 'aria-hidden': 'true' }, '×'), hInput, h('span', { class: 'px-unit' }, 'px')),
);
const sizeNote = h('div', { class: 'size-note' });
const nameInput = h('input', { type: 'text', value: 'stickman', 'aria-label': t('File name'), class: 'filename' });
const saveShape = shapePicker();
syncs.push(fmt.sync, saveShape.sync, () => {
  const transparent = S().scene.bg === 'none';
  const [ow, oh] = outputSize();
  // Do not rewrite a field being typed in (so the cursor does not jump)
  if (document.activeElement !== wInput) wInput.value = String(ow);
  if (document.activeElement !== hInput) hInput.value = String(oh);
  const limited = outLong !== clampPx(outLong);
  sizeNote.textContent = t('Saves the whole canvas at {w}×{h}px', { w: ow, h: oh })
    + (limited ? t(' (long side {min}–{max}px)', { min: MIN_PX, max: MAX_PX }) : '')
    + (format === 'svg' ? t(' · SVG stays sharp at any size')
      : format === 'jpg' && transparent ? t(' · JPG can\'t be transparent, so the background will be white')
      : transparent ? t(' · Transparent background') : '');
});

async function doDownload() {
  try {
    const blob = await toBlob(S(), format, ...outputSize());
    download(blob, `${fileBase()}.${format}`);
    toast(t('Saved as {format}', { format: format.toUpperCase() }));
  } catch (e) {
    toast(e instanceof Error ? e.message : t('Couldn\'t save'), 'err');
  }
}
async function doCopy() {
  try {
    if (!('ClipboardItem' in window)) throw new Error(t('This browser doesn\'t support copying images'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': toBlob(S(), 'png', ...outputSize()) })]);
    toast(t('Copied PNG image'));
  } catch (e) {
    toast(e instanceof Error ? e.message : t('Couldn\'t copy'), 'err');
  }
}
async function doShare() {
  const url = `${location.origin}${location.pathname}#s=${encodeState(S())}`;
  try {
    await navigator.clipboard.writeText(url);
    toast(t('Copied a link to this dress-up'));
  } catch {
    prompt(t('Copy this link'), url);
  }
}

// -- Export / import settings
const fileBase = () => (nameInput.value.trim() || 'stickman').replace(/[\\/:*?"<>|]/g, '_');
function doExportSettings() {
  download(settingsBlob(S(), { format, long: outLong }), `${fileBase()}-settings.json`);
  toast(t('Exported settings'));
}
async function importFile(file: File) {
  try {
    const { state, save } = await readSettingsFile(file);
    store.replace(state); // so undo can restore the state from before loading
    if (save?.format) format = save.format;
    if (save?.long) outLong = clampPx(save.long);
    storeSavePrefs();
    refresh();
    toast(t('Loaded “{name}” (Undo brings back the previous picture)', { name: file.name }));
  } catch (e) {
    toast(e instanceof SettingsError ? e.message : t('Couldn\'t load the file'), 'err');
  }
}
const fileInput = h('input', { type: 'file', accept: '.json,.svg,application/json,image/svg+xml', hidden: true });
fileInput.addEventListener('change', () => {
  const f = fileInput.files?.[0];
  if (f) importFile(f);
  fileInput.value = ''; // so the same file can be chosen again
});

// -- Toolbar
const undoBtn = h('button', { type: 'button', class: 'btn icon', title: t('Undo (⌘Z / Ctrl+Z)'), 'aria-label': t('Undo'), onclick: () => store.undo() }, h('span', { 'aria-hidden': 'true' }, '↶'), h('span', { class: 'lbl' }, t('Undo')));
const redoBtn = h('button', { type: 'button', class: 'btn icon', title: t('Redo (⇧⌘Z / Ctrl+Y)'), 'aria-label': t('Redo'), onclick: () => store.redo() }, h('span', { 'aria-hidden': 'true' }, '↷'), h('span', { class: 'lbl' }, t('Redo')));
syncs.push(() => { undoBtn.disabled = !store.canUndo; redoBtn.disabled = !store.canRedo; });

// License of the stickman artwork (and so of the pictures made with it). Shown in the Save tab and the footer
const CC_URL = 'https://creativecommons.org/licenses/by/4.0/';
const REPO_URL = 'https://github.com/k7a-tomohiro/stickman-generator';
const CREDIT = 'Stickman Generator by k7a-tomohiro, CC BY 4.0';
const ccLink = () => h('a', { href: CC_URL, target: '_blank', rel: 'license noopener' }, 'CC BY 4.0');

// Language switch (choosing reloads the page; the current picture is saved in the browser, so it is kept)
const langPicker = h('label', { class: 'lang-picker', title: 'Language' },
  h('span', { 'aria-hidden': 'true' }, '🌐'),
  h('select', { 'aria-label': 'Language', onchange: (e: Event) => setLang((e.target as HTMLSelectElement).value as Lang) },
    ...(Object.keys(LANGS) as Lang[]).map(l => h('option', { value: l, selected: l === lang() }, LANGS[l]))));

const iconBtn = (icon: string, label: string, props: Record<string, unknown>) =>
  h('button', { type: 'button', class: 'btn', 'aria-label': label, ...props }, h('span', { 'aria-hidden': 'true' }, icon), h('span', { class: 'lbl' }, label));

saveSection.append(
  saveShape.el, guideToggle.el, ...bgControls.map(c => c.el), fmt.el, pxField, sizeNote,
  h('div', { class: 'row' }, nameInput, h('button', { type: 'button', class: 'btn primary', onclick: doDownload }, t('Download'))),
  h('div', { class: 'row' },
    h('button', { type: 'button', class: 'btn', onclick: doCopy }, t('Copy image')),
    h('button', { type: 'button', class: 'btn', onclick: doShare }, t('Copy link')),
  ),
  h('p', { class: 'save-foot' },
    t('License'), ': ', ccLink(),
    ' — ', t('Images you make are free to use, including commercially, as long as you give credit.'),
    h('br'), t('Credit example:'), ' ', h('code', {}, CREDIT),
    h('br'), t('Your data stays in this browser.'),
  ),
);

app.append(
  h('header', { class: 'top' },
    h('div', { class: 'top-inner' },
      h('h1', {}, h('img', { class: 'logo', src: './favicon.svg', alt: '', width: 28, height: 28 }), APP_NAME),
      h('div', { class: 'top-actions' },
        iconBtn('📂', t('Import settings'), {
          title: t('Load an exported settings file (JSON) or an SVG saved from this site. You can also drag and drop it onto the page.'),
          onclick: () => fileInput.click(),
        }),
        iconBtn('💾', t('Export settings'), { title: t('Export the dress-up and save settings to a JSON file'), onclick: doExportSettings }),
        fileInput,
        langPicker,
      ),
    ),
  ),
  h('main', { class: 'layout' },
    h('div', { class: 'stage-col' },
      h('div', { class: 'stage' }, preview),
      h('div', { class: 'stage-tools' },
        h('div', { class: 'stage-btns' },
          undoBtn, redoBtn,
          h('button', { type: 'button', class: 'btn', title: t('Randomize the selected stickman\'s pose, face, items and more'), onclick: () => set(randomizeCurrent) }, t('🎲 Random')),
          h('button', { type: 'button', class: 'btn ghost', onclick: () => { if (confirm(t('Reset everything to the start?'))) store.replace(DEFAULT_STATE); } }, t('Reset')),
          // Save immediately with the current settings without opening the "Save" tab
          h('button', { type: 'button', class: 'btn primary', title: t('Save with the format and size set in the Save tab'), onclick: doDownload }, h('span', { 'aria-hidden': 'true' }, '⬇'), h('span', { class: 'lbl' }, t('Download'))),
        ),
        jointsToggle.el,
      ),
      selBar,
    ),
    h('div', { class: 'side' },
      h('div', { class: 'panel card' },
        figBar,
        tabNav,
        ...TABS.map(t => t.el),
      ),
    ),
  ),
  h('footer', { class: 'site-foot' },
    t('Stickman artwork'), ': ', ccLink(), ' · ',
    t('Code'), ': ', h('a', { href: `${REPO_URL}/blob/main/LICENSE`, target: '_blank', rel: 'noopener' }, 'Apache License 2.0'), ' · ',
    h('a', { href: REPO_URL, target: '_blank', rel: 'noopener' }, 'GitHub'),
  ),
);

/* ---------- Preview interaction ----------
   Drag a dot -> move that joint (the blue hip dot moves the whole stickman)
   Drag a stickman's body -> move the whole stickman
   Click an item, held item, effect or text -> select it, then drag to move */
type Handle = 'hip' | 'shoulder' | 'head' | 'elbow0' | 'elbow1' | 'wrist0' | 'wrist1' | 'knee0' | 'knee1' | 'foot0' | 'foot1';
let lastLayout: Layout | null = null;
type Drag =
  | { kind: 'joint'; id: Handle; pointer: number; started: boolean }
  | { kind: 'figure'; pointer: number; start: Pt; x0: number; y0: number; started: boolean }
  | { kind: 'layer'; id: string; pointer: number; start: Pt; o0: Offset; started: boolean };
let drag: Drag | null = null;

function handles(L: FigLayout): [Handle, Pt][] {
  const sk = L.skel;
  return [
    ['hip', sk.hip], ['shoulder', sk.shoulder], ['head', sk.head],
    ['elbow0', sk.arms[0][1]], ['elbow1', sk.arms[1][1]], ['wrist0', sk.arms[0][2]], ['wrist1', sk.arms[1][2]],
    ['knee0', sk.legs[0][1]], ['knee1', sk.legs[1][1]], ['foot0', sk.legs[0][2]], ['foot1', sk.legs[1][2]],
  ];
}
const toCanvas = (L: FigLayout, p: Pt): Pt => [L.ox + p[0] * L.k, L.oy + p[1] * L.k];
function svgPoint(e: { clientX: number; clientY: number }): Pt {
  const m = preview.getScreenCTM();
  if (!m) return [0, 0];
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return [p.x, p.y];
}

function drawHandles(L: Layout) {
  if (!showJoints) return;
  // Show the dots only on the stickman currently being edited (other stickmen can be selected by clicking their body)
  const g = el('g', { class: 'handles' }, preview);
  const r = Math.max(5, Math.min(L.w, L.h) * 0.015);
  const FL = L.figs[curFig()] ?? L;
  handles(FL).forEach(([id, p]) => {
    const [x, y] = toCanvas(FL, p);
    const c = el('circle', { cx: x, cy: y, r: id === 'hip' ? r * 1.3 : r, class: `handle h-${id.replace(/\d/, '')}`, 'data-id': id }, g);
    const t = document.createElementNS(NS, 'title');
    t.textContent = HANDLE_LABEL[id];
    c.append(t);
  });
}
const HANDLE_LABEL: Record<Handle, string> = {
  hip: t('Hip (drag to move the whole stickman)'), shoulder: t('Shoulders (torso tilt)'), head: t('Head (neck tilt)'),
  elbow0: t('Left elbow'), elbow1: t('Right elbow'), wrist0: t('Left hand'), wrist1: t('Right hand'), knee0: t('Left knee'), knee1: t('Right knee'), foot0: t('Left foot'), foot1: t('Right foot'),
};

/** Draw a dotted frame around the selected layer (not included in the saved image) */
/** Extent of the visible part (screen coordinates). Shadows and patterns inside a clip would be measured including their overflow, so they are not counted */
function visibleRect(node: Element): { left: number; top: number; right: number; bottom: number } | null {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  node.querySelectorAll('path, circle, ellipse, rect, line, polyline, polygon, text').forEach(e => {
    if (e.closest('clipPath, [data-clip]')) return;
    const q = e.getBoundingClientRect();
    if (!q.width && !q.height) return;
    l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
  });
  if (l === Infinity) {
    const q = node.getBoundingClientRect();
    return q.width || q.height ? q : null;
  }
  return { left: l, top: t, right: r, bottom: b };
}

function drawSelection() {
  if (!selected) return;
  const node = preview.querySelector(`[data-layer="${CSS.escape(selected)}"]`);
  if (!node) return;
  const r = visibleRect(node);
  if (!r) return;
  const [x1, y1] = svgPoint({ clientX: r.left, clientY: r.top });
  const [x2, y2] = svgPoint({ clientX: r.right, clientY: r.bottom });
  const pad = 4;
  el('rect', { x: x1 - pad, y: y1 - pad, width: x2 - x1 + pad * 2, height: y2 - y1 + pad * 2, rx: 4, class: 'sel-box' }, preview);
}

/** Margin guide. Dotted line 10px inside at the save size; the outside is lightly tinted (preview only) */
function drawGuide(L: Layout) {
  if (!showGuide) return;
  const m = (10 * L.w) / outputSize()[0];
  const g = el('g', { class: 'safe-guide', 'aria-hidden': 'true' }, preview);
  el('path', { d: `M0,0H${L.w}V${L.h}H0Z M${m},${m}V${L.h - m}H${L.w - m}V${m}Z`, 'fill-rule': 'evenodd', class: 'safe-band' }, g);
  el('rect', { x: m, y: m, width: L.w - 2 * m, height: L.h - 2 * m, class: 'safe-line' }, g);
}

const clampPos = (v: number) => Math.max(-POS_LIMIT, Math.min(POS_LIMIT, Math.round(v * 10) / 10));
const clampOff = (v: number, lim: number) => Math.max(-lim, Math.min(lim, Math.round(v * 10) / 10));

preview.addEventListener('pointerdown', e => {
  if (!lastLayout) return;
  const t = e.target as Element;
  const handle = t.closest?.('[data-id]')?.getAttribute('data-id') as Handle | null;
  const lid = t.closest?.('[data-layer]')?.getAttribute('data-layer') ?? null;
  const start = svgPoint(e);
  if (handle && handle !== 'hip') {
    drag = { kind: 'joint', id: handle, pointer: e.pointerId, started: false };
  } else if (handle === 'hip' || (lid && isFigurePart(lid))) {
    // Clicking a body selects that stickman (the other tabs then edit that stickman too)
    select(handle === 'hip' ? curId('fig:body') : lid);
    const f = F();
    drag = { kind: 'figure', pointer: e.pointerId, start, x0: f.scene.x, y0: f.scene.y, started: false };
  } else if (lid) {
    select(lid);
    drag = { kind: 'layer', id: lid, pointer: e.pointerId, start, o0: { ...(S().offsets[lid] ?? NO_OFFSET) }, started: false };
  } else {
    select(null);
    refresh();
    return;
  }
  e.preventDefault();
  preview.setPointerCapture(e.pointerId);
  preview.classList.add('dragging');
  refresh();
});
preview.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pointer || !lastLayout) return;
  const L = lastLayout, cp = svgPoint(e), d = drag;
  // On the first move, create an undo boundary and group the changes during the drag into one step (not created by merely selecting with a click)
  const merge = d.started ? true : 'start';
  d.started = true;
  if (d.kind === 'figure') {
    setF(f => {
      f.scene.x = clampPos(d.x0 + ((cp[0] - d.start[0]) / L.w) * 100);
      f.scene.y = clampPos(d.y0 + ((cp[1] - d.start[1]) / L.h) * 100);
    }, merge);
    return;
  }
  if (d.kind === 'layer') {
    const unit = layerUnit(L, d.id);
    set(s => {
      s.offsets[d.id] = {
        ...d.o0,
        x: clampOff(d.o0.x + (cp[0] - d.start[0]) / unit, OFFSET_LIMITS.x),
        y: clampOff(d.o0.y + (cp[1] - d.start[1]) / unit, OFFSET_LIMITS.y),
      };
    }, merge);
    return;
  }
  const FL = L.figs[curFig()] ?? L;
  const f: Pt = [(cp[0] - FL.ox) / FL.k, (cp[1] - FL.oy) / FL.k]; // stickman coordinates
  const sk = FL.skel;
  setF(s => {
    const p = s.pose;
    const n = Number(d.id.slice(-1)) as 0 | 1;
    switch (d.id) {
      case 'shoulder': p.torso = Math.max(-90, Math.min(90, wrap(180 - angleOf(sk.hip, f)))); break;
      case 'head': p.head = Math.max(-60, Math.min(60, wrap(180 - p.torso - angleOf(sk.shoulder, f)))); break;
      case 'elbow0': case 'elbow1': p.arms[n] = [wrap(angleOf(sk.shoulder, f)), p.arms[n][1]]; break;
      case 'wrist0': case 'wrist1': p.arms[n] = [p.arms[n][0], wrap(angleOf(sk.arms[n][1], f) - p.arms[n][0])]; break;
      case 'knee0': case 'knee1': p.legs[n] = [wrap(angleOf(sk.hip, f)), p.legs[n][1]]; break;
      case 'foot0': case 'foot1': p.legs[n] = [p.legs[n][0], wrap(angleOf(sk.legs[n][1], f) - p.legs[n][0])]; break;
    }
  }, merge);
});
const endDrag = (e: PointerEvent) => {
  if (!drag || e.pointerId !== drag.pointer) return;
  drag = null;
  preview.classList.remove('dragging');
};
preview.addEventListener('pointerup', endDrag);
preview.addEventListener('pointercancel', endDrag);

/* ---------- Randomize ---------- */
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
/** Randomize only the stickman currently being edited (other stickmen, text and background stay as they are) */
function randomizeCurrent(st: State) {
  const i = curFig();
  randomize(figureOf(st, i));
  clearFigureLayers(st, i);
}
function randomize(s: FigureState) {
  const poseName = pick(Object.keys(POSES));
  s.pose = { ...structuredClone(STAND), ...structuredClone(POSES[poseName].pose) };
  s.hands = [...(POSES[poseName].hands ?? ['Round', 'Round'])];
  s.face.expr = pick(Object.keys(FACES).filter(f => f !== 'None'));
  s.acc = [];
  const chance: Record<string, number> = { hat: 0.55, hair: 0.35, face: 0.25, body: 0.3 };
  ACC_CATS.forEach(c => {
    if (Math.random() < chance[c.id]) s.acc.push(pick(Object.keys(ACCESSORIES).filter(k => ACCESSORIES[k].cat === c.id)));
  });
  const colors = ['#ff5c5c', '#ff7a59', '#ffb400', '#3fb27f', '#2bb3c0', '#4a7bd0', '#8a5cd0', '#ff5c8a'];
  ACC_CATS.forEach(c => { s.accColors[c.id] = pick(colors); });
  s.held = ['None', Math.random() < 0.4 ? pick(Object.keys(HELD).filter(k => k !== 'None')) : 'None'];
  s.heldColor = pick(colors);
  s.effects = Math.random() < 0.45 ? [pick(Object.keys(EFFECTS))] : [];
  s.colors = {};
}

/* ---------- Redraw ---------- */
let saveTimer = 0;
let frame = 0;
function refresh() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    lastLayout = render(preview, S());
    preview.removeAttribute('width');
    preview.removeAttribute('height');
    // Preview frame = canvas shape (the checkerboard area is exactly what gets saved)
    preview.style.aspectRatio = `${lastLayout.w} / ${lastLayout.h}`;
    preview.style.setProperty('--ar', String(lastLayout.w / lastLayout.h));
    drawSelection();
    drawGuide(lastLayout);
    drawHandles(lastLayout);
    syncs.forEach(f => f());
    sectionSyncs.get(activeTab)?.forEach(f => f());
  });
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S())); } catch { /* ignore overflow etc. */ }
  }, 300);
}
store.subscribe(refresh);
// Save just before closing / reloading, without waiting for the debounce
addEventListener('pagehide', () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S())); } catch { /* ignore */ }
});

// Load a file when it is dropped onto the page
let dragDepth = 0;
const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
addEventListener('dragenter', e => { if (hasFiles(e)) { dragDepth++; document.body.dataset.dropHint = t('Drop a file here to load its settings'); document.body.classList.add('drop-ready'); } });
addEventListener('dragleave', e => { if (hasFiles(e) && --dragDepth <= 0) { dragDepth = 0; document.body.classList.remove('drop-ready'); } });
addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', e => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  dragDepth = 0;
  document.body.classList.remove('drop-ready');
  const f = e.dataTransfer?.files[0];
  if (f) importFile(f);
});

document.addEventListener('keydown', e => {
  const tag = (e.target as HTMLElement).tagName;
  // Cmd+S / Ctrl+S: save to My designs (works even while typing in text)
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); quickSave(); return; }
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'Escape' && selected) { select(null); refresh(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selected && !isFigurePart(selected)) { e.preventDefault(); removeLayer(selected); return; }
  const arrow = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
  if (arrow && selected && tag !== 'BUTTON') {
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    const id = selected;
    if (isFigurePart(id)) set(st => { const f = figureOf(st, splitId(id).fig); f.scene.x = clampPos(f.scene.x + arrow[0] * step * 0.5); f.scene.y = clampPos(f.scene.y + arrow[1] * step * 0.5); }, true);
    else set(st => {
      const o = st.offsets[id] ?? NO_OFFSET;
      st.offsets[id] = { ...o, x: clampOff(o.x + arrow[0] * step, OFFSET_LIMITS.x), y: clampOff(o.y + arrow[1] * step, OFFSET_LIMITS.y) };
    }, true);
    return;
  }
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? store.redo() : store.undo(); }
  else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); store.redo(); }
});

// Dev only: opening with e.g. #tab=acc starts from that tab. &demo=bubbles loads a sample picture (for visual checks; not included in the build)
if (import.meta.env.DEV && location.hash.startsWith('#tab=')) {
  const q = new URLSearchParams(location.hash.slice(1));
  activeTab = q.get('tab') ?? activeTab;
  const demo = q.get('demo');
  if (demo) import('./demo').then(m => m.runDemo(demo, { store, outputSize, saveAsNew, guide: v => { showGuide = v; refresh(); } }));
}
showTab(activeTab);
refresh();

// Dev only: expose state to the console
if (import.meta.env.DEV) Object.assign(window, { store, layout });
