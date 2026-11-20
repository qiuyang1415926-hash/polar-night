"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";

/**
 * A little orrery in the corner of every page — the Sun, Earth on its orbit, the Moon around
 * Earth — and nothing else: no hover card. A click opens "Your place in the cosmos".
 */
export function CosmicOrnament() {
  const pathname = usePathname(), en = useLocale() === "en";
  if (pathname === "/cosmos" || pathname.startsWith("/admin")) return null;
  return <Link href="/cosmos" className="cosmic-ornament ornament-orrery" aria-label={en ? "Your place in the cosmos" : "你的宇宙坐标"}>
    <svg viewBox="-30 -30 60 60" aria-hidden="true">
      <circle r="21" className="ornament-orbit" />
      <circle r="5.5" className="ornament-sun" />
      <g className="ornament-earth"><g transform="translate(21 0)"><circle r="3.2" className="ornament-planet" /><g className="ornament-moon"><circle cx="6.5" r="1.1" /></g></g></g>
    </svg>
  </Link>;
}
