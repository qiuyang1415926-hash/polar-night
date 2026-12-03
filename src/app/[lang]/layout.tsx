import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {LocaleProvider} from "@/components/locale-provider";
import {getLocale,type LangParams} from "@/lib/i18n-server";
import {htmlLang,isLocale,siteName} from "@/lib/i18n";
import {notFound} from "next/navigation";
import {getPublicProfile} from "@/lib/cms/public-documents";
import {displayName,sameAs,siteUrl} from "@/lib/career";
/**
 * Every page is built once per language and kept at the edge. Visitors never see /zh or /en: the
 * rewrites in next.config.ts pick the copy from their language cookie (or browser language) at the edge.
 * Publishing in the studio refreshes the copies at once; the 10-minute revalidate is only a safety net
 * (it also moves the home page's "today" along).
 */
export const revalidate = 600;
export function generateStaticParams() { return [{ lang: "zh" }, { lang: "en" }]; }
export async function generateMetadata({ params }: { params: LangParams }): Promise<Metadata> {
  const [locale, profile] = await Promise.all([getLocale(params), getPublicProfile()]);
  const name = displayName(profile), lede = profile?.headline?.trim() || profile?.identity?.trim() || "";
  const description = locale === "en"
    ? `${name}${lede ? ` — ${lede}` : ""}. Writing, projects, photographs and small experiments in science.`
    : "一个安放文字、影像、语言与科学探索的个人数字空间。";
  const title = locale === "en" ? { default: name, template: `%s · ${name}` } : { default: `${siteName.zh} — 文字、影像与好奇心`, template: `%s · ${siteName.zh}` };
  return {
    metadataBase: new URL(siteUrl), title, description,
    authors: [{ name, url: siteUrl }], creator: name,
    openGraph: { type: "website", siteName: locale === "en" ? name : siteName.zh, title: locale === "en" ? name : siteName.zh, description, url: "/", locale: locale === "en" ? "en_US" : "zh_CN" },
    twitter: { card: "summary_large_image", title: locale === "en" ? name : siteName.zh, description },
  };
}
export default async function LanguageLayout({ children, params }: Readonly<{ children: React.ReactNode; params: LangParams }>) {
  // Only /zh and /en exist; anything else in this position is not a page. (Not dynamicParams = false:
  // that would be inherited by every article and board day, which are built on first visit.)
  if (!isLocale((await params).lang)) notFound();
  const locale = await getLocale(params);
  // The root layout is shared by both languages; this sets <html lang> before the page paints.
  const tag = `(()=>{var h=document.documentElement;h.lang=${JSON.stringify(htmlLang(locale))};h.dataset.locale=${JSON.stringify(locale)};})();`;
  // Who this site belongs to, in the vocabulary search engines read (schema.org Person).
  const profile = await getPublicProfile();
  const person = { "@context": "https://schema.org", "@type": "Person", name: displayName(profile), url: siteUrl, ...(profile?.headline || profile?.identity ? { description: profile.headline || profile.identity } : {}), ...(sameAs(profile).length ? { sameAs: sameAs(profile) } : {}) };
  return <LocaleProvider locale={locale}><script dangerouslySetInnerHTML={{__html:tag}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(person).replace(/</g,"\\u003c")}}/><a className="skip-link" href="#main-content">{locale === "en" ? "Skip to content" : "跳转到正文"}</a><SiteHeader /><main id="main-content" className="site-main">{children}</main><SiteFooter locale={locale} /></LocaleProvider>;
}
