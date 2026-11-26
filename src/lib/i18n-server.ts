import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, isLocale, preferredLocale, translator, type Locale } from "./i18n";

/** Route params of any page under app/[lang]. */
export type LangParams = Promise<{ lang?: string }>;

/**
 * The language of the page being rendered. Pages pass their params: the language is part of the
 * (internal) path, so the page stays the same for every visitor and can be cached at the edge.
 * Without params (API routes) it falls back to the visitor's cookie, else their browser's preference.
 */
export async function getLocale(params?: Promise<unknown>): Promise<Locale> {
  if (params) {
    const lang = ((await params) as { lang?: string } | undefined)?.lang;
    if (isLocale(lang)) return lang;
  }
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  return preferredLocale((await headers()).get("accept-language"));
}

export async function getTranslator(params?: Promise<unknown>) {
  const locale = await getLocale(params);
  return { locale, t: translator(locale) };
}
