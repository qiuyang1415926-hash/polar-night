"use client";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { useLocale } from "@/components/locale-provider";
import { LOCALE_COOKIE, LOCALE_MAX_AGE, htmlLang } from "@/lib/i18n";

/** A two-position switch: 中 / EN. The page re-renders in place; scroll and open windows stay. */
export function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-switching-language", pending);
  }, [pending]);
  function change() {
    const next = locale === "en" ? "zh" : "en";
    document.cookie = `${LOCALE_COOKIE}=${next};path=/;max-age=${LOCALE_MAX_AGE};samesite=lax`;
    document.documentElement.lang = htmlLang(next);
    start(() => router.refresh());
  }
  return <button type="button" className="language-toggle" data-locale={locale} onClick={change} disabled={pending}
    aria-label={locale === "en" ? "切换到中文" : "Switch to English"}>
    <span className="language-thumb" aria-hidden="true" />
    <span lang="zh-CN" aria-hidden="true">中</span>
    <span lang="en" aria-hidden="true">EN</span>
  </button>;
}
