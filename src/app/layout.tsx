import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "katex/dist/katex.min.css";
import "./fonts.css";
import "./globals.css";
import "./polar.css";
import {AuroraScene} from "@/components/site/aurora";
import {Pulse} from "@/components/site/pulse";
export const metadata: Metadata = { title: { default: "星球的极夜 — 文字、影像与好奇心", template: "%s · 星球的极夜" }, description: "一个安放文字、影像、语言与科学探索的个人数字空间。" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="zh-CN" data-scroll-behavior="smooth" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`(()=>{try{var h=document.documentElement,t=localStorage.getItem('polar-night.theme')||'system',f=localStorage.getItem('polar-night.font')||'rounded';h.dataset.theme=t==='aurora'?'aurora':t==='dark'||t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(['rounded','airy','full'].includes(f))h.dataset.font=f;}catch(e){}})();`}}/><a className="skip-link" href="#main-content">跳转到正文</a><AuroraScene/><SiteHeader /><main id="main-content" className="site-main">{children}</main><SiteFooter /><Pulse/></body></html>; }
