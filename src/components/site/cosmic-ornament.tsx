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
    </svg>
    {/* Earth and Moon turn as HTML layers: rotating them inside the SVG repainted it every frame. */}
    <span className="ornament-earth" aria-hidden="true"><span className="ornament-planet"><span className="ornament-moon"><i /></span></span></span>
  </Link>;
}
