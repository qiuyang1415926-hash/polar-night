import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "katex/dist/katex.min.css";
import "./fonts.css";
import "./globals.css";
import "./polar.css";
import "./motion.css";
import "./finish.css";
import {AuroraScene} from "@/components/site/aurora";
import {Pulse} from "@/components/site/pulse";
import {Ambient} from "@/components/site/ambient";
import {SmoothScroll} from "@/components/site/smooth-scroll";
import {RouteProgress} from "@/components/site/route-progress";
import {Suspense} from "react";
import {LocaleProvider} from "@/components/locale-provider";
import {getLocale} from "@/lib/i18n-server";
import {htmlLang,siteName} from "@/lib/i18n";
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === "en"
    ? { title: { default: `${siteName.en} — Words, Images & Curiosity`, template: `%s · ${siteName.en}` }, description: "A personal digital space for writing, photographs, languages and small explorations in science." }
    : { title: { default: `${siteName.zh} — 文字、影像与好奇心`, template: `%s · ${siteName.zh}` }, description: "一个安放文字、影像、语言与科学探索的个人数字空间。" };
}
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return <html lang={htmlLang(locale)} data-locale={locale} data-scroll-behavior="smooth" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`(()=>{try{var h=document.documentElement,t=localStorage.getItem('polar-night.theme')||'system',f=localStorage.getItem('polar-night.font')||'rounded';h.dataset.theme=t==='aurora'?'aurora':t==='dark'||t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(['rounded','airy','full'].includes(f))h.dataset.font=f;}catch(e){}})();`}}/><LocaleProvider locale={locale}><a className="skip-link" href="#main-content">{locale === "en" ? "Skip to content" : "跳转到正文"}</a><AuroraScene/><SiteHeader /><main id="main-content" className="site-main">{children}</main><SiteFooter /><Pulse/><Ambient/><SmoothScroll/><Suspense fallback={null}><RouteProgress/></Suspense></LocaleProvider></body></html>;
}
