import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, isLocale, preferredLocale, translator, type Locale } from "./i18n";

/** The visitor's chosen language, else their browser's preference. */
export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  return preferredLocale((await headers()).get("accept-language"));
}

export async function getTranslator() {
  const locale = await getLocale();
  return { locale, t: translator(locale) };
}
