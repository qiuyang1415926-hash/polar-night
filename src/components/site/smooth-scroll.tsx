"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/** Areas that scroll on their own keep native scrolling. */
const NATIVE = "dialog,textarea,select,[data-lenis-prevent],.orbit-scroll,.memory-map-scroll,.search-results,.music-playlist,pre,.appearance-panel";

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
    document.documentElement.classList.add("smooth-scroll");
    return () => { lenis.destroy(); document.documentElement.classList.remove("smooth-scroll"); };
  }, []);
  return null;
}
