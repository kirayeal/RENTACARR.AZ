// How numbers, prices and dates are written on the site.
import type { Lang } from "../i18n/dictionary";

const LOCALES: Record<Lang, string> = { az: "az-Latn-AZ", en: "en-GB", ru: "ru-RU" };

/** 22 500 — thousands split by a space, as people write prices in Azerbaijan. */
export function number(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export const manat = (value: number) => `${number(value)} ₼`;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "bugün 21:40", "dünən 09:15" or "12.11.2026" in the visitor's own time. */
export function postedAt(iso: string | null, lang: Lang, words: { today: string; yesterday: string }): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const time = date.toLocaleTimeString(LOCALES[lang], { hour: "2-digit", minute: "2-digit", hour12: false });
  if (sameDay(date, now)) return `${words.today} ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, yesterday)) return `${words.yesterday} ${time}`;
  return fullDate(iso);
}

export function fullDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/** Whole days between two yyyy-mm-dd dates (at least 1 when the return is after the pick-up). */
export function daysBetween(from: string, to: string): number {
  const start = Date.parse(from + "T00:00:00");
  const end = Date.parse(to + "T00:00:00");
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}

export function isoDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
