import Link from "next/link";
import type { Reading } from "@/lib/cms/documents";
import { translator, type Locale } from "@/lib/i18n";
import { BookCover, stars } from "./book-cover";

export type ShelfItem = Reading & { slug: string };
const typeNames: Record<string, [string, string]> = { book: ["书", "Book"], article: ["文章", "Article"], paper: ["论文", "Paper"], film: ["影视", "Film"], anime: ["番剧", "Anime"], manga: ["漫画", "Manga"] };
const statusNames: Record<string, [string, string]> = { done: ["读完", "Finished"], ongoing: ["在读", "Reading"], plan: ["想读", "Want to read"] };
const storyStatus: Record<string, [string, string]> = { done: ["看完", "Watched"], ongoing: ["在追", "Following"], plan: ["想看", "Want to watch"] };
export const typeLabel = (type: string, locale: Locale) => (typeNames[type] ?? typeNames.book)[locale === "en" ? 1 : 0];
export function statusLabel(item: Pick<Reading, "type" | "status">, locale: Locale) {
  const table = item.type === "anime" || item.type === "manga" || item.type === "film" ? storyStatus : statusNames;
  return (table[item.status ?? "done"] ?? table.done)[locale === "en" ? 1 : 0];
}

/** One thing on the shelf: a cover that turns like a real book, and why it's worth the time. */
export function ReadingCard({ item, locale, full = false }: { item: ShelfItem; locale: Locale; full?: boolean }) {
  const t = translator(locale), external = Boolean(item.link);
  const body = <>
    <span className="reading-book"><BookCover item={item} /></span>
    <span className="reading-meta"><span>{typeLabel(item.type, locale)} · {statusLabel(item, locale)}</span>{item.rating && <span className="reading-stars" aria-label={t(`推荐度 ${item.rating} / 5`, `Rated ${item.rating} of 5`)}>{stars(item.rating)}</span>}</span>
    <strong className="reading-title">{item.title}</strong>
    {item.author && <span className="reading-author">{item.author}</span>}
    {item.note && <span className={`reading-note${full ? " is-full" : ""}`}>{item.note}</span>}
    {full && item.quote && <q className="reading-quote">{item.quote}</q>}
  </>;
  return <article className="reading-card" id={item.slug}>
    {external ? <a href={item.link} target="_blank" rel="noopener noreferrer">{body}</a> : full ? <div>{body}</div> : <Link href={`/reading#${item.slug}`}>{body}</Link>}
  </article>;
}
