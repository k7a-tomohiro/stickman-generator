import { t } from './i18n';
// My Designs: keep many pictures in this browser (localStorage)
//   Only the state JSON is kept (thumbnails are drawn with render() when opened, so they take no storage)
//   When loading, normalize() validates types and ranges, as with other saved data
import { normalize, type State } from './state';

export interface Design {
  id: string;
  name: string;
  /** Time of saving (overwriting) in milliseconds */
  savedAt: number;
  state: State;
}

const KEY = 'stickman-generator:designs';
export const MAX_DESIGNS = 200;
export const NAME_MAX = 40;

export function loadDesigns(): Design[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>();
    return raw.slice(0, MAX_DESIGNS).flatMap((v): Design[] => {
      if (!v || typeof v !== 'object') return [];
      const d = v as Record<string, unknown>;
      const id = typeof d.id === 'string' && d.id.length <= 40 && !seen.has(d.id) ? d.id : newId();
      seen.add(id);
      return [{
        id,
        name: typeof d.name === 'string' ? d.name.slice(0, NAME_MAX) : t('Design'),
        savedAt: typeof d.savedAt === 'number' && Number.isFinite(d.savedAt) ? d.savedAt : 0,
        state: normalize(d.state),
      }];
    });
  } catch {
    return [];
  }
}

/** true if saved (false if it could not be saved, e.g. storage is full) */
export function storeDesigns(list: Design[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** A name with an unused number, like "Design 3". When base is given (duplicate), starts from "name 2" */
export function nextName(list: Design[], base?: string): string {
  for (let i = base ? 2 : list.length + 1; ; i++) {
    const n = `${base ?? t('Design')} ${i}`;
    if (!list.some(d => d.name === n)) return n;
  }
}
