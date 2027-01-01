import { en } from "./en";

/** To add French: create fr.ts typed as `Content`, add it here, then pick a locale per route. */
export type Content = typeof en;
export const dictionaries = { en } satisfies Record<string, Content>;
export type Locale = "en" | "fr";

export const locale = "en" as const;
export const t: Content = dictionaries[locale];
