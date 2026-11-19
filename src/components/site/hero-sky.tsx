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
 */
export function HeroSky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d"), hero = el?.parentElement;
    if (!el || !ctx || !hero) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, stars: Star[] = [], meteors: Meteor[] = [], frame = 0, visible = true, color = "0,0,0", dark = false;
    let nextMeteor = performance.now() + 6000 + Math.random() * 6000;
    const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, px: 0, py: 0, active: false };

    function readColor() {
      const value = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim();
      const hex = /^#([0-9a-f]{6})/i.exec(value)?.[1];
      color = hex ? [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).join(",") : "32,32,32";
      dark = document.documentElement.dataset.theme !== "light";
    }
    function resize() {
      const box = hero!.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
      width = box.width; height = box.height;
      el!.width = Math.round(width * ratio); el!.height = Math.round(height * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(36, Math.min(110, Math.round(width * height / 9500)));
      // A seeded scatter keeps the sky the same between resizes.
      let seed = 7;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      stars = Array.from({ length: count }, () => ({ x: random(), y: random(), r: .5 + random() * 1.1, depth: .25 + random() * .75, phase: random() * Math.PI * 2, speed: .4 + random() * 1.2 }));
      if (reduced.matches) draw(performance.now());
    }
    function position(star: Star) {
      return { x: star.x * width - pointer.px * star.depth * 14, y: star.y * height - pointer.py * star.depth * 10 };
    }
    function draw(now: number) {
      ctx!.clearRect(0, 0, width, height);
      const still = reduced.matches;
      pointer.x += (pointer.tx - pointer.x) * .14; pointer.y += (pointer.ty - pointer.y) * .14;
      const cx = pointer.active ? (pointer.tx / width - .5) : 0, cy = pointer.active ? (pointer.ty / height - .5) : 0;
      pointer.px += (cx - pointer.px) * .05; pointer.py += (cy - pointer.py) * .05;
      const base = dark ? .55 : .26, reach = 150;
      const points = stars.map(star => {
        const p = position(star);
        const twinkle = still ? .8 : .65 + .35 * Math.sin(now * .001 * star.speed + star.phase);
        const near = Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / reach);
        ctx!.fillStyle = `rgba(${color},${Math.min(1, base * twinkle * star.depth + near * .5)})`;
        ctx!.beginPath(); ctx!.arc(p.x, p.y, star.r * (1 + near * .7), 0, Math.PI * 2); ctx!.fill();
        return { ...p, near };
      });
      // Constellation: join nearby stars that both sit inside the pointer's glow.
      if (!still && pointer.active) {
        ctx!.lineWidth = .6;
        for (let i = 0; i < points.length; i++) {
          const a = points[i]; if (a.near <= 0) continue;
          for (let j = i + 1; j < points.length; j++) {
            const b = points[j]; if (b.near <= 0) continue;
            const gap = Math.hypot(a.x - b.x, a.y - b.y); if (gap > 110) continue;
            ctx!.strokeStyle = `rgba(${color},${Math.min(a.near, b.near) * (1 - gap / 110) * (dark ? .55 : .35)})`;
            ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.stroke();
          }
        }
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
    function loop(now: number) { frame = 0; if (!visible || document.hidden || reduced.matches) return; draw(now); frame = requestAnimationFrame(loop); }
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
    hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", leave); hero.addEventListener("click", click);
    document.addEventListener("visibilitychange", start); reduced.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); sizes.disconnect(); theme.disconnect();
      hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); hero.removeEventListener("click", click);
      document.removeEventListener("visibilitychange", start); reduced.removeEventListener("change", resize);
    };
  }, []);
  return <canvas ref={canvas} className="hero-sky" aria-hidden="true" />;
}
