"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePreference } from "./preferences";
import { blueHourScenes } from "@/lib/bluehour";

/**
 * Real blue-hour photographs, one after another: each lingers ~18 s with a slow push-in, then
 * dissolves into the next. Still under reduced motion; paused while the tab is hidden.
 */
export function BlueHourPhotos({ className = "", interval = 18000, offset = 0 }: { className?: string; interval?: number; offset?: number }) {
  const [index, setIndex] = useState(offset % blueHourScenes.length);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex(value => (value + 1) % blueHourScenes.length); }, interval);
    return () => clearInterval(timer);
  }, [interval]);
  return <div className={`blue-photos ${className}`} aria-hidden="true">
    {blueHourScenes.map((scene, i) => <Image key={scene.src} src={scene.src} alt="" fill sizes="100vw" unoptimized priority={i === offset % blueHourScenes.length} className={i === index ? "is-current" : ""} />)}
  </div>;
}

export function BlueHourScene() {
  const [theme] = usePreference("polar-night.theme", ["light", "dark", "system", "blue"] as const, "system");
  if (theme !== "blue") return null;
  return <div className="blue-hour-scene"><BlueHourPhotos offset={1} /><div className="blue-hour-veil" /></div>;
}
