"use client";

import { useState, useEffect } from "react";
import { COOKIE_LOCALE, DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

function getLocaleFromCookie(): Locale {
  if (typeof document === "undefined") return DEFAULT_LOCALE;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_LOCALE}=([^;]*)`));
  const value = match?.[1];
  if (value === "he" || value === "en") return value;
  return DEFAULT_LOCALE;
}

export function setLocaleCookie(locale: Locale) {
  document.cookie = `${COOKIE_LOCALE}=${locale};path=/;max-age=31536000`;
}

export function useLocaleCookie(): [Locale, (locale: Locale) => void] {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    setLocale(getLocaleFromCookie());
  }, []);

  const setLocaleAndCookie = (next: Locale) => {
    setLocale(next);
    setLocaleCookie(next);
  };

  return [locale, setLocaleAndCookie];
}
