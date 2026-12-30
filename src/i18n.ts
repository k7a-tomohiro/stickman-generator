/* UI language switching.
   The English source string is the key: t('Save') returns "Save" in English, and looks it up in
   locales/<lang>.ts for other languages (missing entries fall back to the English key).
   {name} style placeholders are replaced with the values in vars.
   Names of poses, faces, items, etc. are also persisted data keys, so the data holds the English
   names and only the displayed text goes through t(). */

export const LANGS = {
  en: 'English',
  ja: '日本語',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  ko: '한국어',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  pt: 'Português',
  ru: 'Русский',
} as const;
export type Lang = keyof typeof LANGS;
/** Site name (the same in every language) */
export const APP_NAME = 'Stickman Generator';
export const DEFAULT_LANG: Lang = 'en';
const LANG_KEY = 'stickman-generator:lang';

export type Dict = Record<string, string>;
const loaders = import.meta.glob<{ default: Dict }>('./locales/*.ts');

let current: Lang = DEFAULT_LANG;
let dict: Dict = {};

export const lang = () => current;
const isLang = (v: unknown): v is Lang => typeof v === 'string' && v in LANGS;

/** ?lang=xx -> previously chosen language -> browser language -> English */
function detect(): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (isLang(q)) return q;
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
  } catch { /* if it cannot be read, go on to the next */ }
  for (const raw of navigator.languages ?? [navigator.language]) {
    const l = raw.toLowerCase();
    if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-TW' : 'zh-CN';
    const base = l.split('-')[0];
    if (isLang(base)) return base;
  }
  return DEFAULT_LANG;
}

const load = async (l: Lang): Promise<Dict> => (await loaders[`./locales/${l}.ts`]?.())?.default ?? {};

export async function initI18n() {
  current = detect();
  try {
    if (current !== 'en') dict = await load(current);
  } catch {
    current = 'en';
  }
  document.documentElement.lang = current;
}

/** Change the language and reload the page (the dress-up state is saved in the browser, so it is kept) */
export function setLang(l: Lang) {
  try { localStorage.setItem(LANG_KEY, l); } catch { /* even if saving fails, switch this time */ }
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  if (url.href === location.href) location.reload();
  else location.replace(url.href);
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const s = dict[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}
