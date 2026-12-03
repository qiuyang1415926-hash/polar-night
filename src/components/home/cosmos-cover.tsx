"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { bodies, epicUrl, sdoUrl, type Body } from "@/lib/celestial";

const STAY = 14000, FADE = 2400;

/**
 * The home cover: one celestial body at a time, slowly turning or drifting, then dissolving into the
 * next. Kept light so the page stays smooth:
 * - only the current body (and, for the length of a fade, the previous one) is on the page;
 * - the next picture is decoded before the switch, never in the middle of a fade;
 * - live NASA pictures are fetched only once the page is idle, and replace the site's own copy
 *   only after they have fully decoded;
 * - everything stops while the cover is scrolled away or the tab is hidden;
 * - all motion is transform/opacity, so it runs on the compositor.
 */
export function CosmosCover() {
  const en = useLocale() === "en";
  const [index, setIndex] = useState(0), [previous, setPrevious] = useState<number | null>(null);
  const [sources, setSources] = useState<Record<string, string>>({});
  const [live, setLive] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null), shown = useRef(0), sourcesRef = useRef(sources);
  useEffect(() => { sourcesRef.current = sources; }, [sources]);

  // Live pictures, once the page has settled.
  useEffect(() => {
    const controller = new AbortController();
    const large = devicePixelRatio > 1.5 && innerWidth > 1100 && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const take = async (body: Body, url: string) => {
      const image = new Image(); image.src = url;
      await image.decode();
      if (controller.signal.aborted) return;
      setSources(value => ({ ...value, [body.id]: url })); setLive(value => ({ ...value, [body.id]: true }));
    };
    const start = () => {
      for (const body of bodies) {
        if (body.live === "sdo-171" || body.live === "sdo-304") take(body, sdoUrl(body.live === "sdo-171" ? "0171" : "0304", large)).catch(() => {});
        if (body.live === "epic") epicUrl(controller.signal).then(({ url }) => take(body, url)).catch(() => {});
      }
    };
    // Safari has no requestIdleCallback: wait a moment instead.
    const idle = typeof requestIdleCallback === "function", handle = idle ? requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 2000);
    return () => { controller.abort(); if (idle) cancelIdleCallback(handle as number); else clearTimeout(handle); };
  }, []);

  // Pause while scrolled away or hidden.
  useEffect(() => {
    const node = root.current; if (!node) return;
    let visible = true;
    const update = () => setPaused(!visible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(node); document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  // The slow cycle.
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false, clear = 0;
    const timer = window.setInterval(async () => {
      const next = (shown.current + 1) % bodies.length, body = bodies[next];
      const image = new Image(); image.src = sourcesRef.current[body.id] ?? body.local;
      try { await image.decode(); } catch { /* show it anyway; it fades in as it arrives */ }
      if (cancelled) return;
      setPrevious(shown.current); shown.current = next; setIndex(next);
      clear = window.setTimeout(() => setPrevious(null), FADE + 200);
    }, STAY);
    return () => { cancelled = true; clearInterval(timer); clearTimeout(clear); };
  }, [paused]);

  const body = bodies[index];
  return <>
    <div ref={root} className="cosmos-cover" data-paused={paused || undefined} aria-hidden="true">
      {(previous === null || previous === index ? [index] : [previous, index]).map(i => {
        const item = bodies[i];
        return <figure key={item.id} className={`cosmos-body is-${item.motion}${i === index ? " is-current" : ""}`} style={{ "--glow": item.glow } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- live NASA pictures from other origins, swapped in after they decode */}
          <img src={sources[item.id] ?? item.local} alt="" decoding="async" fetchPriority={i === 0 ? "high" : "low"} draggable={false} />
        </figure>;
      })}
    </div>
    <p className="cosmos-credit" key={body.id}>
      {live[body.id] && <span className="cosmos-live">{en ? "Live" : "实时"}</span>}
      <span>{en ? body.name : body.nameZh}</span><span aria-hidden="true">·</span><span>{body.credit}</span>
    </p>
  </>;
}
