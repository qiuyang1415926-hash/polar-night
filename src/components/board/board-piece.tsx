"use client";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ArticleBody } from "@/components/article-body";
import { FileView } from "@/components/file-view";
import { useT } from "@/components/locale-provider";
import type { BoardFormat, BoardPiece } from "@/lib/cms/documents";

/** One exhibit on the Board, read in full where it hangs. Each format has its own typography. */
export const boardFormatLabel: Record<BoardFormat, string> = { poem: "✒️ 诗歌", prose: "📜 散文", article: "📰 文章", quote: "❝ 摘句", picture: "🖼️ 图片", plan: "📋 安排" };
const formatEnglish: Record<BoardFormat, string> = { poem: "Poem", prose: "Prose", article: "Article", quote: "Quote", picture: "Picture", plan: "Plans" };

type Gloss = { word: string; meaning: string };
function glossary(text: string): Gloss[] {
  return text.split("\n").map(line => line.trim()).filter(Boolean).map(line => { const match = /^(.+?)\s*(?:—|–|-|:|：|=)\s*(.+)$/.exec(line); return match ? { word: match[1].trim(), meaning: match[2].trim() } : { word: line, meaning: "" }; }).filter(item => item.word.length <= 60);
}
/** Underline glossary words where they appear; hovering or focusing one shows its meaning. */
function withGlosses(text: string, glosses: Gloss[]): ReactNode {
  const usable = glosses.filter(item => item.meaning && item.word.length > 1);
  if (!usable.length) return text;
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<![\\p{L}])(${usable.map(item => escape(item.word)).sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}])`, "giu");
  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return part;
    const gloss = usable.find(item => item.word.toLowerCase() === part.toLowerCase());
    return <span key={index} className="board-gloss" tabIndex={0} data-meaning={gloss?.meaning}>{part}</span>;
  });
}
const stanzas = (text: string) => text.replace(/\r\n/g, "\n").split(/\n\s*\n/).map(block => block.split("\n"));
const paragraphs = (text: string) => text.replace(/\r\n/g, "\n").split(/\n\s*\n/).map(block => block.trim()).filter(Boolean);

/** A plan is one line per thing to do: "[x]" (or ✓) in front marks it done, "#" starts a small heading. */
type PlanLine = { kind: "heading" | "item"; text: string; done: boolean };
export function planLines(text: string): PlanLine[] {
  return text.replace(/\r\n/g, "\n").split("\n").map(line => line.trim()).filter(Boolean).map(line => {
    const heading = /^#+\s*(.+)$/.exec(line);
    if (heading) return { kind: "heading", text: heading[1], done: false };
    const item = /^(?:[-*•]\s*)?(?:\[( |x|X)\]|([✓✔☑]))?\s*(.*)$/.exec(line)!;
    return { kind: "item", text: item[3] || line, done: Boolean(item[2]) || item[1]?.toLowerCase() === "x" };
  });
}
function Plan({ text }: { text: string }) {
  const lines = planLines(text), items = lines.filter(line => line.kind === "item"), done = items.filter(line => line.done).length;
  const t = useT();
  return <div className="board-plan-list">
    {items.length > 1 && <p className="board-plan-count">{t(`做完 ${done} / ${items.length}`, `${done} of ${items.length} done`)}</p>}
    <ul>{lines.map((line, i) => line.kind === "heading" ? <li key={i} className="board-plan-heading">{line.text}</li>
      : <li key={i} className={line.done ? "is-done" : undefined}><span className="board-plan-box" aria-hidden="true" /><span>{line.text}{line.done && <span className="sr-only">{t("（已完成）", " (done)")}</span>}</span></li>)}</ul>
  </div>;
}

function Verse({ text, glosses }: { text: string; glosses: Gloss[] }) {
  return <div className="board-verse">{stanzas(text).map((lines, i) => <p key={i}>{lines.map((line, j) => <span key={j}>{withGlosses(line, glosses)}</span>)}</p>)}</div>;
}
function Prose({ text, glosses }: { text: string; glosses: Gloss[] }) {
  return <div className="board-prose">{paragraphs(text).map((block, i) => <p key={i}>{withGlosses(block, glosses)}</p>)}</div>;
}

export function BoardPieceView({ piece, index = 0, pinned }: { piece: BoardPiece; index?: number; pinned?: boolean }) {
  const t = useT();
  const glosses = glossary(piece.words ?? "");
  const bilingual = Boolean(piece.translation?.trim()) && (piece.format === "poem" || piece.format === "prose" || piece.format === "quote");
  const [view, setView] = useState<"original" | "both" | "translation">(piece.format === "poem" ? "both" : "original");
  const Text = piece.format === "poem" ? Verse : Prose;
  const byline = [piece.author, piece.source].filter(Boolean).join(" · ");

  return <article className={`board-piece board-${piece.format}`} style={{ "--i": index } as React.CSSProperties} lang={/[一-鿿]/.test(piece.body.slice(0, 200)) ? undefined : "en"}>
    <header className="board-piece-head">
      <span className="board-badge">{boardFormatLabel[piece.format]} <small>{formatEnglish[piece.format]}</small></span>
      {pinned && <span className="board-plan-since">{t(`📌 ${piece.date} 写下`, `📌 Written ${piece.date}`)}</span>}
      {bilingual && <div className="board-view-toggle" role="group" aria-label={t("阅读方式", "Reading mode")}>
        {(["original", "both", "translation"] as const).map(mode => <button key={mode} type="button" aria-pressed={view === mode} onClick={() => setView(mode)}>{mode === "original" ? t("原文", "Original") : mode === "both" ? t("对照", "Side by side") : t("译文", "Translation")}</button>)}
      </div>}
    </header>

    {piece.format !== "quote" && piece.format !== "picture" && <><h2 className="board-title">{piece.title}</h2>{byline && <p className="board-byline">{byline}</p>}</>}

    {piece.image && piece.format !== "picture" && <figure className="board-banner"><Image unoptimized src={piece.image} alt="" width={1400} height={800} sizes="(max-width: 800px) 100vw, 760px" /></figure>}

    {piece.format === "picture" ? <figure className="board-picture">
      <Image unoptimized src={piece.image} alt={piece.body.slice(0, 160) || piece.title} width={1600} height={1100} sizes="(max-width: 900px) 100vw, 900px" />
      <figcaption>{piece.title && piece.title !== "无题" && <strong>{piece.title}</strong>}{piece.body && <span>{piece.body}</span>}{byline && <small>{byline}</small>}</figcaption>
    </figure> : piece.format === "plan" ? <Plan text={piece.body} />
      : piece.format === "article" ? <div className="board-article"><ArticleBody body={piece.body} /></div>
      : piece.format === "quote" ? <blockquote className="board-quote">
        {view !== "translation" && <p>{withGlosses(piece.body, glosses)}</p>}
        {bilingual && view !== "original" && <p className="board-quote-translation">{piece.translation}</p>}
        {byline && <footer>— {byline}</footer>}
      </blockquote>
      : <div className={`board-text ${bilingual ? `view-${view}` : ""}`}>
        {(!bilingual || view !== "translation") && <Text text={piece.body} glosses={glosses} />}
        {bilingual && view !== "original" && <div className="board-translation" lang="zh"><Text text={piece.translation} glosses={[]} /></div>}
      </div>}

    {piece.objectPath && piece.fileUrl && <FileView url={piece.fileUrl} objectPath={piece.objectPath} title={piece.title} />}

    {(glosses.length > 0 || piece.note || piece.link) && <footer className="board-extras">
      {glosses.length > 0 && <section className="board-words" aria-label={t("生词", "Words")}><h3>Words</h3><dl>{glosses.map(item => <div key={item.word}><dt>{item.word}</dt>{item.meaning && <dd>{item.meaning}</dd>}</div>)}</dl></section>}
      {piece.note && <aside className="board-note"><span aria-hidden="true">📌</span><p>{piece.note}</p></aside>}
      {piece.link && <a className="text-link board-link" href={piece.link} target="_blank" rel="noopener noreferrer">{t("读原文 ↗", "Read the original ↗")}<span className="sr-only">{t("（新窗口打开）", " (opens in a new window)")}</span></a>}
    </footer>}
  </article>;
}
