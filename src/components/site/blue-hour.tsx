"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePreference } from "./preferences";
import { blueHourScenes } from "@/lib/bluehour";

/**
 * Real blue-hour photographs, one after another: each lingers ~18 s with a slow push-in, then
 * dissolves into the next. Still under reduced motion; paused while the tab is hidden.
 * Only three are mounted at a time — the one fading out, the one showing and the next (already
 * downloading) — each as a screen-sized WebP rather than the 1920 px JPEG, so the cover decodes and
 * composites a fraction of the pixels it used to.
 */
export function BlueHourPhotos({ className = "", interval = 18000, offset = 0 }: { className?: string; interval?: number; offset?: number }) {
  const count = blueHourScenes.length, first = offset % count;
  const [index, setIndex] = useState(first), [previous, setPrevious] = useState<number | null>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex(value => { setPrevious(value); return (value + 1) % count; }); }, interval);
    return () => clearInterval(timer);
  }, [interval, count]);
  const mounted = [...new Set([previous, index, (index + 1) % count].filter((i): i is number => i !== null))];
  return <div className={`blue-photos ${className}`} aria-hidden="true">
    {mounted.map(i => { const scene = blueHourScenes[i]; return <Image key={scene.src} src={scene.src} alt="" fill sizes="100vw" priority={i === first} className={i === index ? "is-current" : ""} />; })}
  </div>;
}

export function BlueHourScene() {
  const [theme] = usePreference("polar-night.theme", ["light", "dark", "system", "blue"] as const, "system");
  if (theme !== "blue") return null;
  return <div className="blue-hour-scene"><BlueHourPhotos offset={1} /><div className="blue-hour-veil" /></div>;
}
