import { t } from './i18n';
// Small UI components. Each component has a sync() that matches its look to the state

export type Sync = () => void;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  ...children: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    else if (k in e && typeof v !== 'string') (e as unknown as Record<string, unknown>)[k] = v;
    else e.setAttribute(k, String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}

export interface Control {
  el: HTMLElement;
  sync: Sync;
}

export function field(label: string, ...body: (Node | string)[]) {
  return h('div', { class: 'field' }, h('div', { class: 'field-label' }, label), ...body);
}

export function segmented<T extends string>(label: string, options: { value: T; label: string }[], get: () => T, set: (v: T) => void): Control {
  const btns = options.map(o => {
    const b = h('button', { type: 'button', class: 'seg-btn', onclick: () => set(o.value) }, o.label);
    return { b, v: o.value };
  });
  const el = field(label, h('div', { class: 'seg', role: 'group', 'aria-label': label }, ...btns.map(x => x.b)));
  return {
    el,
    sync: () => btns.forEach(({ b, v }) => {
      const on = get() === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    }),
  };
}

export function slider(label: string, min: number, max: number, step: number, get: () => number, set: (v: number) => void, unit = '°', enabled?: () => boolean): Control {
  const input = h('input', { type: 'range', min, max, step, 'aria-label': label });
  const out = h('output', { class: 'slider-val' });
  input.addEventListener('input', () => set(Number(input.value)));
  // Double-click to reset to 0 (does nothing for sliders whose range does not include 0)
  input.addEventListener('dblclick', () => { if (min <= 0 && max >= 0) set(0); });
  const el = h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, label), input, out);
  return {
    el,
    sync: () => {
      const v = get();
      if (Number(input.value) !== v) input.value = String(v);
      if (enabled) {
        input.disabled = !enabled();
        el.classList.toggle('disabled', input.disabled);
      }
      out.textContent = `${Number.isInteger(v) ? v : v.toFixed(step >= 0.1 ? 1 : 2)}${unit}`;
    },
  };
}

export const SWATCHES = ['#1a1a1a', '#ffffff', '#ff5c5c', '#ff7a59', '#ffb400', '#ffd23f', '#3fb27f', '#2bb3c0', '#4a7bd0', '#8a5cd0', '#ff5c8a', '#8b5a3c', '#ffb8c8', '#fff6d8', '#dff3ff', '#9aa3ad'];

export function color(label: string, get: () => string, set: (v: string) => void, swatches = SWATCHES): Control {
  const input = h('input', { type: 'color', 'aria-label': t('{label} (custom)', { label }) });
  input.addEventListener('input', () => set(input.value));
  const sw = swatches.map(c => {
    const b = h('button', { type: 'button', class: 'swatch', title: c, 'aria-label': c, onclick: () => set(c) });
    b.style.background = c;
    return { b, c };
  });
  const el = field(label, h('div', { class: 'swatches' }, ...sw.map(x => x.b), input));
  return {
    el,
    sync: () => {
      const v = get().toLowerCase();
      if (input.value !== v) input.value = v;
      sw.forEach(({ b, c }) => b.classList.toggle('on', c === v));
    },
  };
}

export function toggle(label: string, get: () => boolean, set: (v: boolean) => void): Control {
  const input = h('input', { type: 'checkbox' });
  input.addEventListener('change', () => set(input.checked));
  const el = h('label', { class: 'toggle' }, input, h('span', {}, label));
  return { el, sync: () => { input.checked = get(); } };
}

export interface ChipOpt {
  value: string;
  label: string;
  thumb?: () => SVGSVGElement;
}

/** A list of choices (with thumbnails). When thumbs is true, thumbnails are redrawn on every sync */
export function chips(label: string | null, options: ChipOpt[], isOn: (v: string) => boolean, click: (v: string) => void, cls = ''): Control {
  const items = options.map(o => {
    const slot = h('span', { class: 'chip-thumb' });
    const b = h('button', { type: 'button', class: 'chip' + (o.thumb ? ' has-thumb' : ''), onclick: () => click(o.value), title: o.label }, o.thumb ? slot : '', h('span', { class: 'chip-label' }, o.label));
    return { b, o, slot };
  });
  const grid = h('div', { class: 'chips ' + cls }, ...items.map(x => x.b));
  const el = label ? field(label, grid) : grid;
  return {
    el,
    sync: () => items.forEach(({ b, o, slot }) => {
      const on = isOn(o.value);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      if (o.thumb) { const t = o.thumb(); if (slot.firstChild !== t) slot.replaceChildren(t); }
    }),
  };
}

export function toast(msg: string, kind: 'ok' | 'err' = 'ok') {
  document.querySelectorAll('.toast').forEach(old => old.remove()); // remove the previous notification so they do not overlap
  const t = h('div', { class: `toast ${kind}`, role: kind === 'err' ? 'alert' : 'status' }, msg);
  document.body.append(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2200);
}
