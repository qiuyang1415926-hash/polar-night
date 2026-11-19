import Image from "next/image";
import type { CSSProperties } from "react";
import type { Reading } from "@/lib/cms/documents";

const hash = (text: string) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/**
 * A cover for anything on the shelf. Without an image, the title is typeset on a colour drawn
 * from the title itself, so every book gets its own quiet, consistent jacket.
 */
export function BookCover({ item, sizes = "180px" }: { item: Pick<Reading, "title" | "author" | "cover" | "type">; sizes?: string }) {
  if (item.cover) return <span className="book-cover has-image"><Image src={item.cover} alt="" fill sizes={sizes} unoptimized /></span>;
  const h = hash(item.title), hue = h % 360, style = { "--hue": hue, "--tilt": `${(h % 7) - 3}deg` } as CSSProperties;
  return <span className={`book-cover is-generated is-${item.type}`} style={style} aria-hidden="true">
    <span className="book-cover-band" />
    <span className="book-cover-title">{item.title}</span>
    {item.author && <span className="book-cover-author">{item.author}</span>}
    <span className="book-cover-mark">{item.type === "anime" || item.type === "manga" ? "✦" : "◐"}</span>
  </span>;
}
export const stars = (rating: string) => rating ? "★".repeat(Number(rating)) + "☆".repeat(5 - Number(rating)) : "";
