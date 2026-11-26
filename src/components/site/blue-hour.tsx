"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePreference } from "./preferences";
import { blueHourScenes } from "@/lib/bluehour";

/**
 * Real blue-hour photographs, one after another: each lingers ~18 s, then dissolves into the next.
 * Built so the change never hitches:
 * - every photo stays mounted as a screen-sized WebP; the hidden ones are visibility:hidden, so they
 *   cost nothing to composite;
 * - the next photo is fully decoded before the switch starts, never in the middle of the fade;
 * - the slow push-in runs on every photo all the time (only opacity changes at a switch), so the
 *   outgoing photo no longer snaps back to its original size while it fades.
 * Still under reduced motion; paused while the tab is hidden.
 */
export function BlueHourPhotos({ className = "", interval = 18000, offset = 0 }: { className?: string; interval?: number; offset?: number }) {
  const count = blueHourScenes.length, first = offset % count;
  const [index, setIndex] = useState(first);
  const images = useRef<(HTMLImageElement | null)[]>([]), shown = useRef(first);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const advance = async () => {
      if (document.hidden) return;
      const next = (shown.current + 1) % count;
      // Switch only once the next photo is decoded, so the fade never waits on it halfway.
      try { await images.current[next]?.decode(); } catch { /* not loaded yet: show it anyway, it fades in as it arrives */ }
      if (cancelled) return;
      shown.current = next; setIndex(next);
    };
    const timer = setInterval(advance, interval);
    return () => { cancelled = true; clearInterval(timer); };
  }, [interval, count]);
  return <div className={`blue-photos ${className}`} aria-hidden="true">
    {blueHourScenes.map((scene, i) => <Image key={scene.src} ref={node => { images.current[i] = node; }} src={scene.src} alt="" fill sizes="100vw"
      priority={i === first} loading={i === first ? undefined : "eager"} fetchPriority={i === first ? "high" : "low"}
      className={i === index ? "is-current" : ""} style={{ "--kb-delay": `${-i * 7}s` } as React.CSSProperties} />)}
  </div>;
}

export function BlueHourScene() {
  const [theme] = usePreference("polar-night.theme", ["light", "dark", "system", "blue"] as const, "system");
  if (theme !== "blue") return null;
  return <div className="blue-hour-scene"><BlueHourPhotos offset={1} /><div className="blue-hour-veil" /></div>;
}
