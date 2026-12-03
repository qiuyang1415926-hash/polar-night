"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { bodies, distanceNow, formatDistance, srcSet, type Body } from "@/lib/celestial";

const STAY = 13000, FADE = 2200;
const noop = () => () => {};
const sizes = (body: Body) => body.aspect > 1.5 ? "(max-width: 760px) 170vw, min(128vh, 90vw)" : "(max-width: 760px) 112vw, min(88vh, 60vw)";
/** Fetches and decodes a body's picture at the size this screen picks, so its fade starts at once. */
function prepare(body: Body) {
  const image = new window.Image();
  image.sizes = sizes(body); image.srcset = srcSet(body); image.src = body.src;
  return image.decode().catch(() => {});
}

/**
 * The home cover: one body of the solar system at a time, drifting slowly, then dissolving into the next.
 * Kept light so the page stays smooth:
 * - the pictures are this site's own: cut out, graded to one tone, saved as small WebP at two sizes and
 *   served as static files, so nothing waits on an image server;
 * - only the current body (and, during a fade, the previous one) is on the page;
 * - the next picture is fetched at the size this screen needs and decoded before the switch;
 * - everything stops while the cover is scrolled away or the tab is hidden;
 * - motion is transform and opacity only, which the compositor runs without the main thread.
 */
export function CosmosCover() {
  const en = useLocale() === "en";
  const [index, setIndex] = useState(0), [previous, setPrevious] = useState<number | null>(null), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // The distance is worked out on the visitor's clock, after hydration, so server and browser agree.
  const client = useSyncExternalStore(noop, () => true, () => false);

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
    const following = (index + 1) % bodies.length;
    // The next body is fetched while this one is on show, and decoded again just before the switch.
    const early = window.setTimeout(() => prepare(bodies[following]), 2500);
    const timer = window.setTimeout(async () => {
      await prepare(bodies[following]);
      if (cancelled) return;
      setPrevious(index); setIndex(following);
    }, STAY);
    return () => { cancelled = true; clearTimeout(early); clearTimeout(timer); };
  }, [paused, index]);

  // Once the fade is over, the body that left is taken off the page.
  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), FADE + 200);
    return () => clearTimeout(timer);
  }, [previous]);

  const body = bodies[index];
  const mounted = previous === null || previous === index ? [index] : [previous, index];
  const distance = client && body.id !== "earth" ? formatDistance(distanceNow(body.id), en) : "";
  return <>
    <div ref={root} className="cosmos-cover" data-paused={paused || undefined} aria-hidden="true">
      {mounted.map(i => {
        const item = bodies[i], wide = item.aspect > 1.5;
        return <figure key={item.id} className={`cosmos-body${wide ? " is-wide" : ""}${i === index ? " is-current" : ""}`} style={{ "--glow": item.glow, "--aspect": item.aspect, "--scale": item.scale ?? 1 } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static, pre-sized WebP: no optimiser round trip */}
          <img src={item.src} srcSet={srcSet(item)} sizes={sizes(item)} alt="" draggable={false} decoding="async" fetchPriority={i === 0 ? "high" : "low"} />
        </figure>;
      })}
    </div>
    <p className="cosmos-credit" key={body.id}>
      <span className="cosmos-name">{en ? body.name : body.nameZh}</span>
      {body.id === "earth" ? <span>{en ? "you are here" : "你在这里"}</span> : distance && <span>{en ? `${distance} away, right now` : `此刻距你 ${distance}`}</span>}
      <span className="cosmos-by">{body.credit}</span>
    </p>
  </>;
}
