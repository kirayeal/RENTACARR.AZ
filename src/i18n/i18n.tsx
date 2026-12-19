// Language switch (AZ / EN / RU). Texts are written in Azerbaijani in the code: t("Yeni elan").
// dictionary.ts gives the English and Russian for each one; tests/i18n.test.js checks none is missing.
import { useSyncExternalStore } from "react";
import { DICTIONARY, LANGS, type Lang } from "./dictionary";

const STORAGE_KEY = "rentacarr.language";
let language: Lang = "az";
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && (LANGS as readonly string[]).includes(saved)) language = saved as Lang;
} catch {
  /* private mode: stay in Azerbaijani */
}
if (typeof document !== "undefined") document.documentElement.lang = language;

const listeners = new Set<() => void>();
const index = new Map(DICTIONARY.map((row) => [row[0], row]));

export function setLanguage(next: Lang) {
  language = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

export function useLanguage(): Lang {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => language,
    () => language,
  );
}

/** Translate an Azerbaijani text; {name} placeholders are filled from values. */
export function translate(lang: Lang, text: string, values?: Record<string, string | number>): string {
  const row = index.get(text);
  let out = lang === "az" || !row ? text : row[lang === "en" ? 1 : 2];
  if (values) for (const [key, value] of Object.entries(values)) out = out.split(`{${key}}`).join(String(value));
  return out;
}

/** const t = useT(); t("Yeni elan") — re-renders when the language changes. */
export function useT() {
  const lang = useLanguage();
  return (text: string, values?: Record<string, string | number>) => translate(lang, text, values);
}

export type { Lang };
