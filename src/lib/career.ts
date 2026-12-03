import type { Profile } from "./cms/documents";
import { parseContacts } from "./contacts";

/**
 * The career side of the profile: the name shown across the site, the one-line headline, and the
 * résumé sections (education, experience, skills, honours) that the studio edits as plain lines.
 */
export const ownerName = "Qiuyang He";
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://blog.yangplanet.top").replace(/\/$/, "");

const lines = (text?: string) => (text ?? "").split(/\n/).map(line => line.trim()).filter(Boolean);
/** "2024 · USTC · B.S. Physics" → ["2024", "USTC", "B.S. Physics"]. Accepts ·, | or ｜. */
const parts = (line: string) => line.split(/\s*[·|｜]\s*/).map(part => part.trim()).filter(Boolean);

/** "qiuyang he" → "Qiuyang He"; CJK names are left as written. */
export function displayName(profile: Profile | null) {
  const name = profile?.personalName?.trim();
  if (!name) return ownerName;
  return /[a-z]/.test(name) && !/[A-Z]/.test(name) ? name.replace(/\b\p{L}/gu, letter => letter.toUpperCase()) : name;
}

export type Entry = { when: string; title: string; detail: string; note: string };
/** "when · title · detail · note": the first part is a date only when it looks like one. */
export function entries(text?: string): Entry[] {
  return lines(text).map(line => {
    const [first = "", ...rest] = parts(line);
    const dated = /\d{4}|present|now|至今/i.test(first) && rest.length > 0;
    const [title = "", detail = "", ...note] = dated ? rest : [first, ...rest];
    return { when: dated ? first : "", title, detail, note: note.join(" · ") };
  });
}

/** "Languages · Python, C" → a labelled group of chips. */
export function skillGroups(text?: string) {
  return lines(text).map(line => {
    const [label = "", ...rest] = parts(line);
    const items = rest.join(", ").split(/\s*[,，、]\s*/).filter(Boolean);
    return items.length ? { label, items } : { label: "", items: label.split(/\s*[,，、]\s*/).filter(Boolean) };
  });
}

/**
 * A piece of work. Its cover is drawn by the site, not uploaded: the card's colour (tone, one of six),
 * a symbol (an emoji or one to three letters) and a small constellation seeded by the title.
 */
export type Project = { title: string; summary: string; href: string; tag: string; tone: number; symbol: string };
export const projectTones = 6;

/** Work already on this site, shown until the studio lists its own. */
export const builtInProjects: Omit<Project, "tone">[] = [
  { title: "Polar Night", symbol: "✦", summary: "This website — a bilingual publishing platform I designed and built end to end: Next.js, Supabase, passkey sign-in and a writing studio.", href: "/about", tag: "Full-stack" },
  { title: "A poet in C", symbol: "诗", summary: "A character n-gram language model, written in C and trained on my own essays, that writes short lines.", href: "/research#poetry", tag: "Language models" },
  { title: "Cosmic workbench", symbol: "∞", summary: "Gravity slingshots, the Lorenz attractor, a chaotic double pendulum and a starling murmuration, simulated live.", href: "/research#workbench", tag: "Simulation" },
  { title: "French, in 25 lessons", symbol: "Fr", summary: "A self-built course with dialogue, listening, dictation and ordering exercises, and progress kept on your device.", href: "/french", tag: "Learning" },
  { title: "Introduction to computers", symbol: "01", summary: "An introductory lecture on how computers work, written for newcomers.", href: "resource:computer-intro", tag: "Teaching" },
  { title: "Game of Life", symbol: "◎", summary: "Conway’s cellular automaton: four simple rules, endlessly surprising patterns.", href: "/research#life", tag: "Complex systems" },
];

/** At most three characters (an emoji counts as one); a picture address from the old format is not a symbol. */
export function projectSymbol(value: string) {
  const text = value.trim();
  if (!text || /^(\/|https?:)/i.test(text)) return "";
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), part => part.segment).slice(0, 3).join("");
}
/** Without a symbol of its own, a card shows the first letter of its title. */
export const coverSymbol = (project: Pick<Project, "symbol" | "title">) => project.symbol || projectSymbol(project.title).slice(0, 1).toUpperCase() || "✦";

/**
 * "Title | summary | link | tag | symbol | colour" per line, as the studio's Selected work editor writes it;
 * links must be site paths, resource:… or HTTPS; colour is 1–6. A built-in title keeps its symbol.
 */
export function projects(profile: Profile | null): Project[] {
  const written = lines(profile?.projects).map((line, index) => {
    const [title = "", summary = "", href = "", tag = "", symbol = "", tone = ""] = line.split(/\s*[|｜]\s*/);
    const colour = Number(tone);
    return { title, summary, href: /^(\/(?!\/)|https:\/\/|resource:.)/i.test(href) ? href : "", tag,
      symbol: projectSymbol(symbol) || builtInProjects.find(project => project.title === title)?.symbol || "",
      tone: Number.isInteger(colour) && colour >= 1 && colour <= projectTones ? colour - 1 : index % projectTones };
  }).filter(project => project.title);
  return written.length ? written : builtInProjects.map((project, index) => ({ ...project, tone: index % projectTones }));
}

/** "resource:title" points at a published resource by its title; it is dropped if there is none. */
export function resolveProjects(list: Project[], resources: { title: string; slug: string }[]) {
  return list.flatMap(project => {
    if (!project.href.startsWith("resource:")) return [project];
    const name = project.href.slice(9).toLowerCase(), found = resources.find(resource => resource.title.toLowerCase() === name);
    return found ? [{ ...project, href: `/resources/${found.slug}` }] : [];
  });
}

/** The first email among the contacts, for "Get in touch". */
export function primaryEmail(profile: Profile | null) {
  return parseContacts(profile?.contacts ?? "", profile?.website ?? "").find(contact => contact.kind === "email")?.value ?? "";
}

/** Public links (GitHub, LinkedIn …) for search engines' idea of who this is. */
export function sameAs(profile: Profile | null) {
  return parseContacts(profile?.contacts ?? "", profile?.website ?? "").filter(contact => contact.kind === "link" && contact.href).map(contact => contact.href!);
}
