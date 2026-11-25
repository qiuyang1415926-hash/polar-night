import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "katex/dist/katex.min.css";
import "./fonts.css";
import "./globals.css";
import "./polar.css";
import "./motion.css";
import "./finish.css";
import "./places.css";
import "./about.css";
import "./mailbox.css";
import "./studio.css";
import "./board.css";
import {BlueHourScene} from "@/components/site/blue-hour";
import {Pulse} from "@/components/site/pulse";
import {Ambient} from "@/components/site/ambient";
import {Stardust} from "@/components/site/stardust";
import {CosmicOrnament} from "@/components/site/cosmic-ornament";
import {SmoothScroll} from "@/components/site/smooth-scroll";
import {IntentPrefetch} from "@/components/site/intent-prefetch";
import {RouteProgress} from "@/components/site/route-progress";
import {Suspense} from "react";
import {LocaleProvider} from "@/components/locale-provider";
import {MusicProvider} from "@/components/site/music";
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
  return <html lang={htmlLang(locale)} data-locale={locale} data-scroll-behavior="smooth" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`(()=>{try{var h=document.documentElement,t=localStorage.getItem('polar-night.theme')||'system',f=localStorage.getItem('polar-night.font')||'rounded';if(t==='aurora'){t='blue';localStorage.setItem('polar-night.theme',t);}h.dataset.theme=t==='blue'?'blue':t==='dark'||t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';h.dataset.font='rounded';}catch(e){}})();`}}/><LocaleProvider locale={locale}><MusicProvider><a className="skip-link" href="#main-content">{locale === "en" ? "Skip to content" : "跳转到正文"}</a><BlueHourScene/><SiteHeader /><main id="main-content" className="site-main">{children}</main><SiteFooter /><Pulse/><Ambient/><Stardust/><CosmicOrnament/><SmoothScroll/><IntentPrefetch/><Suspense fallback={null}><RouteProgress/></Suspense></MusicProvider></LocaleProvider></body></html>;
}
