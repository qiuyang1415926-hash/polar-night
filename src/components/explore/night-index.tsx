"use client";
import Link from "next/link";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { kindLabel, translator } from "@/lib/i18n";
import { constellations, pickRandom, placeStars, type PlacedStar, type SkyItem } from "@/lib/explore";

const W = 1000, H = 560;
const seeded = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
/** A faint field of background stars, the same on every visit. */
const field = Array.from({ length: 160 }, (_, i) => ({ x: seeded(i) * W, y: seeded(i + 500) * H, r: .4 + seeded(i + 900) * .9, o: .15 + seeded(i + 1300) * .5 }));

/**
 * Everything published, drawn as a night sky. Hover a star to read it, click to go there.
 * Kinds form constellations (time order joins them); filters and search light up what matches;
 * "take me somewhere" picks a star at random.
 */
export function NightIndex({ items }: { items: SkyItem[] }) {
  const locale = useLocale(), t = translator(locale);
  const stars = useMemo(() => placeStars(items), [items]);
  const kinds = useMemo(() => Object.keys(constellations).filter(kind => stars.some(star => star.kind === kind)), [stars]);
  const [kind, setKind] = useState<string | null>(null), [query, setQuery] = useState(""), [focus, setFocus] = useState<string | null>(null), [hover, setHover] = useState<string | null>(null);
  const pointer = useRef("mouse");
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const lit = (star: PlacedStar) => (!kind || star.kind === kind) && words.every(word => `${star.title} ${star.note}`.toLowerCase().includes(word));
  const shown = stars.find(star => star.id === (hover ?? focus));
  const lines = useMemo(() => kinds.map(name => ({ name, points: stars.filter(star => star.kind === name).sort((a, b) => a.order - b.order) })), [kinds, stars]);
  const at = (star: { x: number; y: number }): CSSProperties => ({ left: `${star.x / W * 100}%`, top: `${star.y / H * 100}%` });
  const matches = stars.filter(lit).length;

  return <section className="night-index">
    <div className="night-tools">
      <div className="filter-tabs" role="group" aria-label={t("按星座筛选", "Filter by constellation")}>
        <button aria-pressed={!kind} onClick={() => setKind(null)}>{t("全部星空", "Whole sky")}</button>
        {kinds.map(name => <button key={name} aria-pressed={kind === name} onClick={() => setKind(kind === name ? null : name)}>{kindLabel(name, locale)}</button>)}
      </div>
      <label className="search-field"><span className="sr-only">{t("在星空里搜索", "Search the sky")}</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t("寻找一颗星…", "Find a star…")} /></label>
      <button className="solid-button" onClick={() => { const pool = stars.filter(lit); const star = pickRandom(pool.length ? pool : stars); if (star) { setFocus(star.id); setHover(null); } }}>✦ {t("随便带我去一处", "Take me somewhere")}</button>
    </div>
    <div className="night-sky" onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
        {field.map((star, i) => <circle key={i} cx={star.x} cy={star.y} r={star.r} className="night-field" style={{ opacity: star.o, animationDelay: `${(i % 17) * .4}s` }} />)}
        {lines.map(line => line.points.length > 1 && <polyline key={line.name} points={line.points.map(p => `${p.x},${p.y}`).join(" ")} className={`night-line${kind && kind !== line.name ? " is-dim" : ""}${(hover || focus) && line.name === shown?.kind ? " is-bright" : ""}`} />)}
      </svg>
      {kinds.map(name => <span key={name} className={`night-label${kind && kind !== name ? " is-dim" : ""}`} style={at({ x: constellations[name].x, y: constellations[name].y - 60 })}>{kindLabel(name, locale)}</span>)}
      {stars.map((star, i) => <Link key={star.id} href={star.url} target={star.external ? "_blank" : undefined} className={`night-star${lit(star) ? "" : " is-dim"}${star.id === focus ? " is-focus" : ""}`} style={{ ...at(star), "--s": `${star.size * 2}px`, "--d": `${(i % 11) * .37}s` } as CSSProperties}
        onPointerDown={event => { pointer.current = event.pointerType; }} onClick={event => { if (pointer.current !== "mouse" && focus !== star.id) { event.preventDefault(); setFocus(star.id); } }} onPointerEnter={event => { if (event.pointerType === "mouse") setHover(star.id); }} onFocus={() => setHover(star.id)} onBlur={() => setHover(null)} aria-label={`${kindLabel(star.kind, locale)} · ${star.title}`}><span /></Link>)}
      {shown && <div className={`night-card${shown.x > W * .62 ? " is-left" : ""}${shown.y > H * .6 ? " is-up" : ""}`} style={at(shown)} role="status">
        <span className="eyebrow">{kindLabel(shown.kind, locale)}{shown.date ? ` · ${shown.date}` : ""}</span>
        <strong>{shown.title}</strong>{shown.note && <p>{shown.note}</p>}
        <Link href={shown.url} target={shown.external ? "_blank" : undefined} className="text-link">{t("前往", "Go")} ↗</Link>
      </div>}
      {!stars.length && <p className="night-empty">{t("天空还是空的。发布第一篇内容后，这里会亮起第一颗星。", "The sky is still empty. Publish something and the first star will appear.")}</p>}
    </div>
    <p className="quiet-note night-count" aria-live="polite">{words.length || kind ? t(`${matches} 颗星亮着`, `${matches} star${matches === 1 ? "" : "s"} lit`) : t(`${stars.length} 颗星 · ${kinds.length} 个星座`, `${stars.length} stars · ${kinds.length} constellations`)}</p>
  </section>;
}
