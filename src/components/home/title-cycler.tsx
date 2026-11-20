"use client";
import { useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";

/**
 * The home title, which answers a click with another line. Each tagline is a string whose
 * "\n" breaks it into two lines; characters rise in again on every change.
 */
export function TitleCycler({ titles }: { titles: string[] }) {
  const locale = useLocale(), [index, setIndex] = useState(0);
  const title = titles[index % titles.length], lines = title.split("\n");
  let i = 0;
  return <button type="button" className="title-cycler" onClick={() => setIndex(value => value + 1)} aria-label={locale === "en" ? "Show another line" : "换一句标语"}>
    <h1 key={index} aria-live="polite">{lines.map((line, n) => <span key={n} className={n ? "hero-title-line hero-emphasis" : "hero-title-line"}>{Array.from(line).map(char => <span key={i} className="cycle-char" style={{ "--i": i++ } as CSSProperties}>{char}</span>)}</span>)}</h1>
    {titles.length > 1 && <span className="title-cycler-hint" aria-hidden="true">{locale === "en" ? "Tap for another line ↻" : "点一下，换一句 ↻"}</span>}
  </button>;
}
