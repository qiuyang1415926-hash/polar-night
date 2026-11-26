"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/** Areas that scroll on their own keep native scrolling. */
const NATIVE = "dialog,textarea,select,[data-lenis-prevent],.orbit-scroll,.memory-map-scroll,.search-results,.music-playlist,pre,.appearance-panel";

let active: Lenis | null = null;

/**
 * Inertial page scrolling for mouse and trackpad: the page glides to a stop instead of jumping
 * in wheel steps. Touch devices keep native scrolling; reduced motion turns it off entirely.
 * While any dialog is open the page underneath never moves. Next restores positions on back/forward;
 * Lenis follows those native scrolls.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"), coarse = matchMedia("(pointer: coarse)");
    if (reduced.matches || coarse.matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.11,
      wheelMultiplier: 0.95,
      anchors: { offset: -110 },
      prevent: node => Boolean(node.closest?.(NATIVE)) || Boolean(document.querySelector("dialog[open]")),
    });
    active = lenis;
    document.documentElement.classList.add("smooth-scroll");
    return () => { lenis.destroy(); if (active === lenis) active = null; document.documentElement.classList.remove("smooth-scroll"); };
  }, []);
  return <ScrollReset />;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Every new page opens at its top. Next.js only scrolls when the new page is out of view; after a long
 * page scrolled to the bottom, a shorter page's end is still in view, so it used to open at its bottom
 * (and Lenis, still gliding, could carry it back down). Back and forward keep their remembered
 * position, and links to an #anchor still land on it.
 */
function ScrollReset() {
  const pathname = usePathname(), previous = useRef(pathname), history = useRef(false);
  useEffect(() => {
    const mark = () => { history.current = true; };
    addEventListener("popstate", mark);
    return () => removeEventListener("popstate", mark);
  }, []);
  useIsomorphicLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (history.current) { history.current = false; return; }
    if (location.hash) return;
    active?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}
