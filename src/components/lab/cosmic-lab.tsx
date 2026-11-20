"use client";
import { useRef, useState } from "react";
import { useT } from "@/components/locale-provider";
import { useCanvasLoop } from "./canvas-loop";

/* ---------------------------------------------------------------------------------------------
 * Gravity slingshot: drag to launch planets around a star. Semi-implicit Euler with substeps;
 * planets pull on each other a little; a planet that falls into the star flashes and is gone.
 * ------------------------------------------------------------------------------------------- */
type Body = { x: number; y: number; vx: number; vy: number; hue: number; r: number };
function Gravity() {
  const t = useT(), bodies = useRef<Body[]>([]), drag = useRef<{ x0: number; y0: number; x: number; y: number } | null>(null), size = useRef({ w: 600, h: 400 }), flashes = useRef<{ x: number; y: number; life: number }[]>([]);
  const STAR = 9000, [count, setCount] = useState(0);
  const orbit = (w: number, h: number) => { const r = 60 + Math.random() * Math.min(w, h) * .38, a = Math.random() * Math.PI * 2, v = Math.sqrt(STAR / r) * (Math.random() < .5 ? 1 : -1); return { x: w / 2 + Math.cos(a) * r, y: h / 2 + Math.sin(a) * r, vx: -Math.sin(a) * v, vy: Math.cos(a) * v, hue: Math.random() * 360, r: 2.5 + Math.random() * 2.5 }; };
  const canvas = useCanvasLoop(({ ctx, width: w, height: h, dt }) => {
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = "rgba(5,8,22,.07)"; ctx.fillRect(0, 0, w, h);
    const steps = 6, d = dt / steps;
    for (let s = 0; s < steps; s++) for (const b of bodies.current) {
      let ax = 0, ay = 0; const dx = cx - b.x, dy = cy - b.y, r2 = dx * dx + dy * dy + 40, f = STAR / (r2 * Math.sqrt(r2)); ax += dx * f; ay += dy * f;
      for (const o of bodies.current) if (o !== b) { const ox = o.x - b.x, oy = o.y - b.y, q = ox * ox + oy * oy + 200, g = 40 / (q * Math.sqrt(q)); ax += ox * g; ay += oy * g; }
      b.vx += ax * d; b.vy += ay * d; b.x += b.vx * d; b.y += b.vy * d;
    }
    bodies.current = bodies.current.filter(b => { const fell = Math.hypot(b.x - cx, b.y - cy) < 14, lost = Math.abs(b.x - cx) > w * 3 || Math.abs(b.y - cy) > h * 3; if (fell) flashes.current.push({ x: cx, y: cy, life: 1 }); return !fell && !lost; });
    if (bodies.current.length !== count) setCount(bodies.current.length);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 46); glow.addColorStop(0, "rgba(255,236,190,1)"); glow.addColorStop(.25, "rgba(255,190,110,.55)"); glow.addColorStop(1, "rgba(255,160,80,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
    for (const b of bodies.current) { ctx.fillStyle = `hsl(${b.hue} 80% 72%)`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
    for (const f of flashes.current) { ctx.strokeStyle = `rgba(255,220,170,${f.life})`; ctx.beginPath(); ctx.arc(f.x, f.y, 14 + (1 - f.life) * 60, 0, Math.PI * 2); ctx.stroke(); f.life -= dt * 1.4; }
    flashes.current = flashes.current.filter(f => f.life > 0);
    const p = drag.current;
    if (p) { ctx.strokeStyle = "rgba(200,215,255,.8)"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x0, p.y0, 4, 0, Math.PI * 2); ctx.fill(); }
  }, (w, h) => { size.current = { w, h }; if (!bodies.current.length) bodies.current = Array.from({ length: 4 }, () => orbit(w, h)); });
  const point = (event: React.PointerEvent) => { const box = event.currentTarget.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  return <>
    <canvas ref={canvas} className="lab-canvas" style={{ touchAction: "none" }}
      onPointerDown={event => { const p = point(event); event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x0: p.x, y0: p.y, x: p.x, y: p.y }; }}
      onPointerMove={event => { if (drag.current) Object.assign(drag.current, point(event)); }}
      onPointerUp={() => { const p = drag.current; drag.current = null; if (!p) return; const hue = Math.random() * 360; bodies.current.push({ x: p.x0, y: p.y0, vx: (p.x0 - p.x) * 1.6, vy: (p.y0 - p.y) * 1.6, hue, r: 3 + Math.random() * 2 }); }} />
    <div className="lab-controls"><span>{t(`${count} 颗行星 · 从任意处拖拽，像弹弓一样发射`, `${count} planets · drag anywhere to slingshot one`)}</span><button onClick={() => bodies.current.push(orbit(size.current.w, size.current.h))}>{t("＋ 圆轨道行星", "+ Orbiting planet")}</button><button onClick={() => { bodies.current = []; }}>{t("清空", "Clear")}</button></div>
  </>;
}

