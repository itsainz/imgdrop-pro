"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "./config";
import { translate, type TFunction } from "./translate";

interface Ctx {
  locale: Locale;
  t: TFunction;
  setLocale: (next: Locale) => void;
}

const LocaleContext = createContext<Ctx | null>(null);

export function LocaleProvider({ locale: initial, children }: { locale: Locale; children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initial);
  const router = useRouter();

  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next === "en" ? "en" : "pt-BR";
      setLocaleState(next);
      router.refresh(); // re-renders server components (metadata, /i/[slug]) in the new language
    },
    [router]
  );

  const value = useMemo<Ctx>(
    () => ({ locale, setLocale, t: (key, vars) => translate(locale, key, vars) }),
    [locale, setLocale]
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useT(): Ctx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useT must be used inside <LocaleProvider>");
  return ctx;
}
