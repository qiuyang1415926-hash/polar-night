"use client";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { View } from "@/lib/atlas-data";

/** The whole world in map units (equirectangular, the projection of projectLocation). */
export const W = 1000, H = 500;
const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Keeps the view on the map; a view taller than the world (a narrow, tall stage) sits centred. */
export function clampView(view: View, minW: number, ratio = .5): View {
  const w = Math.min(W, Math.max(minW, view.w)), h = w * ratio;
  return { w, x: Math.min(W - w, Math.max(0, view.x)), y: h >= H ? (H - h) / 2 : Math.min(H - h, Math.max(0, view.y)) };
}

/**
 * Pan and zoom for the dotted atlas: drag to pan, pinch or ⌘/Ctrl + scroll to zoom (plain scrolling
 * still scrolls the page), double-click to zoom in, and a short eased flight to any view. The stage's
 * shape comes from CSS; `ratio` (height ÷ width) follows it. A tap that did not move calls onTap with
 * the latitude and longitude under the finger.
 */
export function useAtlasView({ minW, initial, onTap }: { minW: number; initial?: View; onTap?: (latitude: number, longitude: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(() => initial ?? { x: 0, y: 0, w: W });
  const [size, setSize] = useState({ width: 1000, ratio: .5 });
  const viewRef = useRef(view), ratioRef = useRef(.5), animation = useRef(0), tap = useRef(onTap);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; distance: number; cx: number; cy: number; moved: boolean; many: boolean } | null>(null);
  useEffect(() => { tap.current = onTap; });
  /** State for rendering, ref for gestures that must read the latest view between renders. */
  const apply = (next: View) => { viewRef.current = next; setView(next); };
  const clamp = (next: View) => clampView(next, minW, ratioRef.current);

  /** Zoom by `factor` keeping the point under (clientX, clientY) fixed. */
  function zoomed(current: View, rect: DOMRect, clientX: number, clientY: number, factor: number): View {
    const r = ratioRef.current, fx = (clientX - rect.left) / rect.width, fy = (clientY - rect.top) / rect.height;
    const px = current.x + fx * current.w, py = current.y + fy * current.w * r;
    const w = Math.min(W, Math.max(minW, current.w * factor));
    return clampView({ w, x: px - fx * w, y: py - fy * w * r }, minW, r);
  }

  useEffect(() => {
    const node = box.current; if (!node) return;
    const measure = () => {
      const ratio = node.clientWidth ? node.clientHeight / node.clientWidth : .5;
      ratioRef.current = ratio || .5; setSize({ width: node.clientWidth, ratio: ratioRef.current });
      apply(clampView(viewRef.current, minW, ratioRef.current));
    };
    measure(); // at once, so a view set on mount already fits the stage's shape
    const observer = new ResizeObserver(measure); observer.observe(node);
    // Zoom only on pinch (ctrlKey) or ⌘/Ctrl + wheel, so the page never gets stuck under the map.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault(); cancelAnimationFrame(animation.current);
      apply(zoomed(viewRef.current, node.getBoundingClientRect(), event.clientX, event.clientY, Math.exp(event.deltaY * .0025)));
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => { observer.disconnect(); node.removeEventListener("wheel", wheel); cancelAnimationFrame(animation.current); };
  }, [minW]); // eslint-disable-line react-hooks/exhaustive-deps -- apply and zoomed only touch refs and setState

  function zoomAt(clientX: number, clientY: number, factor: number) {
    cancelAnimationFrame(animation.current);
    apply(zoomed(viewRef.current, box.current!.getBoundingClientRect(), clientX, clientY, factor));
  }
  /** Zoom about the middle of the stage, as the − and ＋ buttons do. */
  function zoomCenter(factor: number) { const rect = box.current!.getBoundingClientRect(); zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, factor); }
  function flyTo(target: View, duration = 750) {
    cancelAnimationFrame(animation.current);
    const from = viewRef.current, to = clamp(target);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(to); return; }
    // Long flights between far-apart zooms ease in log space, so the zoom feels even all the way.
    const lw0 = Math.log(from.w), lw1 = Math.log(to.w);
    let start = -1;
    const step = (now: number) => {
      if (start < 0) start = now;
      const p = ease(Math.min(1, (now - start) / duration));
      apply({ x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p, w: Math.exp(lw0 + (lw1 - lw0) * p) });
      if (p < 1) animation.current = requestAnimationFrame(step);
    };
    animation.current = requestAnimationFrame(step);
  }
  /** A view of width `w` centred on a point in map units. */
  const around = (x: number, y: number, w: number): View => ({ w, x: x - w / 2, y: y - w * ratioRef.current / 2 });

  const end = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = gesture.current;
    pointers.current.delete(event.pointerId);
    // One finger of a pinch lifted: carry on panning from where the other finger is, without a jump.
    if (pointers.current.size) { const list = [...pointers.current.values()]; gesture.current = { view: viewRef.current, distance: 0, cx: list[0].x, cy: list[0].y, moved: true, many: true }; return; }
    gesture.current = null;
    if (event.type !== "pointerup" || !start || start.moved || start.many || !tap.current) return;
    const rect = event.currentTarget.getBoundingClientRect(), current = viewRef.current;
    const x = current.x + (event.clientX - rect.left) / rect.width * current.w, y = current.y + (event.clientY - rect.top) / rect.height * current.w * ratioRef.current;
    if (y < 0 || y > H) return;
    tap.current(90 - y / H * 180, x / W * 360 - 180);
  };
  const handlers = {
    onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
      if ((event.target as Element).closest("button, a, input, select, textarea, label")) return;
      event.currentTarget.setPointerCapture(event.pointerId); pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY }); cancelAnimationFrame(animation.current);
      const list = [...pointers.current.values()];
      gesture.current = { view: viewRef.current, distance: list.length > 1 ? Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y) : 0, cx: list.reduce((s, p) => s + p.x, 0) / list.length, cy: list.reduce((s, p) => s + p.y, 0) / list.length, moved: gesture.current?.moved ?? false, many: list.length > 1 || (gesture.current?.many ?? false) };
    },
    onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      if (!pointers.current.has(event.pointerId) || !start) return;
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const list = [...pointers.current.values()], rect = event.currentTarget.getBoundingClientRect(), r = ratioRef.current;
      const cx = list.reduce((s, p) => s + p.x, 0) / list.length, cy = list.reduce((s, p) => s + p.y, 0) / list.length;
      if (Math.hypot(cx - start.cx, cy - start.cy) > 4) start.moved = true;
      let w = start.view.w;
      if (list.length > 1 && start.distance) w = start.view.w * start.distance / Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
      w = Math.min(W, Math.max(minW, w));
      const anchor = { x: start.view.x + (start.cx - rect.left) / rect.width * start.view.w, y: start.view.y + (start.cy - rect.top) / rect.height * start.view.w * r };
      apply(clampView({ w, x: anchor.x - (cx - rect.left) / rect.width * w, y: anchor.y - (cy - rect.top) / rect.height * w * r }, minW, r));
    },
    onPointerUp: end,
    onPointerCancel: end,
    onDoubleClick(event: ReactMouseEvent<HTMLDivElement>) { if (!(event.target as Element).closest("button, a, input, select, textarea, label")) zoomAt(event.clientX, event.clientY, 1 / 2); },
  };

  /** Where a point in map units sits on the stage, in percent (for HTML pins and labels over the <svg>). */
  const position = (x: number, y: number) => ({ left: `${(x - view.x) / view.w * 100}%`, top: `${(y - view.y) / (view.w * size.ratio) * 100}%` });
  return { box, view, width: size.width, ratio: size.ratio, currentRatio: () => ratioRef.current, apply: (next: View) => apply(clamp(next)), flyTo, zoomAt, zoomCenter, around, handlers, position, cancel: () => cancelAnimationFrame(animation.current) };
}
