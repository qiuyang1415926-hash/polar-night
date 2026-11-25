"use client";
import { useEffect } from "react";

/** Surfaces that softly light up where the pointer is (see motion.css). */
const SPOTLIGHT = ".featured-writing,.featured-research,.home-mailbox,.home-introduction,.content-entry,.path-row,.album-story-cover,.elaina-post,.letter";

/**
 * One listener each for scroll and pointer, shared by the whole site:
 * - html[data-scrolled] lets the header settle into a compact bar.
 * - --mx / --my on the hovered surface drive a quiet spotlight.
 */
export function Ambient() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const scroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; root.toggleAttribute("data-scrolled", scrollY > 24); });
    };
    // Pointer events fire faster than frames: keep the latest and measure once per frame.
    let latest: PointerEvent | null = null, pointerFrame = 0;
    const spotlight = () => {
      pointerFrame = 0;
      const event = latest; latest = null; if (!event) return;
      const surface = (event.target as Element | null)?.closest?.<HTMLElement>(SPOTLIGHT);
      if (!surface) return;
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      surface.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      latest = event;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(spotlight);
    };
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("pointermove", pointer, { passive: true });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(pointerFrame); removeEventListener("scroll", scroll); removeEventListener("pointermove", pointer); };
  }, []);
  return null;
}