/* Lorenz attractor: three tracers a hair apart, slowly turning in space. */
function Lorenz() {
  const t = useT(), tracers = useRef<{ p: [number, number, number]; trail: [number, number, number][]; hue: number }[]>([]), angle = useRef(0);
  const canvas = useCanvasLoop(({ ctx, width: w, height: h, dt }) => {
    ctx.fillStyle = "#050816"; ctx.fillRect(0, 0, w, h);
    angle.current += dt * .18;
    const ca = Math.cos(angle.current), sa = Math.sin(angle.current), scale = Math.min(w / 62, h / 58);
    for (const tracer of tracers.current) {
      for (let i = 0; i < 6; i++) { const [x, y, z] = tracer.p, d = .006; tracer.p = [x + 10 * (y - x) * d, y + (x * (28 - z) - y) * d, z + (x * y - 8 / 3 * z) * d]; tracer.trail.push(tracer.p); }
      if (tracer.trail.length > 2200) tracer.trail.splice(0, tracer.trail.length - 2200);
      const n = tracer.trail.length;
      // One path per 40 segments: the fade still reads as continuous, at a fraction of the strokes.
      const px = (q: [number, number, number]) => w / 2 + (q[0] * ca - q[1] * sa) * scale, py = (q: [number, number, number]) => h - 24 - q[2] * scale * .95;
      ctx.lineWidth = 1.1;
      for (let start = 1; start < n; start += 40) {
        const end = Math.min(n, start + 41);
        ctx.strokeStyle = `hsla(${tracer.hue}, 85%, 70%, ${.22 + Math.pow(start / n, 1.4) * .75})`;
        ctx.beginPath(); ctx.moveTo(px(tracer.trail[start - 1]), py(tracer.trail[start - 1]));
        for (let i = start; i < end; i++) ctx.lineTo(px(tracer.trail[i]), py(tracer.trail[i]));
        ctx.stroke();
      }
      const [x, y, z] = tracer.p; ctx.fillStyle = `hsl(${tracer.hue} 90% 80%)`; ctx.beginPath(); ctx.arc(w / 2 + (x * ca - y * sa) * scale, h - 24 - z * scale * .95, 3, 0, Math.PI * 2); ctx.fill();
    }
  }, () => { if (!tracers.current.length) tracers.current = [0, 1, 2].map(i => ({ p: [1 + i * 1e-5, 1, 1] as [number, number, number], trail: [], hue: [190, 300, 45][i] })); });
  return <><canvas ref={canvas} className="lab-canvas is-backdrop" /><div className="lab-controls"><span>{t("三条起点只差十万分之一的轨迹，最终走向完全不同的路 —— 蝴蝶效应。", "Three paths that start 1/100,000 apart end up nowhere near each other — the butterfly effect.")}</span></div></>;
}

