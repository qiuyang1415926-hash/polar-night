import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {LocaleProvider} from "@/components/locale-provider";
import {getLocale,type LangParams} from "@/lib/i18n-server";
import {htmlLang,isLocale,siteName} from "@/lib/i18n";
import {notFound} from "next/navigation";
/**
 * Every page is built once per language and kept at the edge. Visitors never see /zh or /en: the
 * rewrites in next.config.ts pick the copy from their language cookie (or browser language) at the edge.
 * Publishing in the studio refreshes the copies at once; the 10-minute revalidate is only a safety net
 * (it also moves the home page's "today" along).
 */
export const revalidate = 600;
export function generateStaticParams() { return [{ lang: "zh" }, { lang: "en" }]; }
export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const locale = await getLocale(params);
  return locale === "en"
    ? { title: { default: `${siteName.en} — Words, Images & Curiosity`, template: `%s · ${siteName.en}` }, description: "A personal digital space for writing, photographs, languages and small explorations in science." }
    : { title: { default: `${siteName.zh} — 文字、影像与好奇心`, template: `%s · ${siteName.zh}` }, description: "一个安放文字、影像、语言与科学探索的个人数字空间。" };
}
export default async function LanguageLayout({ children, params }: Readonly<{ children: React.ReactNode; params: LangParams }>) {
  // Only /zh and /en exist; anything else in this position is not a page. (Not dynamicParams = false:
  // that would be inherited by every article and board day, which are built on first visit.)
  if (!isLocale((await params).lang)) notFound();
  const locale = await getLocale(params);
  // The root layout is shared by both languages; this sets <html lang> before the page paints.
  const tag = `(()=>{var h=document.documentElement;h.lang=${JSON.stringify(htmlLang(locale))};h.dataset.locale=${JSON.stringify(locale)};})();`;
  return <LocaleProvider locale={locale}><script dangerouslySetInnerHTML={{__html:tag}}/><a className="skip-link" href="#main-content">{locale === "en" ? "Skip to content" : "跳转到正文"}</a><SiteHeader /><main id="main-content" className="site-main">{children}</main><SiteFooter locale={locale} /></LocaleProvider>;
}
