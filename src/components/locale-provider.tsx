"use client";
import { createContext, startTransition, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { htmlLang, translator, type Locale, type Translate } from "@/lib/i18n";

const LocaleContext = createContext<Locale>("zh");
const SetSiteLocale = createContext<(locale: Locale) => void>(() => {});

/** The language of one page's content (app/[lang]/layout). */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}<SiteLocaleBeacon locale={locale} /></LocaleContext.Provider>;
}

/**
 * The language of what lives above the pages and keeps running across them (the music player, the
 * night-sky layers). The root layout is the same for every language, so the page tells it which one
 * is showing; switching language then re-renders the page without restarting the music.
 */
export function SiteLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("zh");
  return <SetSiteLocale.Provider value={setLocale}><LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider></SetSiteLocale.Provider>;
}

function SiteLocaleBeacon({ locale }: { locale: Locale }) {
  const set = useContext(SetSiteLocale);
  useLayoutEffect(() => {
    // A transition, so it never forces a page that is still hydrating to be thrown away and redrawn.
    startTransition(() => set(locale));
    const root = document.documentElement;
    root.lang = htmlLang(locale);
    root.dataset.locale = locale;
  }, [locale, set]);
  return null;
}

export const useLocale = () => useContext(LocaleContext);
export function useT(): Translate {
  const locale = useLocale();
  return useMemo(() => translator(locale), [locale]);
}