/* Double pendulum: three nearly identical starts, RK4, trails of the outer bobs. */
type Pendulum = { s: [number, number, number, number]; trail: { x: number; y: number }[]; hue: number };
function derivative([a1, a2, w1, w2]: number[]) {
  const g = 9.81, d = a1 - a2, den = 3 - Math.cos(2 * d);
  return [w1, w2,
    (-3 * g * Math.sin(a1) - g * Math.sin(a1 - 2 * a2) - 2 * Math.sin(d) * (w2 * w2 + w1 * w1 * Math.cos(d))) / den,
    (2 * Math.sin(d) * (2 * w1 * w1 + 2 * g * Math.cos(a1) + w2 * w2 * Math.cos(d))) / den];
}
function rk4(s: number[], h: number) {
  const k1 = derivative(s), k2 = derivative(s.map((v, i) => v + k1[i] * h / 2)), k3 = derivative(s.map((v, i) => v + k2[i] * h / 2)), k4 = derivative(s.map((v, i) => v + k3[i] * h));
  return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) as [number, number, number, number];
}
function DoublePendulum() {
  const t = useT(), pendulums = useRef<Pendulum[]>([]);
  const start = () => { const a = Math.PI * (.55 + Math.random() * .4), b = Math.PI * (.5 + Math.random() * .6); pendulums.current = [0, 1, 2].map(i => ({ s: [a + i * 1e-3, b, 0, 0], trail: [], hue: [200, 330, 50][i] })); };
  const canvas = useCanvasLoop(({ ctx, width: w, height: h, dt }) => {
    ctx.fillStyle = "#050816"; ctx.fillRect(0, 0, w, h);
    const ox = w / 2, oy = h * .36, l = Math.min(w, h) * .23;
    for (const p of pendulums.current) {
      for (let i = 0; i < 8; i++) p.s = rk4(p.s, dt * 1.4 / 8);
      const [a1, a2] = p.s, x1 = ox + l * Math.sin(a1), y1 = oy + l * Math.cos(a1), x2 = x1 + l * Math.sin(a2), y2 = y1 + l * Math.cos(a2);
      p.trail.push({ x: x2, y: y2 }); if (p.trail.length > 260) p.trail.shift();
      p.trail.forEach((q, i) => { if (!i) return; ctx.strokeStyle = `hsla(${p.hue},90%,70%,${i / p.trail.length * .8})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y); ctx.lineTo(q.x, q.y); ctx.stroke(); });
      ctx.strokeStyle = `hsla(${p.hue},60%,85%,.55)`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = `hsl(${p.hue} 90% 78%)`; for (const [x, y, r] of [[x1, y1, 4], [x2, y2, 6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.fillStyle = "#cfd8ff"; ctx.beginPath(); ctx.arc(ox, oy, 3, 0, Math.PI * 2); ctx.fill();
  }, () => { if (!pendulums.current.length) start(); });
  return <><canvas ref={canvas} className="lab-canvas is-backdrop" onClick={start} /><div className="lab-controls"><span>{t("三个双摆的起始角度只差千分之一弧度。点一下画面，换一组初始条件。", "Three double pendulums, one thousandth of a radian apart. Tap to try another start.")}</span></div></>;
}

/* Starling murmuration: separation, alignment, cohesion; the pointer draws them in, a press scatters them. */
type Boid = { x: number; y: number; vx: number; vy: number };
function Boids() {
  const t = useT(), flock = useRef<Boid[]>([]), pointer = useRef<{ x: number; y: number; down: boolean } | null>(null);
  const canvas = useCanvasLoop(({ ctx, width: w, height: h, dt }) => {
    ctx.fillStyle = "rgba(5,8,22,.32)"; ctx.fillRect(0, 0, w, h);
    const list = flock.current, max = 150;
    for (const b of list) {
      let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0;
      for (const o of list) { if (o === b) continue; const dx = o.x - b.x, dy = o.y - b.y, d = dx * dx + dy * dy; if (d < 1800) { n++; ax += o.vx; ay += o.vy; cx += o.x; cy += o.y; if (d < 300) { sx -= dx / (d + 1) * 30; sy -= dy / (d + 1) * 30; } } }
      if (n) { b.vx += ((ax / n - b.vx) * .05 + (cx / n - b.x) * .006) * 60 * dt + sx * dt * 60; b.vy += ((ay / n - b.vy) * .05 + (cy / n - b.y) * .006) * 60 * dt + sy * dt * 60; }
      const p = pointer.current; if (p) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) + 1; const pull = p.down ? -900 / d : 22 / Math.max(40, d) * 4; b.vx += dx / d * pull * dt * 10; b.vy += dy / d * pull * dt * 10; }
      const speed = Math.hypot(b.vx, b.vy); if (speed > max) { b.vx *= max / speed; b.vy *= max / speed; } if (speed < 40) { b.vx *= 1.05; b.vy *= 1.05; }
      b.x = (b.x + b.vx * dt + w) % w; b.y = (b.y + b.vy * dt + h) % h;
      const a = Math.atan2(b.vy, b.vx); ctx.fillStyle = `hsl(${200 + Math.cos(a) * 40} 70% 78%)`;
      ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a) * 6, b.y + Math.sin(a) * 6); ctx.lineTo(b.x + Math.cos(a + 2.5) * 3, b.y + Math.sin(a + 2.5) * 3); ctx.lineTo(b.x + Math.cos(a - 2.5) * 3, b.y + Math.sin(a - 2.5) * 3); ctx.fill();
    }
  }, (w, h) => { if (!flock.current.length) flock.current = Array.from({ length: 140 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 120 })); });
  const at = (event: React.PointerEvent) => { const box = event.currentTarget.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  return <div className="lab-controls"><span>{t("140 只椋鸟只遵守三条规则：别撞上、跟上、别掉队。鼠标会吸引它们，按下会惊散鸟群。", "140 starlings, three rules: don't collide, keep pace, stay close. Your pointer draws them in; press to scatter them.")}</span><canvas ref={canvas} className="lab-canvas is-backdrop" onPointerMove={event => { pointer.current = { ...at(event), down: event.buttons > 0 }; }} onPointerDown={event => { pointer.current = { ...at(event), down: true }; }} onPointerUp={event => { pointer.current = { ...at(event), down: false }; }} onPointerLeave={() => { pointer.current = null; }} /></div>;
}

const sims = [
  { id: "gravity", zh: "引力弹弓", en: "Gravity slingshot", note: ["牛顿的万有引力，在你手里。", "Newton's gravity, in your hands."], Sim: Gravity },
  { id: "lorenz", zh: "洛伦兹吸引子", en: "Lorenz attractor", note: ["确定的方程，不可预测的未来。", "Deterministic equations, unpredictable future."], Sim: Lorenz },
  { id: "pendulum", zh: "混沌双摆", en: "Chaotic double pendulum", note: ["两根杆子，已经足够混乱。", "Two rods are already enough for chaos."], Sim: DoublePendulum },
  { id: "boids", zh: "椋鸟群飞", en: "Starling murmuration", note: ["没有领袖的群体，如何形成形状？", "How does a flock with no leader take shape?"], Sim: Boids },
];

/** The cosmic workbench: running simulations, ready to play with like the Game of Life. */
export function CosmicLab() {
  const t = useT(), [active, setActive] = useState(0), [seed, setSeed] = useState(0);
  const { Sim, note } = sims[active];
  return <section className="cosmic-lab section-block" aria-labelledby="cosmic-lab-title">
    <div className="section-heading"><div><h2 id="cosmic-lab-title">{t("宇宙实验台", "Cosmic workbench")}</h2><p className="section-aside">{t("不是视频，是此刻正在你浏览器里计算的宇宙。", "Not videos: small universes computed live in your browser.")}</p></div></div>
    <div className="lab-tabs" role="tablist">{sims.map((sim, index) => <button key={sim.id} role="tab" aria-selected={index === active} onClick={() => setActive(index)}><span>{String(index + 1).padStart(2, "0")}</span>{t(sim.zh, sim.en)}</button>)}</div>
    <div className="lab-stage">
      <p className="lab-note">{t(note[0], note[1])}<button className="text-link" onClick={() => setSeed(value => value + 1)}>{t("重新开始", "Restart")} ↻</button></p>
      <Sim key={`${active}-${seed}`} />
    </div>
  </section>;
}
