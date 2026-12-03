"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { sceneNames, wallpaperSrc, wallpaperSrcSet, wallpapers, type Scene, type Wallpaper } from "@/lib/wallpapers";

const STAY = 10000, FADE = 2400;
const SIZES = "100vw";

/** Fetches and decodes a wallpaper at the size this screen picks, so its fade starts at once. */
function prepare(item: Wallpaper) {
  const image = new window.Image();
  image.sizes = SIZES; image.srcset = wallpaperSrcSet(item); image.src = wallpaperSrc(item);
  return image.decode().catch(() => {});
}

/** A fixed pseudo-random sequence, so the stars sit in the same places on the server and in the browser. */
function seeded(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const random = seeded(20261203);
const stars = Array.from({ length: 46 }, () => ({ x: random() * 100, y: random() * 48, size: 1 + random() * 1.8, delay: -random() * 6, period: 2.4 + random() * 3.6 }));
const meteors = [{ x: 18, y: 8, delay: 1.5 }, { x: 62, y: 4, delay: 6.5 }, { x: 40, y: 14, delay: 11 }];

/** Live touches drawn over each kind of scene: transform and opacity only, so the compositor runs them alone. */
function SceneMotion({ scene }: { scene: Scene }) {
  if (scene === "milkyway") return <div className="scene-motion is-milkyway">
    {stars.map((star, i) => <i key={i} className="twinkle" style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s`, animationDuration: `${star.period}s` }} />)}
    {meteors.map((meteor, i) => <b key={i} className="meteor" style={{ left: `${meteor.x}%`, top: `${meteor.y}%`, animationDelay: `${meteor.delay}s` }} />)}
  </div>;
  if (scene === "aurora") return <div className="scene-motion is-aurora"><i className="curtain is-a" /><i className="curtain is-b" /><i className="curtain is-c" /></div>;
  return <div className="scene-motion is-istanbul"><i className="haze is-a" /><i className="haze is-b" /><i className="shimmer" /></div>;
}

/**
 * The home cover: the Milky Way, the aurora and Istanbul at blue hour, dissolving one into the next.
 * Kept smooth:
 * - static, pre-sized WebP from this site, so nothing waits on an image server;
 * - only the current photo (and, during a fade, the one leaving) is on the page;
 * - the next photo is fetched early and decoded before its fade begins;
 * - each photo has one slow, unbroken camera move from the moment it arrives, so nothing jumps mid-fade,
 *   and a live touch of its own: twinkling stars and meteors, swaying aurora, drifting haze over the city;
 * - transform and opacity only; everything stops while the cover is scrolled away or the tab is hidden.
 */
export function WallpaperCover() {
  const en = useLocale() === "en";
  const [index, setIndex] = useState(0), [previous, setPrevious] = useState<number | null>(null), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current; if (!node) return;
    let visible = true;
    const update = () => setPaused(!visible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(node); document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const following = (index + 1) % wallpapers.length;
    const early = window.setTimeout(() => prepare(wallpapers[following]), 3000);
    const timer = window.setTimeout(async () => {
      await prepare(wallpapers[following]);
      if (cancelled) return;
      setPrevious(index); setIndex(following);
    }, STAY);
    return () => { cancelled = true; clearTimeout(early); clearTimeout(timer); };
  }, [paused, index]);

  // Once the fade is over, the photo that left is taken off the page.
  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), FADE + 200);
    return () => clearTimeout(timer);
  }, [previous]);

  const item = wallpapers[index];
  const mounted = previous === null || previous === index ? [index] : [previous, index];
  return <>
    <div ref={root} className="wallpaper-cover" data-paused={paused || undefined} aria-hidden="true">
      {mounted.map(i => {
        const wallpaper = wallpapers[i];
        return <figure key={wallpaper.id} className={`wallpaper${i === index ? " is-current" : ""}`} style={{ "--focus": wallpaper.focus, "--pan-x": `${wallpaper.pan[0]}%`, "--pan-y": `${wallpaper.pan[1]}%` } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static, pre-sized WebP: no optimiser round trip */}
          <img src={wallpaperSrc(wallpaper)} srcSet={wallpaperSrcSet(wallpaper)} sizes={SIZES} alt="" draggable={false} decoding="async" fetchPriority={i === 0 ? "high" : "low"} />
          <SceneMotion scene={wallpaper.scene} />
        </figure>;
      })}
    </div>
    <p className="wallpaper-credit" key={item.id}>
      <span className="wallpaper-scene">{en ? sceneNames[item.scene].en : sceneNames[item.scene].zh}</span>
      <span>{en ? item.place : item.placeZh}</span>
      <Link className="wallpaper-by" href="/credits">{item.author}</Link>
    </p>
  </>;
}
