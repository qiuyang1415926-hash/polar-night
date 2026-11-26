"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { projectLocation } from "@/lib/locations";
import { worldDots } from "@/lib/world-dots";
import { nightPath, subsolarPoint, sunAltitude } from "@/lib/terminator";
import { formatAdded, type LibraryItem } from "@/lib/media-library";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { MediaGrid } from "./media-grid";
import { AtlasLabels, AtlasPaths, dotOpacity, useAtlasDetail } from "./atlas-detail";
import { placeFromLabel } from "@/lib/atlas-data";

// MIN_W 5 is about 1.8° of longitude across: close enough to tell one county from the next.
const W = 1000, H = 500, MIN_W = 5;
type View = { x: number; y: number; w: number };
type Place = { id: string; x: number; y: number; items: LibraryItem[] };

const clampView = (view: View): View => {
  const w = Math.min(W, Math.max(MIN_W, view.w)), h = w / 2;
  return { w, x: Math.min(W - w, Math.max(0, view.x)), y: Math.min(H - h, Math.max(0, view.y)) };
};
/** 0°, 0° is the empty default, not a real place in the Gulf of Guinea. */
const mapped = (item: LibraryItem) => Boolean(item.location && !(item.location.latitude === 0 && item.location.longitude === 0));
const thumb = (item: LibraryItem) => item.kind === "photo" ? item.adminThumbSrc ?? item.previewSrc ?? item.thumbSrc ?? item.src : item.poster;
/** Zoom by `factor` keeping the point under the cursor fixed. */
function zoomView(current: View, rect: DOMRect, clientX: number, clientY: number, factor: number): View {
  const px = current.x + (clientX - rect.left) / rect.width * current.w, py = current.y + (clientY - rect.top) / rect.height * current.w / 2;
  const w = Math.min(W, Math.max(MIN_W, current.w * factor));
  return clampView({ w, x: px - (px - current.x) * w / current.w, y: py - (py - current.y) * w / current.w });
}
const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * A dotted atlas of where photographs were taken, under tonight's real day-and-night line.
 * Drag to pan; pinch or ⌘/Ctrl + scroll to zoom (plain scrolling still scrolls the page).
 * Nearby places gather into clusters; a dashed trail joins them in the order they were added.
 */
