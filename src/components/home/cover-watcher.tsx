"use client";
import { useEffect } from "react";
/**
 * While the home cover sits under the header, the header turns transparent (html[data-cover]).
 * Also publishes the header height so the cover can slide up underneath it.
 */
export function CoverWatcher() {
  useEffect(() => {
    const root = document.documentElement, header = document.querySelector<HTMLElement>(".site-header"), cover = document.querySelector<HTMLElement>(".home-cover");
    if (!header || !cover) return;
    let frame = 0;
    const update = () => { frame = 0; const h = header.offsetHeight; root.style.setProperty("--header-h", `${h}px`); root.toggleAttribute("data-cover", cover.getBoundingClientRect().bottom > h + 8); };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const sizes = new ResizeObserver(schedule); sizes.observe(header);
    update(); addEventListener("scroll", schedule, { passive: true });
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); removeEventListener("scroll", schedule); root.removeAttribute("data-cover"); };
  }, []);
  return null;
}
