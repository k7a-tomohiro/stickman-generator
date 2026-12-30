// Dev only: sample pictures for checking the look (loaded from main.ts only for #tab=...&demo=name; not included in the build)
import { toBlob } from './export';
import { layerAnchor, layout } from './figure';
import { addFigure } from './figures';
import { BLANK_TEXT, DEFAULT_STATE, POSES, STAND, normalize, type FigureState, type State, type Store, type TextItem } from './state';

const T = (id: number, p: Partial<TextItem>): TextItem => ({ ...BLANK_TEXT, id, ...p });

/** Apply a pose to figure f */
const poseOf = (f: FigureState, name: string) => {
  f.pose = { ...structuredClone(STAND), ...structuredClone(POSES[name].pose) };
  if (POSES[name].hands) f.hands = [...POSES[name].hands!];
};

const DEMOS: Record<string, () => State> = {
  // family: the sender (with a face) + a faceless partner + a child (0.8x)
  family: () => {
    const s = normalize({ ...structuredClone(DEFAULT_STATE), scene: { ...DEFAULT_STATE.scene, size: '1:1', texts: [T(0, { text: 'Welcome back!', size: 44 })] } });
    poseOf(s, 'Wave');
    addFigure(s, 'partner', 0);
    const p = s.figures[0];
    p.held = ['Shopping bag', 'None'];
    p.colors = { 'held:0': '#3fb27f' };
    addFigure(s, 'child', 0);
    const c = s.figures[1];
    poseOf(c, 'Hooray');
    c.face.expr = 'Smile';
    c.effects = ['Music notes'];
    // The child goes between the sender and the partner
    s.scene.zoom = p.scene.zoom = 0.7; c.scene.zoom = 0.56;
    s.scene.x = -28; p.scene.x = 28; c.scene.x = 0;
    s.acc = ['cap'];
    return normalize(s);
  },
  // fxbody: compare whole-body effects (circle, cross, focus lines, applause, speed lines) at 2.5 and 5 heads tall (#tab=fx&demo=fxbody:circle)
  fxbody: () => {
    const s = normalize({ ...structuredClone(DEFAULT_STATE), scene: { ...DEFAULT_STATE.scene, size: '16:9', texts: [] } });
    addFigure(s, 'copy', 0);
    s.figures[0].body.heads = 5;
    s.scene.x = -22; s.figures[0].scene.x = 22;
    return s;
  },

  bubbles: () => normalize({
    ...structuredClone(DEFAULT_STATE),
    scene: {
      ...DEFAULT_STATE.scene, size: '16:9', bg: 'color', bgColor: '#fff6d8', x: -8,
      texts: [
        T(0, { text: 'Round bubble', bubble: 'round', tail: 'tr', size: 30 }),
        T(1, { text: 'Square\nbubble', bubble: 'rect', tail: 'bl', size: 26, font: 'gothic', outlineW: 0 }),
        T(2, { text: 'Hmm...', bubble: 'think', tail: 'bl', size: 28, font: 'hand', outlineW: 0 }),
        T(3, { text: 'BOOM!!', bubble: 'shout', tail: 'b', size: 40, color: '#ff5c5c', bubbleFill: '#ffd23f', outline: '#1a1a1a', outlineW: 14 }),
        T(4, { text: 'Serif text', size: 36, font: 'mincho', outline: '#4a7bd0', outlineW: 28, color: '#ffffff' }),
      ],
    },
  }),
  tails: () => normalize({
    ...structuredClone(DEFAULT_STATE),
    face: { ...DEFAULT_STATE.face, expr: 'None' },
    scene: {
      ...DEFAULT_STATE.scene, size: '16:9', shadow: false, zoom: 0.4, y: 40,
      texts: (['bl', 'b', 'br', 'l', 'r', 'tl', 't', 'tr', 'none'] as const).map((tail, i) => T(i, { text: tail, bubble: (['round', 'rect', 'think', 'shout'] as const)[i % 4], tail, size: 22, outlineW: 0 })),
    },
  }),
};

export interface DemoHooks { store: Store; outputSize: () => [number, number]; saveAsNew: () => void; guide: (v: boolean) => void }

export async function runDemo(name: string, { store, outputSize: size, saveAsNew, guide }: DemoHooks) {
  const [base0, extra] = name.split('+');
  // name:argument (fxbody:circle -> apply "circle" to both figures; a pose from POSES can follow after ",")
  const [base, arg] = base0.split(':');
  // designs: put four pictures with different faces and text into My Designs
  if (base === 'designs') {
    ['Smile', 'Cry', 'Angry', 'Happy'].forEach((expr, i) => {
      store.replace(normalize({ ...structuredClone(DEFAULT_STATE), face: { ...DEFAULT_STATE.face, expr }, scene: { ...DEFAULT_STATE.scene, size: i === 3 ? '16:9' : '1:1', texts: [T(0, { text: ['Thank you', 'Sorry', 'Grr', 'Yay!'][i], bubble: i === 1 ? 'round' : 'none' })] } }));
      saveAsNew();
    });
    store.update(s => { s.face.expr = 'Smile'; });
  }
  if (DEMOS[base]) store.replace(DEMOS[base]());
  if (base === 'fxbody' && arg) {
    const [fx, pose] = arg.split(',');
    store.update(s => [s, ...s.figures].forEach(f => { f.effects = [fx]; if (pose && POSES[pose]) poseOf(f, pose); }));
  }
  // bubbles: place at fixed positions. tails: arrange the texts in a 5 x 2 grid
  const spots: Record<string, [number, number][]> = {
    bubbles: [[0.74, 0.2], [0.17, 0.2], [0.78, 0.55], [0.2, 0.62], [0.72, 0.88]],
  };
  if (spots[base]) {
    const L = layout(store.state);
    store.update(s => s.scene.texts.forEach((t, i) => {
      const a = layerAnchor(L, s, `text:${t.id}`)!, [x, y] = spots[base][i];
      s.offsets[`text:${t.id}`] = { x: L.w * x - a[0], y: L.h * y - a[1], s: 1, r: 0 };
    }));
  }
  if (base === 'tails') {
    const L = layout(store.state);
    store.update(s => s.scene.texts.forEach((t, i) => {
      const a = layerAnchor(L, s, `text:${t.id}`)!;
      s.offsets[`text:${t.id}`] = { x: L.w * (0.12 + (i % 5) * 0.19) - a[0], y: L.h * (i < 5 ? 0.25 : 0.68) - a[1], s: 1, r: 0 };
    }));
  }
  if (extra === 'guide') guide(true);
  // +png: overlay the exported PNG image at the top left of the page (to check how the export looks)
  if (extra === 'png') {
    const blob = await toBlob(store.state, 'png', ...size());
    const img = document.createElement('img');
    img.src = URL.createObjectURL(blob);
    img.style.cssText = 'position:fixed;left:0;top:0;width:50%;z-index:999;outline:3px solid red;background:#ccc';
    document.body.append(img);
  }
}
