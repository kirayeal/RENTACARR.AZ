// [Azerbaijani, English, Russian]. The Azerbaijani text is the key used in the code.
export const LANGS = ["az", "en", "ru"] as const;
export type Lang = (typeof LANGS)[number];

export const DICTIONARY: ReadonlyArray<readonly [string, string, string]> = [
];
