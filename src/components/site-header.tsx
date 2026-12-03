"use client";
import { NavigationLink as Link } from "@/components/navigation-link";
import { AuthLink } from "@/components/auth-link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { SiteSearch } from "./site/search";
import { Appearance } from "./site/appearance";
import { LanguageToggle } from "./site/language-toggle";
import { useLocale, useT } from "./locale-provider";
import { wordmark } from "@/lib/i18n";
import { sections } from "@/lib/content";

export function SiteHeader() {
  const pathname = usePathname();
  // The page's section ("writing", "mailbox", …) picks the site's tint: each section has its own colour.
  // French lives inside the Lab, so it takes the Lab's colour and lights up the Lab in the menu.
  const section = pathname.split("/")[1] === "french" ? "research" : pathname.split("/")[1] || "home";
  useEffect(() => { document.documentElement.dataset.section = section; }, [section]);
  const locale = useLocale();
  const t = useT();
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const [glider, setGlider] = useState({ left: 0, top: 0, width: 0, height: 0, visible: false, glide: false });
  const links = [
    ...sections.map(s => ({ href: s.href, label: t(s.nav, s.navEn), current: pathname.startsWith(s.href) || (s.href === "/research" && section === "research") })),
    { href: "/mailbox", label: t("信箱", "Mailbox"), current: pathname === "/mailbox" },
    { href: "/about", label: t("了解", "About"), current: pathname === "/about" },
  ];
  /** A soft pill follows the pointer across the menu; it appears in place, then glides between items. */
  function follow(event: PointerEvent<HTMLElement>) {
    const link = (event.target as Element).closest("a");
    if (!link || !nav.current?.contains(link)) return;
    const box = nav.current.getBoundingClientRect(), item = link.getBoundingClientRect();
    setGlider(value => ({ left: item.left - box.left, top: item.top - box.top, width: item.width, height: item.height, visible: true, glide: value.visible }));
  }
  return <header className="site-header"><div className="header-inner">
    <div className="brand-group">
      <Link className="wordmark" href="/" prefetch onClick={() => setOpen(false)} aria-label={t("星球的极夜首页", "Polar Night — home")}><span className="wordmark-star" aria-hidden="true" />{wordmark[locale]}</Link>
      <Link className="guide-button" href="/guide" prefetch aria-current={pathname === "/guide" ? "page" : undefined} onClick={() => setOpen(false)}>{t("指南", "Guide")}</Link>
    </div>
    <nav ref={nav} className="desktop-nav" aria-label={t("主导航", "Main navigation")} onPointerMove={follow} onPointerLeave={() => setGlider(value => ({ ...value, visible: false }))}>
      <span className="nav-glider" data-glide={glider.glide || undefined} aria-hidden="true" style={{ transform: `translate(${glider.left}px, ${glider.top}px)`, width: glider.width, height: glider.height, opacity: glider.visible ? 1 : 0 }} />
      {links.map(link => <Link key={link.href} href={link.href} prefetch aria-current={link.current ? "page" : undefined}>{link.label}</Link>)}
    </nav>
    <div className="header-actions"><SiteSearch /><Appearance /><LanguageToggle /><AuthLink />
      <button className="menu-toggle" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? t("关闭 −", "Close −") : t("菜单 +", "Menu +")}</button>
    </div>
  </div>
  {open && <nav id="mobile-navigation" className="mobile-nav" aria-label={t("移动端主导航", "Mobile navigation")}>{links.map((link, index) => <Link key={link.href} href={link.href} prefetch onClick={() => setOpen(false)} aria-current={link.current ? "page" : undefined} style={{ animationDelay: `${index * 35}ms` }}>{link.label}</Link>)}</nav>}
  </header>;
}
