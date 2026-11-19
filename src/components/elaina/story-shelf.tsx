"use client";
import { useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { BookCover, stars } from "@/components/reading/book-cover";
import { statusLabel, typeLabel, type ShelfItem } from "@/components/reading/reading-card";

/** Anime and manga worth recommending: poster cards with a stamp for how far along they are. */
export function StoryShelf({ items }: { items: ShelfItem[] }) {
  const locale = useLocale(), t = translator(locale);
  const [type, setType] = useState("all"), [status, setStatus] = useState("all");
  const shown = items.filter(item => item.status !== "plan" && (type === "all" || item.type === type) && (status === "all" || (item.status ?? "done") === status));
  return <>
    <div className="collection-toolbar story-filters">
      <div className="filter-tabs" role="group" aria-label={t("类型", "Kind")}>{[["all", t("全部", "All")], ["anime", t("番剧", "Anime")], ["manga", t("漫画", "Manga")]].map(([id, name]) => <button key={id} aria-pressed={type === id} onClick={() => setType(id)}>{name}</button>)}</div>
      <div className="filter-tabs" role="group" aria-label={t("进度", "Progress")}>{[["all", t("全部", "All")], ["ongoing", t("在追", "Following")], ["done", t("看完", "Finished")]].map(([id, name]) => <button key={id} aria-pressed={status === id} onClick={() => setStatus(id)}>{name}</button>)}</div>
    </div>
    <div className="story-grid">{shown.map((item, index) => {
      const body = <>
        <span className="story-poster"><BookCover item={item} sizes="(max-width:700px) 50vw, 260px" /><span className={`story-stamp is-${item.status ?? "done"}`}>{statusLabel(item, locale)}</span></span>
        <span className="story-meta">{typeLabel(item.type, locale)}{item.author ? ` · ${item.author}` : ""}</span>
        <strong>{item.title}</strong>
        {item.rating && <span className="reading-stars">{stars(item.rating)}</span>}
        {item.note && <span className="story-note">{item.note}</span>}
      </>;
      return <article key={item.slug} id={item.slug} className="story-card" style={{ "--tilt": `${(index % 3 - 1) * .8}deg` } as CSSProperties}>{item.link ? <a href={item.link} target="_blank" rel="noopener noreferrer">{body}</a> : <div>{body}</div>}</article>;
    })}</div>
    {!shown.length && <p className="quiet-note">{t("这一格还空着，等下一部值得推荐的作品。", "Nothing here yet — waiting for the next one worth recommending.")}</p>}
  </>;
}

/** One line a day from the collected quotes; "turn a page" shows another. */
export function QuoteOfTheDay({ items, seed }: { items: ShelfItem[]; seed: number }) {
  const locale = useLocale(), t = translator(locale);
  const quotes = items.filter(item => item.quote);
  const [index, setIndex] = useState(seed % Math.max(1, quotes.length));
  if (!quotes.length) return null;
  const item = quotes[index % quotes.length];
  return <figure className="story-quote" key={item.slug}>
    <span className="eyebrow">{t("今日的一句", "Today's line")}</span>
    <blockquote>{item.quote}</blockquote>
    <figcaption>— {t(`《${item.title}》`, `“${item.title}”`)}</figcaption>
    {quotes.length > 1 && <button className="text-link" onClick={() => setIndex(value => value + 1)}>{t("再翻一页", "Turn a page")} ↻</button>}
  </figure>;
}
