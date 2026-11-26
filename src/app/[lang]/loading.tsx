"use client";
import { useT } from "@/components/locale-provider";

/**
 * Shown the instant a module is clicked whose page is not in memory yet, so a click never waits on a
 * blank, frozen screen while the server answers from across the ocean. It only fades in after 350 ms
 * (motion.css), so pages that arrive quickly — prefetched ones open straight from memory — never flash it.
 */
export default function Loading() {
  const t = useT();
  return <section className="route-loading" role="status" aria-label={t("正在加载内容", "Loading")}>
    <span className="sr-only">{t("正在加载内容…", "Loading…")}</span>
    <div className="route-loading-title" />
    <div className="route-loading-line" />
    <div className="route-loading-panel" />
  </section>;
}
