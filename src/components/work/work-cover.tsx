import type { CSSProperties } from "react";
import { coverSymbol, type Project } from "@/lib/career";

/** A small deterministic random sequence from the title, so a card always draws the same sky. */
function seeded(text: string) {
  let state = 2166136261;
  for (const char of text) { state ^= char.codePointAt(0)!; state = Math.imul(state, 16777619); }
  return () => { state = Math.imul(state ^ (state >>> 15), 2246822507); state = Math.imul(state ^ (state >>> 13), 3266489909); return ((state ^= state >>> 16) >>> 0) / 4294967296; };
}

/**
 * A work's cover, drawn rather than uploaded: the card's colour, its symbol on a glowing planet with a
 * ring, and a constellation seeded by the title. Nothing to prepare when a new piece is added.
 */
export function WorkCover({ project }: { project: Pick<Project, "title" | "symbol" | "tone"> }) {
  const random = seeded(project.title || "work");
  const dust = Array.from({ length: 34 }, () => ({ x: random() * 160, y: random() * 100, r: .25 + random() * .55, o: .25 + random() * .6 }));
  // The constellation keeps to one side of the planet: left or right, chosen by the title.
  const side = random() < .5 ? 0 : 1;
  const stars = Array.from({ length: 5 + Math.floor(random() * 3) }, (_, index) => ({ x: (side ? 104 : 8) + random() * 48, y: 10 + index * 12 + random() * 8, r: .9 + random() * 1.1 }));
  const symbol = coverSymbol(project), length = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(symbol)).length;
  return <span className="work-cover" style={{ "--tone": project.tone } as CSSProperties} aria-hidden="true">
    <svg className="work-cover-sky" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
      {dust.map((star, index) => <circle key={index} cx={star.x} cy={star.y} r={star.r} opacity={star.o} />)}
      <polyline className="work-cover-lines" points={stars.map(star => `${star.x.toFixed(1)},${star.y.toFixed(1)}`).join(" ")} />
      {stars.map((star, index) => <circle key={`s${index}`} className={index % 3 === 0 ? "work-cover-star is-twinkle" : "work-cover-star"} cx={star.x} cy={star.y} r={star.r} style={{ animationDelay: `${index * .7}s` }} />)}
      <ellipse className="work-cover-ring is-back" cx="80" cy="52" rx="44" ry="11" transform="rotate(-14 80 52)" />
    </svg>
    <span className="work-cover-planet" />
    <span className={`work-cover-symbol is-${Math.min(length, 3)}`}>{symbol}</span>
    <svg className="work-cover-front" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><path className="work-cover-ring" d="M37.3 62.6 A44 11 -14 0 0 122.7 41.4" /></svg>
  </span>;
}
