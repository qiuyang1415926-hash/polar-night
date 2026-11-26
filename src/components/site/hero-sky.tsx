"use client";
import { useEffect, useRef } from "react";

type Star = { x: number; y: number; r: number; depth: number; phase: number; speed: number };
type Meteor = { x: number; y: number; vx: number; vy: number; born: number; life: number };

/**
 * A faint sky behind the home title.
 * - Stars drift a little with the pointer (parallax by depth) and twinkle.
 * - Near the pointer, stars join into a passing constellation.
 * - Clicking empty sky sends a shooting star; now and then one crosses by itself.
 * Paused when off-screen or hidden; a single still frame with reduced motion.
 *
 * Kept cheap, because page scrolling (Lenis) runs on the same thread: drawn at 1.25x pixel density at
 * most, 30 fps unless the pointer is drawing a constellation, no drawing while the page scrolls, and
 * no allocations per frame.
 */
export function HeroSky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d"), hero = el?.parentElement;
    if (!el || !ctx || !hero) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, stars: Star[] = [], meteors: Meteor[] = [], frame = 0, visible = true, color = "0,0,0", dark = false;
    let nextMeteor = performance.now() + 6000 + Math.random() * 6000, lastDraw = 0, scrolling = 0;
    let px = new Float32Array(0), py = new Float32Array(0), pn = new Float32Array(0);
    const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, px: 0, py: 0, active: false };

    function readColor() {
      // The canvas's own text colour: white over the photo cover, ink on plain pages.
      const rgb = (getComputedStyle(el!).color.match(/\d+(\.\d+)?/g) ?? ["32", "32", "32"]).slice(0, 3).map(Number);
      color = rgb.join(",");
      dark = (rgb[0] * .3 + rgb[1] * .59 + rgb[2] * .11) > 128;
    }
    function resize() {
      const box = hero!.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 1.25);
      width = box.width; height = box.height;
      el!.width = Math.round(width * ratio); el!.height = Math.round(height * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(36, Math.min(110, Math.round(width * height / 9500)));
      // A seeded scatter keeps the sky the same between resizes.
      let seed = 7;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      stars = Array.from({ length: count }, () => ({ x: random(), y: random(), r: .5 + random() * 1.1, depth: .25 + random() * .75, phase: random() * Math.PI * 2, speed: .4 + random() * 1.2 }));
      px = new Float32Array(count); py = new Float32Array(count); pn = new Float32Array(count);
      if (reduced.matches) draw(performance.now());
    }
    function draw(now: number) {
      ctx!.clearRect(0, 0, width, height);
      const still = reduced.matches;
      pointer.x += (pointer.tx - pointer.x) * .14; pointer.y += (pointer.ty - pointer.y) * .14;
      const cx = pointer.active ? (pointer.tx / width - .5) : 0, cy = pointer.active ? (pointer.ty / height - .5) : 0;
      pointer.px += (cx - pointer.px) * .05; pointer.py += (cy - pointer.py) * .05;
      const base = dark ? .55 : .26, reach = 150;
      ctx!.fillStyle = ctx!.strokeStyle = `rgb(${color})`;
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i], x = star.x * width - pointer.px * star.depth * 14, y = star.y * height - pointer.py * star.depth * 10;
        const twinkle = still ? .8 : .65 + .35 * Math.sin(now * .001 * star.speed + star.phase);
        const near = pointer.active ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / reach) : 0;
        px[i] = x; py[i] = y; pn[i] = near;
        ctx!.globalAlpha = Math.min(1, base * twinkle * star.depth + near * .5);
        ctx!.beginPath(); ctx!.arc(x, y, star.r * (1 + near * .7), 0, Math.PI * 2); ctx!.fill();
      }
      ctx!.globalAlpha = 1;
      // Constellation: join nearby stars that both sit inside the pointer's glow.
      if (!still && pointer.active) {
        ctx!.lineWidth = .6;
        for (let i = 0; i < stars.length; i++) {
          if (pn[i] <= 0) continue;
          for (let j = i + 1; j < stars.length; j++) {
            if (pn[j] <= 0) continue;
            const gap = Math.hypot(px[i] - px[j], py[i] - py[j]); if (gap > 110) continue;
            ctx!.globalAlpha = Math.min(pn[i], pn[j]) * (1 - gap / 110) * (dark ? .55 : .35);
            ctx!.beginPath(); ctx!.moveTo(px[i], py[i]); ctx!.lineTo(px[j], py[j]); ctx!.stroke();
          }
        }
        ctx!.globalAlpha = 1;
      }
      if (still) return;
      if (now > nextMeteor) { launch(width * (.35 + Math.random() * .6), height * Math.random() * .35, now); nextMeteor = now + 9000 + Math.random() * 9000; }
      meteors = meteors.filter(meteor => now - meteor.born < meteor.life);
      for (const meteor of meteors) {
        const t = (now - meteor.born) / meteor.life, ease = 1 - Math.pow(1 - t, 2);
        const x = meteor.x + meteor.vx * ease, y = meteor.y + meteor.vy * ease;
        const tail = 90 * (1 - t * .6), length = Math.hypot(meteor.vx, meteor.vy);
        const gradient = ctx!.createLinearGradient(x, y, x - meteor.vx / length * tail, y - meteor.vy / length * tail);
        const alpha = Math.sin(Math.PI * t) * (dark ? .9 : .55);
        gradient.addColorStop(0, `rgba(${color},${alpha})`); gradient.addColorStop(1, `rgba(${color},0)`);
        ctx!.strokeStyle = gradient; ctx!.lineWidth = 1.4; ctx!.lineCap = "round";
        ctx!.beginPath(); ctx!.moveTo(x, y); ctx!.lineTo(x - meteor.vx / length * tail, y - meteor.vy / length * tail); ctx!.stroke();
      }
    }
    function launch(x: number, y: number, now = performance.now()) {
      const angle = Math.PI * (.72 + Math.random() * .1), distance = 220 + Math.random() * 160;
      meteors.push({ x, y, vx: Math.cos(angle) * distance, vy: Math.sin(angle) * distance, born: now, life: 900 + Math.random() * 400 });
    }
    function loop(now: number) {
      frame = 0; if (!visible || document.hidden || reduced.matches) return;
      // While the page scrolls, the sky holds still (the loop resumes when scrolling stops).
      if (now - scrolling < 160) { frame = requestAnimationFrame(loop); return; }
      // Twinkling needs no more than 30 fps; a constellation following the pointer gets every frame.
      if (pointer.active || meteors.length || now - lastDraw > 32) { lastDraw = now; draw(now); }
      frame = requestAnimationFrame(loop);
    }
    const scroll = () => { scrolling = performance.now(); };
    const start = () => { if (!frame && visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(loop); };

    const move = (event: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      pointer.tx = event.clientX - box.left; pointer.ty = event.clientY - box.top;
      if (!pointer.active) { pointer.x = pointer.tx; pointer.y = pointer.ty; pointer.active = true; }
    };
    const leave = () => { pointer.active = false; pointer.tx = pointer.ty = -1e4; };
    const click = (event: MouseEvent) => {
      if (reduced.matches || (event.target as Element).closest("a,button,input,select,textarea,summary,dialog,[role=dialog]")) return;
      const box = hero.getBoundingClientRect();
      launch(event.clientX - box.left, event.clientY - box.top);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    const sizes = new ResizeObserver(resize);
    const theme = new MutationObserver(() => { readColor(); if (reduced.matches) draw(performance.now()); });
    readColor(); resize(); start();
    observer.observe(hero); sizes.observe(hero);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("scroll", scroll, { passive: true }); hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", leave); hero.addEventListener("click", click);
    document.addEventListener("visibilitychange", start); reduced.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); sizes.disconnect(); theme.disconnect();
      removeEventListener("scroll", scroll); hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); hero.removeEventListener("click", click);
      document.removeEventListener("visibilitychange", start); reduced.removeEventListener("change", resize);
    };
  }, []);
  return <canvas ref={canvas} className="hero-sky" aria-hidden="true" />;
}
