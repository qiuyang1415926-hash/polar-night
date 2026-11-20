"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { BookCover, stars } from "./book-cover";
import { statusLabel, typeLabel, type ShelfItem } from "./reading-card";

const hash = (text: string) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/**
 * A real shelf: spines stand on a plank with a planet bookend and a star lamp. Hover lifts a
 * book; choosing one pulls it out and opens it beside the shelf. Empty, the shelf waits with
 * a few ghost volumes.
 */
export function Bookshelf({ items }: { items: ShelfItem[] }) {
  const locale = useLocale(), t = translator(locale);
  const [open, setOpen] = useState<string | null>(items[0]?.slug ?? null);
  const book = items.find(item => item.slug === open);
  const spines = items.length ? items : Array.from({ length: 7 }, (_, i) => ({ slug: `ghost-${i}`, title: "", ghost: true } as unknown as ShelfItem & { ghost?: boolean }));
  return <div className="bookshelf">
    <div className="shelf-row" role="group" aria-label={t("书架", "Bookshelf")}>
      <span className="shelf-bookend" aria-hidden="true"><i /></span>
      {spines.map((item, index) => {
        const h = hash(item.title || item.slug), ghost = !items.length, story = item.type === "anime" || item.type === "manga";
        const style = { "--hue": h % 360, "--h": `${150 + (h % 70)}px`, "--w": `${Math.max(32, Math.min(58, 24 + (item.title?.length ?? 4) * 2.4))}px`, "--i": index } as CSSProperties;
        return <button key={item.slug} disabled={ghost} className={`spine${ghost ? " is-ghost" : ""}${story ? " is-story" : ""}${open === item.slug ? " is-open" : ""}${index === spines.length - 1 && spines.length > 3 ? " is-leaning" : ""}`} style={style} onClick={() => setOpen(open === item.slug ? null : item.slug)} aria-pressed={open === item.slug} aria-label={ghost ? undefined : `${item.title}${item.author ? ` · ${item.author}` : ""}`}>
          {!ghost && <><span className="spine-title">{item.title}</span><span className="spine-band" /></>}
        </button>;
      })}
      <span className="shelf-lamp" aria-hidden="true"><i /></span>
    </div>
    <div className="shelf-plank" aria-hidden="true" />
    {!items.length && <p className="shelf-empty">{t("书架上的第一本书，正在路上。", "The first book for this shelf is on its way.")}</p>}
    {book && <article className="shelf-open" key={book.slug}>
      <span className="shelf-open-cover"><BookCover item={book} /></span>
      <div>
        <p className="eyebrow">{typeLabel(book.type, locale)} · {statusLabel(book, locale)}{book.date ? ` · ${book.date}` : ""}</p>
        <h3>{book.title}</h3>{book.author && <p className="shelf-author">{book.author}</p>}
        {book.rating && <p className="reading-stars">{stars(book.rating)}</p>}
        {book.note && <p className="shelf-note">{book.note}</p>}
        {book.quote && <blockquote className="shelf-quote">{book.quote}</blockquote>}
        <div className="shelf-links">{book.link && <a className="text-link" href={book.link} target="_blank" rel="noopener noreferrer">{t("去看看", "Take a look")} ↗</a>}<Link className="text-link" href={book.type === "anime" || book.type === "manga" ? "/aesthetics/elaina" : "/reading"}>{t("整面书架", "The whole shelf")} ↗</Link></div>
      </div>
    </article>}
  </div>;
}
