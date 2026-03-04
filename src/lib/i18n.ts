import { translations as en } from "@/locales/en";
import { translations as he } from "@/locales/he";

export type Locale = "en" | "he";

export const LOCALES: { value: Locale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "he", label: "עברית" },
];

export const DEFAULT_LOCALE: Locale = "en";

export const COOKIE_LOCALE = "locale";

export type Translations = typeof en;

export function getTranslations(locale: Locale): Translations {
  return (locale === "he" ? he : en) as Translations;
}
