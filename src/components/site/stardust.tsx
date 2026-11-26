"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { usePreference } from "./preferences";

type Mote = { x: number; y: number; vx: number; vy: number; life: number; size: number };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number; length: number };
/**
 * Two small pleasures on one canvas over the page:
 * - stardust that trails the mouse (desktop, can be turned off under Theme);
 * - a meteor shower, summoned by ↑↑↓↓←→←→BA or by typing "stars".
 * The loop only runs while something is still glowing.
 */
export function Stardust() {
  const [enabled] = usePreference("polar-night.stardust", ["on", "off"] as const, "on");
  const canvas = useRef<HTMLCanvasElement>(null), on = useRef(enabled === "on");
  // No trail over the studio: a full-screen canvas repainting on every mouse move makes long forms feel heavy.
  const studio = /^\/(admin|account)(\/|$)/.test(usePathname() ?? "");
  useEffect(() => { on.current = enabled === "on" && !studio; }, [enabled, studio]);
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d"); if (!el || !ctx) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(pointer: fine)").matches;
    let motes: Mote[] = [], meteors: Meteor[] = [], frame = 0, last = 0, colour = "255,255,255", typed = "", keys: string[] = [];
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const size = () => { el.width = innerWidth * ratio; el.height = innerHeight * ratio; ctx.setTransform(ratio, 0, 0, ratio, 0, 0); };
    const readColour = () => { const theme = document.documentElement.dataset.theme; colour = theme === "light" ? "120,140,220" : "235,240,255"; };
    const loop = (now: number) => {
      const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight); ctx.globalCompositeOperation = "lighter";
      motes = motes.filter(m => (m.life -= dt * 1.4) > 0);
      for (const m of motes) { m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 18 * dt; ctx.fillStyle = `rgba(${colour},${m.life * .8})`; ctx.beginPath(); ctx.arc(m.x, m.y, m.size * m.life, 0, Math.PI * 2); ctx.fill(); }
      meteors = meteors.filter(m => (m.life -= dt * .7) > 0 && m.y < innerHeight + 200);
      for (const m of meteors) {
        m.x += m.vx * dt; m.y += m.vy * dt;
        const tail = ctx.createLinearGradient(m.x, m.y, m.x - m.vx / 900 * m.length, m.y - m.vy / 900 * m.length);
        tail.addColorStop(0, `rgba(${colour},${Math.min(1, m.life * 1.5)})`); tail.addColorStop(1, `rgba(${colour},0)`);
        ctx.strokeStyle = tail; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx / 900 * m.length, m.y - m.vy / 900 * m.length); ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      frame = motes.length || meteors.length ? requestAnimationFrame(loop) : 0; if (!frame) last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
    const move = (event: PointerEvent) => {
      if (!on.current || !fine || event.pointerType !== "mouse" || motes.length > 120) return;
      for (let i = 0; i < 2; i++) motes.push({ x: event.clientX, y: event.clientY, vx: (Math.random() - .5) * 40, vy: (Math.random() - .5) * 40 - 10, life: .6 + Math.random() * .5, size: .8 + Math.random() * 1.8 });
      wake();
    };
    const shower = () => { readColour(); for (let i = 0; i < 26; i++) { const speed = 700 + Math.random() * 500; meteors.push({ x: Math.random() * innerWidth * 1.2, y: -Math.random() * innerHeight * .8, vx: -speed * .45, vy: speed, life: 1 + Math.random() * .8, length: 120 + Math.random() * 140 }); } wake(); };
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    const key = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest?.("input,textarea,[contenteditable]")) return;
      keys = [...keys, event.key.length === 1 ? event.key.toLowerCase() : event.key].slice(-10); typed = (typed + (event.key.length === 1 ? event.key.toLowerCase() : "")).slice(-5);
      if (keys.join() === konami.join() || typed === "stars") { keys = []; typed = ""; shower(); }
    };
    size(); readColour();
    const theme = new MutationObserver(readColour); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("resize", size); addEventListener("pointermove", move, { passive: true }); addEventListener("keydown", key);
    addEventListener("polar-night-meteors", shower);
    return () => { cancelAnimationFrame(frame); theme.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", move); removeEventListener("keydown", key); removeEventListener("polar-night-meteors", shower); };
  }, []);
  return <canvas ref={canvas} className="stardust-canvas" aria-hidden="true" />;
}
