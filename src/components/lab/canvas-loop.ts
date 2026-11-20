"use client";
import { useEffect, useRef } from "react";

export type Frame = { ctx: CanvasRenderingContext2D; width: number; height: number; dt: number; time: number };
/**
 * A canvas that sizes itself to its box (sharp on retina), runs `draw` every frame only while it
 * is on screen and the tab is visible, and draws a single frame under reduced motion.
 * `setup` runs on mount and on every resize, so simulations can (re)seed to the new size.
 */
export function useCanvasLoop(draw: (frame: Frame) => void, setup?: (width: number, height: number) => void) {
  const canvas = useRef<HTMLCanvasElement>(null), drawRef = useRef(draw), setupRef = useRef(setup);
  useEffect(() => { drawRef.current = draw; setupRef.current = setup; });
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d"); if (!el || !ctx) return;
    let frame = 0, last = 0, time = 0, visible = true, width = 0, height = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const box = el.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
      width = box.width; height = box.height; el.width = Math.round(width * ratio); el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); setupRef.current?.(width, height);
      if (reduced) drawRef.current({ ctx, width, height, dt: 1 / 60, time });
    };
    const loop = (now: number) => {
      frame = 0; if (!visible || document.hidden || reduced) return;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; time += dt;
      drawRef.current({ ctx, width, height, dt, time }); frame = requestAnimationFrame(loop);
    };
    const start = () => { if (!frame && visible && !document.hidden && !reduced) { last = 0; frame = requestAnimationFrame(loop); } };
    const sizes = new ResizeObserver(resize); sizes.observe(el);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); }); seen.observe(el);
    document.addEventListener("visibilitychange", start);
    resize(); start();
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect(); document.removeEventListener("visibilitychange", start); };
  }, []);
  return canvas;
}
