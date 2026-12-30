import { t } from './i18n';
// Layers: the unit of stacking order in the picture
//   A figure is split into three: "body (torso, legs)", "head and face", "arms and hands"; items, held items, effects and text are one layer each
//   ID forms: fig:body / fig:head / fig:arms / acc:<name> / held:0 / held:1 / fx:<name> / text:0-9
//   Figures from the second on get the index in front (1/fig:body, 1/acc:<name>, etc.; fid / splitId in state.ts)
import { ACCESSORIES, type Layer as AccLayer } from './parts';
import { fid, figCount, figureOf, headFirst, splitId, type FigureState, type State } from './state';

export type LayerId = string;

/** The figure itself (cannot be moved; only its order can be changed) */
export const isFigurePart = (id: LayerId) => splitId(id).local.startsWith('fig:');

/** A label like "2nd figure" (index 0 = 1st figure) */
export const figName = (i: number) => t('#{n}', { n: i + 1 });

export function layerLabel(id: LayerId, s: State): string {
  const { fig, local } = splitId(id);
  // When there are two or more figures, prefix which figure it belongs to
  const who = fig >= 0 && figCount(s) > 1 ? t('{who} · ', { who: figName(fig) }) : '';
  const f = figureOf(s, fig);
  if (local === 'fig:body') return who + t('Body (torso, legs)');
  if (local === 'fig:head') return who + t('Head & face');
  if (local === 'fig:arms') return who + t('Arms & hands');
  const [kind, name] = local.split(':');
  if (kind === 'text') {
    const k = s.scene.texts.findIndex(t => t.id === Number(name));
    return t('Text {n} “{text}”', { n: k + 1, text: (s.scene.texts[k]?.text ?? '').split('\n')[0].slice(0, 10) });
  }
  if (kind === 'acc') return who + t(ACCESSORIES[name]?.label ?? name);
  if (kind === 'held') return who + t(name === '0' ? 'Left hand: {item}' : 'Right hand: {item}', { item: t(f.held[Number(name)]) });
  if (kind === 'fx') return who + t('Effect: {name}', { name: t(name) });
  return id;
}

/** Decide the initial order from the items' original stacking (layer in parts.ts) */
function accLayerOf(name: string): AccLayer {
  return ACCESSORIES[name]?.parts[0]?.layer ?? 'front';
}

/** Order one figure's layers in the initial order (back -> front) (IDs within the figure) */
export function figureOrder(f: FigureState): LayerId[] {
  const acc = f.acc.filter(a => ACCESSORIES[a]);
  const accOf = (l: AccLayer) => acc.filter(a => accLayerOf(a) === l).map(a => `acc:${a}`);
  const held = [0, 1].filter(i => f.held[i] && f.held[i] !== 'None').map(i => `held:${i}`);
  const head = [...accOf('back'), 'fig:head', ...accOf('front')];
  // Large-head proportions (2.5 and 3 heads tall) draw the head first so the hands can be in front of the face
  const body = [...accOf('hip'), 'fig:body', ...accOf('neck'), 'fig:arms'];
  const fx = f.effects.map(e => `fx:${e}`);
  // Held items go in front of arms and head (it looks unnatural if they are hidden behind limbs)
  return [...accOf('behind'), ...(headFirst(f.body) ? [...head, ...body] : [...body, ...head]), ...held, ...fx];
}

/** Order the layers currently in the picture in the initial order (back -> front).
 *  One block per stickman, later stickmen in front; text is frontmost */
export function defaultOrder(s: State): LayerId[] {
  const figs = Array.from({ length: figCount(s) }, (_, i) => figureOrder(figureOf(s, i)).map(id => fid(i, id)));
  const text = s.scene.texts.flatMap(t => (t.text.trim() ? [`text:${t.id}`] : []));
  return [...figs.flat(), ...text];
}

/**
 * Actual drawing order (back -> front).
 * Uses the user's order (s.layerOrder) if present; layers added later are inserted
 * right behind the layer that precedes them in the default order (or at the very back if none)
 */
export function layerOrder(s: State): LayerId[] {
  const def = defaultOrder(s);
  if (!s.layerOrder) return def;
  const present = new Set(def);
  const out = s.layerOrder.filter(id => present.has(id));
  const seen = new Set(out);
  def.forEach((id, i) => {
    if (seen.has(id)) return;
    let at = 0;
    for (let j = i - 1; j >= 0; j--) {
      const k = out.indexOf(def[j]);
      if (k >= 0) { at = k + 1; break; }
    }
    out.splice(at, 0, id);
    seen.add(id);
  });
  return out;
}

/** Move a layer one step forward (+1) / back (-1). To move it all the way, 'front' / 'back' */
export function moveLayer(order: LayerId[], id: LayerId, how: 1 | -1 | 'front' | 'back'): LayerId[] {
  const out = order.filter(x => x !== id);
  const i = order.indexOf(id);
  if (i < 0) return order;
  const at = how === 'front' ? out.length : how === 'back' ? 0 : Math.max(0, Math.min(out.length, i + how));
  out.splice(at, 0, id);
  return out;
}

/** Move all layers of figure fig forward (+1) / back (-1) by one other figure.
 *  Even when layers are interleaved with other stickmen, the order among one stickman's own layers is kept. Text stays frontmost */
export function moveFigure(order: LayerId[], fig: number, how: 1 | -1): LayerId[] {
  const mine = order.filter(id => splitId(id).fig === fig);
  const rest = order.filter(id => splitId(id).fig !== fig);
  if (!mine.length) return order;
  // Sort the other figures from back to front by their current stacking (average layer position)
  const pos = (f: number) => {
    const ix = order.flatMap((id, i) => (splitId(id).fig === f ? [i] : []));
    return ix.reduce((a, b) => a + b, 0) / ix.length;
  };
  const others = [...new Set(rest.map(id => splitId(id).fig).filter(f => f >= 0))].sort((a, b) => pos(a) - pos(b));
  const me = pos(fig);
  const target = how === 1 ? others.find(f => pos(f) > me) : [...others].reverse().find(f => pos(f) < me);
  if (target === undefined) return order;
  const ti = rest.flatMap((id, i) => (splitId(id).fig === target ? [i] : []));
  const at = how === 1 ? ti[ti.length - 1] + 1 : ti[0];
  return [...rest.slice(0, at), ...mine, ...rest.slice(at)];
}
