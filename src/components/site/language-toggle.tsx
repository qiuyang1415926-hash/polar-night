"use client";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { useLocale } from "@/components/locale-provider";
import { LOCALE_COOKIE, htmlLang } from "@/lib/i18n";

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
    // For this browser session only: the next visit opens in English again.
    document.cookie = `${LOCALE_COOKIE}=${next};path=/;samesite=lax`;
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
