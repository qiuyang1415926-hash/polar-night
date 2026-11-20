"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";

const START_KEY = "polar-night.arrived";
/** When this visit began (kept for the browser session), so the distance keeps growing across pages. */
function arrival() { try { const saved = Number(sessionStorage.getItem(START_KEY)); if (saved) return saved; const now = Date.now(); sessionStorage.setItem(START_KEY, String(now)); return now; } catch { return Date.now(); } }

/**
 * A little orrery in the corner of every page: the Sun, Earth on its orbit, the Moon around Earth.
 * Hover or focus shows how far you've travelled around the Sun since arriving; a click opens
 * "Your place in the cosmos".
 */
export function CosmicOrnament() {
  const pathname = usePathname(), locale = useLocale(), en = locale === "en";
  const [open, setOpen] = useState(false), [km, setKm] = useState(0);
  useEffect(() => {
    if (!open) return;
    const start = arrival(), tick = () => setKm((Date.now() - start) / 1000 * 29.78);
    tick(); const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [open]);
  useEffect(() => { arrival(); }, []);
  if (pathname === "/cosmos" || pathname.startsWith("/admin")) return null;
  const distance = km.toLocaleString(en ? "en-GB" : "zh-CN", { maximumFractionDigits: 0 });
  return <aside className={`cosmic-ornament${open ? " is-open" : ""}`} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
    <Link href="/cosmos" className="ornament-orrery" aria-label={en ? "Your place in the cosmos" : "你的宇宙坐标"}>
      <svg viewBox="-30 -30 60 60" aria-hidden="true">
        <circle r="21" className="ornament-orbit" />
        <circle r="5.5" className="ornament-sun" />
        <g className="ornament-earth"><g transform="translate(21 0)"><circle r="3.2" className="ornament-planet" /><g className="ornament-moon"><circle cx="6.5" r="1.1" /></g></g></g>
      </svg>
    </Link>
    <div className="ornament-card" aria-hidden={!open}>
      <Link href="/cosmos" className="ornament-title" tabIndex={open ? 0 : -1}>{en ? "Your place in the cosmos" : "你的宇宙坐标"} ↗</Link>
      <p>{en ? <>Since you arrived, Earth has carried you <strong>{distance} km</strong> around the Sun.</> : <>自你来到这里，你已随地球绕太阳走了 <strong>{distance} 公里</strong>。</>}</p>
      <div className="ornament-links"><Link href="/explore" tabIndex={open ? 0 : -1}>{en ? "Wander the sky" : "星空漫游"}</Link><a href="/random" rel="nofollow" tabIndex={open ? 0 : -1}>{en ? "Somewhere random" : "随机一处"}</a></div>
    </div>
  </aside>;
}