export function MemoryMap({ items }: { items: LibraryItem[] }) {
  const locale = useLocale(), t = translator(locale);
  const [view, setView] = useState<View>({ x: 0, y: 0, w: W });
  const detail = useAtlasDetail(view.w);
  // A photo with a place name but no coordinates is put where that name is (杭州, 青川县…).
  const located = useMemo(() => items.filter(item => item.location).sort((a, b) => (a.addedAt ?? "").localeCompare(b.addedAt ?? "")).map(item => {
    if (mapped(item) || !detail.places.length) return item;
    const hit = placeFromLabel(detail.places, item.location!.label);
    return hit ? { ...item, location: { ...item.location!, latitude: hit.lat, longitude: hit.lon } } : item;
  }), [items, detail.places]);
  const [now, setNow] = useState(() => new Date());
  const [width, setWidth] = useState(1000);
  const [trail, setTrail] = useState(true);
  const [active, setActive] = useState<string | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null), viewRef = useRef(view), animation = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>()), gesture = useRef<{ view: View; distance: number; cx: number; cy: number } | null>(null);
  /** State for rendering, ref for gestures that must read the latest view between renders. */
  const apply = (next: View) => { viewRef.current = next; setView(next); };

  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    const node = box.current; if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth)); observer.observe(node);
    // Zoom only on pinch (ctrlKey) or ⌘/Ctrl + wheel, so the page never gets stuck under the map.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault(); cancelAnimationFrame(animation.current);
      const next = zoomView(viewRef.current, node.getBoundingClientRect(), event.clientX, event.clientY, Math.exp(event.deltaY * .0025));
      viewRef.current = next; setView(next);
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => { observer.disconnect(); node.removeEventListener("wheel", wheel); };
  }, []);

  function zoomAt(clientX: number, clientY: number, factor: number) {
    cancelAnimationFrame(animation.current);
    apply(zoomView(viewRef.current, box.current!.getBoundingClientRect(), clientX, clientY, factor));
  }
  function flyTo(target: View) {
    cancelAnimationFrame(animation.current);
    const from = viewRef.current, to = clampView(target);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(to); return; }
    let start = -1;
    const step = (now: number) => {
      if (start < 0) start = now;
      const p = ease(Math.min(1, (now - start) / 750));
      apply({ x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p, w: from.w + (to.w - from.w) * p });
      if (p < 1) animation.current = requestAnimationFrame(step);
    };
    animation.current = requestAnimationFrame(step);
  }
  const focus = (place: Place, zoom = 6) => { setActive(place.id); flyTo({ w: W / zoom, x: place.x - W / zoom / 2, y: place.y - W / zoom / 4 }); };

  // Clusters keep pins from overlapping at the current zoom.
  const scale = width / view.w;
  const places = useMemo(() => {
    const radius = 30 / scale, list: Place[] = [];
    for (const item of located.filter(mapped)) {
      const point = projectLocation(item.location!.latitude, item.location!.longitude);
      const near = list.find(place => Math.hypot(place.x - point.x, place.y - point.y) < radius);
      if (near) { near.items.push(item); const n = near.items.length; near.x += (point.x - near.x) / n; near.y += (point.y - near.y) / n; }
      else list.push({ id: item.id, x: point.x, y: point.y, items: [item] });
    }
    return list;
  }, [located, scale]);
  const sun = subsolarPoint(now), sunPoint = projectLocation(sun.latitude, sun.longitude);
  const dots = useMemo(() => {
    let day = "", night = "";
    for (const dot of worldDots) { const segment = `M${dot.x.toFixed(1)} ${dot.y.toFixed(1)}h0`; if (sunAltitude(dot.lat, dot.lon, sun) > -.05) day += segment; else night += segment; }
    return { day, night };
  }, [sun.latitude, sun.longitude]); // eslint-disable-line react-hooks/exhaustive-deps -- sun is derived from these two numbers
  const route = located.filter(mapped).map(item => projectLocation(item.location!.latitude, item.location!.longitude));
  const dotSize = 3.3 * Math.sqrt(view.w / W);
  const position = (x: number, y: number): CSSProperties => ({ left: `${(x - view.x) / view.w * 100}%`, top: `${(y - view.y) / (view.w / 2) * 100}%` });
  const focused = places.find(place => place.id === active) ?? places.find(place => place.items.some(item => item.id === active));
  const clock = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "zh-CN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" }).format(now);
  const zoomed = view.w < W - 1;

  return <section className="memory-map atlas">
    <div className="section-heading atlas-heading"><div><h2>{t("记忆地图", "Memory map")}</h2><p className="atlas-sub">{t(`北京时间 ${clock} · 白昼与黑夜此刻的分界`, `${clock} in Shanghai · where day meets night right now`)}</p></div>
      <div className="atlas-controls"><button aria-pressed={trail} onClick={() => setTrail(value => !value)}>{t("足迹连线", "Trail")}</button><button aria-label={t("缩小地图", "Zoom out")} disabled={!zoomed} onClick={() => { const r = box.current!.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 2); }}>−</button><button aria-label={t("放大地图", "Zoom in")} disabled={view.w <= MIN_W + 1} onClick={() => { const r = box.current!.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 2); }}>＋</button><button disabled={!zoomed} onClick={() => { setActive(null); flyTo({ x: 0, y: 0, w: W }); }}>{t("全球", "World")}</button></div>
    </div>
    <div ref={box} className={`atlas-stage${zoomed ? " is-zoomed" : ""}`} data-lenis-prevent
      onPointerDown={event => { if ((event.target as Element).closest("button")) return; event.currentTarget.setPointerCapture(event.pointerId); pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY }); cancelAnimationFrame(animation.current); const list = [...pointers.current.values()]; gesture.current = { view: viewRef.current, distance: list.length > 1 ? Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y) : 0, cx: list.reduce((s, p) => s + p.x, 0) / list.length, cy: list.reduce((s, p) => s + p.y, 0) / list.length }; }}
      onPointerMove={event => {
        if (!pointers.current.has(event.pointerId) || !gesture.current) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const list = [...pointers.current.values()], start = gesture.current, rect = event.currentTarget.getBoundingClientRect();
        const cx = list.reduce((s, p) => s + p.x, 0) / list.length, cy = list.reduce((s, p) => s + p.y, 0) / list.length;
        let w = start.view.w;
        if (list.length > 1 && start.distance) w = start.view.w * start.distance / Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
        w = Math.min(W, Math.max(MIN_W, w));
        const anchor = { x: start.view.x + (start.cx - rect.left) / rect.width * start.view.w, y: start.view.y + (start.cy - rect.top) / rect.height * start.view.w / 2 };
        apply(clampView({ w, x: anchor.x - (cx - rect.left) / rect.width * w, y: anchor.y - (cy - rect.top) / rect.height * w / 2 }));
      }}
      onPointerUp={event => { pointers.current.delete(event.pointerId); gesture.current = null; }} onPointerCancel={event => { pointers.current.delete(event.pointerId); gesture.current = null; }}
      onDoubleClick={event => zoomAt(event.clientX, event.clientY, 1 / 2)}>
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.w / 2}`} role="img" aria-label={t("世界点阵地图，显示照片地点与此刻的昼夜分布", "Dotted world map with photo places and today's day and night")} preserveAspectRatio="xMidYMid meet">
        <defs><filter id="atlas-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9" /></filter><radialGradient id="atlas-sun"><stop offset="0" stopColor="#ffd98a" stopOpacity=".9" /><stop offset=".35" stopColor="#ffc56b" stopOpacity=".35" /><stop offset="1" stopColor="#ffc56b" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} className="atlas-sea" />
        {[-60, -30, 0, 30, 60].map(lat => <line key={lat} x1="0" x2={W} y1={(90 - lat) / 180 * H} y2={(90 - lat) / 180 * H} className={lat === 0 ? "atlas-equator" : "atlas-grid"} vectorEffect="non-scaling-stroke" />)}
        <AtlasPaths layers={detail.layers} w={view.w} />
        <path d={nightPath(sun)} className="atlas-night" filter="url(#atlas-soft)" />
        <g style={{ opacity: dotOpacity(view.w) }}><path d={dots.day} className="atlas-dots" strokeWidth={dotSize} /><path d={dots.night} className="atlas-dots is-night" strokeWidth={dotSize} /></g>
        <circle cx={sunPoint.x} cy={sunPoint.y} r={46 * Math.sqrt(view.w / W)} fill="url(#atlas-sun)" />
        {trail && route.length > 1 && <polyline key={route.length} points={route.map(p => `${p.x},${p.y}`).join(" ")} className="atlas-trail" vectorEffect="non-scaling-stroke" />}
      </svg>
      {places.map((place, index) => {
        const cover = place.items[0], label = cover.location!.label || t("未命名地点", "Unnamed place");
        return <button key={place.id} className={`atlas-pin${place.items.length > 1 ? " is-cluster" : ""}${focused?.id === place.id ? " is-active" : ""}`} style={{ ...position(place.x, place.y), "--i": index } as CSSProperties}
          onClick={() => place.items.length > 1 && scale < 6 ? focus(place, Math.min(W / MIN_W, (W / view.w) * 2.4)) : focused?.id === place.id ? setOpened(cover.id) : focus(place)}
          aria-label={place.items.length > 1 ? t(`${place.items.length} 张影像，靠近 ${label}`, `${place.items.length} images near ${label}`) : t(`${label}：${cover.title}`, `${label}: ${cover.title}`)}>
          <span className="atlas-pin-dot">{place.items.length > 1 ? place.items.length : ""}</span>
          <span className="atlas-card" aria-hidden="true">
            <span className="atlas-card-images">{place.items.slice(0, 3).map(item => thumb(item) ? <Image key={item.id} unoptimized src={thumb(item)!} alt="" width={120} height={90} /> : <i key={item.id} />)}</span>
            <strong>{label}</strong><small>{place.items.length > 1 ? t(`${place.items.length} 张影像 · 点击靠近`, `${place.items.length} images · click to zoom`) : `${cover.title}${cover.addedAt ? ` · ${formatAdded(cover.addedAt, locale)}` : ""}`}</small>
          </span>
        </button>;
      })}
      <AtlasLabels places={detail.places} view={view} width={width} locale={locale} />
      <span className="atlas-sun-label" style={position(sunPoint.x, sunPoint.y)}>{t("太阳直射", "Sun overhead")}</span>
    </div>
    {!located.length ? <p className="quiet-note atlas-empty">{t("还没有带地点的公开照片。在后台为照片添加地点后，它们会亮在这张地图上。", "No photos with places yet. Add a place to a photo in the studio and it will light up here.")}</p> :
      <div className="atlas-places">{located.map(item => <div key={item.id} className={`atlas-place${focused?.items.some(entry => entry.id === item.id) ? " is-active" : ""}`}><button className="atlas-place-main" onClick={() => { if (!mapped(item)) return; const point = projectLocation(item.location!.latitude, item.location!.longitude); setActive(item.id); flyTo({ w: W / 6, x: point.x - W / 12, y: point.y - W / 24 }); }}>
        <span className="atlas-place-thumb">{thumb(item) && <Image unoptimized src={thumb(item)!} alt="" width={96} height={96} />}</span>
        <span><strong>{item.location!.label || t("未命名地点", "Unnamed place")}</strong><small>{mapped(item) ? `${item.title}${item.addedAt ? ` · ${formatAdded(item.addedAt, locale)}` : ""}` : t("还没有坐标 · 可在后台补上", "No coordinates yet · add them in the studio")}</small></span>
      </button><button className="atlas-open" onClick={() => setOpened(item.id)}>{t("看照片", "View")} ↗</button></div>)}</div>}
    {opened && <div className="map-selected atlas-viewer"><MediaGrid key={opened} items={located} initialSelectedId={opened} onClose={() => setOpened(null)} /></div>}
  </section>;
}
