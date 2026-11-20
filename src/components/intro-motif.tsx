"use client";
import { useEffect, useRef } from "react";

/** A small, live Game of Life drifting behind the Curiosity page title. */
function LifeMotif() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d"); if (!el || !ctx) return;
    const cols = 34, rows = 18, size = 10; el.width = cols * size; el.height = rows * size;
    let cells = Array.from({ length: cols * rows }, () => Math.random() < .3);
    const colour = () => getComputedStyle(el).color;
    const draw = () => { ctx.clearRect(0, 0, el.width, el.height); ctx.fillStyle = colour(); cells.forEach((alive, i) => { if (alive) { ctx.beginPath(); ctx.arc((i % cols) * size + 5, Math.floor(i / cols) * size + 5, 2.4, 0, Math.PI * 2); ctx.fill(); } }); };
    const step = () => {
      const next = cells.map((alive, i) => { const x = i % cols, y = Math.floor(i / cols); let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += cells[((y + dy + rows) % rows) * cols + (x + dx + cols) % cols] ? 1 : 0; return n === 3 || (alive && n === 2); });
      // Reseed a corner now and then so the field never settles into stillness.
      if (next.filter(Boolean).length < 40) for (let i = 0; i < 60; i++) next[Math.floor(Math.random() * next.length)] = true;
      cells = next; draw();
    };
    draw();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => { if (!document.hidden) step(); }, 420);
    return () => clearInterval(timer);
  }, []);
  return <canvas ref={canvas} className="motif-life" />;
}

const motifs: Record<string, () => React.ReactNode> = {
  writing: () => <svg viewBox="0 0 320 200" className="motif-ink">{[0, 1, 2].map(i => <path key={i} d={`M-10 ${70 + i * 34} C 60 ${40 + i * 30}, 120 ${120 + i * 20}, 180 ${80 + i * 30} S 290 ${50 + i * 36}, 340 ${90 + i * 28}`} style={{ animationDelay: `${i * .6}s` }} />)}</svg>,
  aesthetics: () => <div className="motif-prism"><i /><i /><i /></div>,
  french: () => <div className="motif-letters">{["é", "ç", "à", "ô", "œ", "è"].map((letter, i) => <i key={letter} style={{ animationDelay: `${i * -1.3}s` }}>{letter}</i>)}</div>,
  research: () => <LifeMotif />,
  resources: () => <svg viewBox="0 0 300 200" className="motif-chart"><g><polyline points="40,150 90,110 130,128 170,70 220,92 260,40" /><polyline points="130,128 150,175 205,160" />{[[40, 150], [90, 110], [130, 128], [170, 70], [220, 92], [260, 40], [150, 175], [205, 160], [70, 50], [240, 150], [190, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i < 8 ? 3.2 : 1.6} style={{ animationDelay: `${i * .45}s` }} />)}</g></svg>,
  orbit: () => <svg viewBox="0 0 240 240" className="motif-orbit"><ellipse cx="120" cy="120" rx="100" ry="38" /><ellipse cx="120" cy="120" rx="70" ry="26" /><circle cx="120" cy="120" r="16" className="motif-orbit-planet" /><g className="motif-orbit-moon"><circle cx="220" cy="120" r="5" /></g></svg>,
};
const byEnglish: Record<string, string> = { WRITING: "writing", AESTHETICS: "aesthetics", FRENCH: "french", RESEARCH: "research", Research: "research", RESOURCES: "resources", EXPLORE: "orbit", READING: "orbit", COSMOS: "orbit" };

/** Each section opens with its own quiet, moving picture beside the title. */
export function IntroMotif({ section }: { section: string }) {
  const kind = byEnglish[section];
  if (!kind) return null;
  return <div className={`intro-motif motif-${kind}`} aria-hidden="true">{motifs[kind]()}</div>;
}
