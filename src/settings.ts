// Exporting and importing settings files
//   Export: a JSON file (dress-up state + save settings)
//   Import: that JSON, a state-only JSON, or an SVG saved on this site (settings are embedded in it)
import type { Format } from './export';
import { APP_NAME, t } from './i18n';
import { normalize, type State } from './state';

export const APP_ID = 'stickman-generator';
export const FILE_VERSION = 1;
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export interface SavePrefs {
  format: Format;
  long: number;
}

export interface SettingsFile {
  app: typeof APP_ID;
  version: number;
  savedAt: string;
  state: State;
  save?: SavePrefs;
}

export function makeSettings(state: State, save?: SavePrefs): SettingsFile {
  return { app: APP_ID, version: FILE_VERSION, savedAt: new Date().toISOString(), state, ...(save ? { save } : {}) };
}

export function settingsBlob(state: State, save: SavePrefs) {
  return new Blob([JSON.stringify(makeSettings(state, save), null, 2) + '\n'], { type: 'application/json' });
}

/** String to embed in an SVG (save settings are not included) */
export function settingsForSvg(state: State) {
  return JSON.stringify(makeSettings(state));
}

export class SettingsError extends Error {}

/** Read settings from a file. The content is validated by normalize() (types and ranges) before use */
export async function readSettingsFile(file: File): Promise<{ state: State; save?: Partial<SavePrefs> }> {
  if (file.size > MAX_FILE_BYTES) throw new SettingsError(t('The file is too large (max 2MB)'));
  const text = await file.text();
  const isSvg = /\.svg$/i.test(file.name) || file.type === 'image/svg+xml' || /^\s*(<\?xml|<svg)/.test(text);
  const data = isSvg ? fromSvg(text) : parseJson(text);
  return fromData(data);
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new SettingsError(t('Couldn\'t read the file as JSON'));
  }
}

function fromSvg(text: string): unknown {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw new SettingsError(t('Couldn\'t read the file as SVG'));
  const meta = doc.getElementById(APP_ID);
  if (!meta?.textContent) throw new SettingsError(t('This SVG has no settings in it (choose an SVG saved from this site)'));
  return parseJson(meta.textContent);
}

function fromData(data: unknown): { state: State; save?: Partial<SavePrefs> } {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new SettingsError(t('This isn\'t a valid settings file'));
  const d = data as Record<string, unknown>;
  // This site's settings file
  if (d.app === APP_ID) {
    if (typeof d.version === 'number' && d.version > FILE_VERSION) throw new SettingsError(t('These settings were made with a newer version of the site. Reload the page and try again.'));
    return { state: normalize(d.state), save: readSave(d.save) };
  }
  // State-only JSON (e.g. extracted with developer tools). Reject it if it has no recognizable field
  const known = ['body', 'pose', 'face', 'hands', 'acc', 'held', 'effects', 'scene'];
  if (!known.some(k => k in d)) throw new SettingsError(t('This isn\'t a {app} settings file', { app: APP_NAME }));
  return { state: normalize(d) };
}

function readSave(v: unknown): Partial<SavePrefs> | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const s = v as Record<string, unknown>;
  const out: Partial<SavePrefs> = {};
  if (['png', 'webp', 'jpg', 'svg'].includes(s.format as string)) out.format = s.format as Format;
  if (typeof s.long === 'number' && Number.isFinite(s.long)) out.long = s.long;
  return out;
}
