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
import "./links.css";
import "./showcase.css";
import {Suspense} from "react";
import {BlueHourScene} from "@/components/site/blue-hour";
import {Pulse} from "@/components/site/pulse";
import {Ambient} from "@/components/site/ambient";
import {Stardust} from "@/components/site/stardust";
import {CosmicOrnament} from "@/components/site/cosmic-ornament";
import {SmoothScroll} from "@/components/site/smooth-scroll";
import {IntentPrefetch} from "@/components/site/intent-prefetch";
import {RouteProgress} from "@/components/site/route-progress";
import {SiteLocaleProvider} from "@/components/locale-provider";
import {MusicProvider} from "@/components/site/music";

/**
 * The frame shared by both languages: the music player and the night-sky layers live here, so they
 * keep running when a visitor moves between pages or switches 中 / EN. Each page's language, header,
 * content and footer come from app/[lang]/layout.tsx.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-locale="en" data-scroll-behavior="smooth" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`(()=>{try{var h=document.documentElement;if(/(?:^|; )lang-choice=zh(?:;|$)/.test(document.cookie)){h.lang="zh-CN";h.dataset.locale="zh";}if(location.pathname==="/"&&scrollY<200)h.setAttribute("data-cover","");var t=localStorage.getItem('polar-night.theme')||'system',f=localStorage.getItem('polar-night.font')||'rounded';if(t==='aurora'){t='blue';localStorage.setItem('polar-night.theme',t);}h.dataset.theme=t==='blue'?'blue':t==='dark'||t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';h.dataset.font='rounded';}catch(e){}})();`}}/><SiteLocaleProvider><MusicProvider><BlueHourScene/>{children}<Pulse/><Ambient/><Stardust/><CosmicOrnament/><SmoothScroll/><IntentPrefetch/><Suspense fallback={null}><RouteProgress/></Suspense></MusicProvider></SiteLocaleProvider></body></html>;
}
