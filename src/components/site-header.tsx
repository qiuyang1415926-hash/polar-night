"use client";
import { NavigationLink as Link } from "@/components/navigation-link";
import { AuthLink } from "@/components/auth-link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SiteSearch } from "./site/search";
import { Appearance } from "./site/appearance";
import { sections } from "@/lib/content";
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="header-inner"><Link className="wordmark" href="/" onClick={() => setOpen(false)} aria-label="星球的极夜首页">星球的极夜</Link><nav className="desktop-nav" aria-label="主导航">{sections.map(s => <Link key={s.href} href={s.href} aria-current={pathname.startsWith(s.href) ? "page" : undefined}>{({"/writing":"写作","/aesthetics":"影像","/french":"法语","/research":"趣味","/resources":"资料"})[s.href]}</Link>)}<Link href="/mailbox" aria-current={pathname==="/mailbox"?"page":undefined}>信箱</Link><Link href="/about" aria-current={pathname==="/about"?"page":undefined}>了解</Link></nav><div className="header-actions"><SiteSearch/><Appearance/><AuthLink /><button className="menu-toggle" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? "关闭 −" : "菜单 +"}</button></div></div>{open && <nav id="mobile-navigation" className="mobile-nav" aria-label="移动端主导航">{sections.map(s => <Link key={s.href} href={s.href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(s.href) ? "page" : undefined}>{({"/writing":"写作","/aesthetics":"影像","/french":"法语","/research":"趣味","/resources":"资料"})[s.href]}</Link>)}<Link href="/mailbox" onClick={()=>setOpen(false)}>信箱</Link><Link href="/about" onClick={()=>setOpen(false)}>了解</Link></nav>}</header>;
}
