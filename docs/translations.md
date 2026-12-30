<!-- markdownlint-disable MD013 -->

# Translations

UI text is wrapped in `t('...')` from `src/i18n.ts`. The **English source string is the key**. English shows the key as is, so it has no dictionary.

```ts
t('Settings')                                // plain
t('Open "{name}"', { name })                 // with a placeholder
```

Each `src/locales/<lang>.ts` is a dictionary from the English string to the translation (Japanese is `ja.ts`):

```ts
const dict: Dict = {
  "Settings": "設定",
};
export default dict;
```

## Fallback

A string missing from the selected language's dictionary is shown in English (the key).

## Language choice

In order: `?lang=xx` in the URL, the language saved in localStorage, the browser language, then English.

## Add a string

1. Write `t('English string')` in the code.
2. Add the same key to every `src/locales/*.ts`.

## Add a language

1. Add the code and its native name to `LANGS` in `src/i18n.ts`.
2. Create `src/locales/<code>.ts`. It is picked up automatically (`import.meta.glob`).
3. For regional detection, update `detect()` in `src/i18n.ts`.

## Names stored in saved data

Names of poses, faces, items, held items and effects are also saved data keys, and they are English (for example `Normal`, `Run`). The data tables use these English names, and the UI shows them through `t()`, so each one needs an entry in every locale file. Renaming one breaks existing saves and share links unless you add a migration in `normalize()`.
