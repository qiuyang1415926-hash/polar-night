import "server-only";
import Link from "next/link";
import { getBoardPieces } from "@/lib/cms/public-documents";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import { BoardPieceView } from "@/components/board/board-piece";
import { BoardNav, type BoardDay } from "@/components/board/board-nav";
import type { BoardFormat } from "@/lib/cms/documents";

export async function boardMetadata({params}:{params:LangParams}) { const { t } = await getTranslator(params); return { title: t("展板", "The Board"), description: t("每天挂上几件展品：小诗、英文散文、有意思的文章。点开就能读。", "A few pieces hung up each day: small poems, English prose, interesting articles. Open it and read.") }; }

const weekday = (date: string, en: boolean) => new Date(`${date}T12:00:00`).toLocaleDateString(en ? "en-GB" : "zh-CN", { weekday: "long" });
const month = (date: string, en: boolean) => new Date(`${date}T12:00:00`).toLocaleDateString(en ? "en-GB" : "zh-CN", { month: "long", year: "numeric" });
/** ~250 English words or ~400 Chinese characters a minute. */
function minutes(text: string) { const cjk = (text.match(/[一-鿿]/g) ?? []).length, words = text.replace(/[一-鿿]/g, " ").split(/\s+/).filter(Boolean).length; return Math.max(1, Math.round(cjk / 400 + words / 250)); }

/** One day on the board: /board shows the newest day, /board/<date> any earlier one. */
export async function BoardView({ params, date }: { params: LangParams; date?: string }) {
  const [pieces, { t, locale }] = await Promise.all([getBoardPieces(), getTranslator(params)]);
  const en = locale === "en";
  const byDay = new Map<string, typeof pieces>();
  for (const piece of pieces) byDay.set(piece.date, [...(byDay.get(piece.date) ?? []), piece]);
  const dates = [...byDay.keys()]; // newest first
  const selected = typeof date === "string" && byDay.has(date) ? date : dates[0];
  const today = byDay.get(selected) ?? [];
  const index = dates.indexOf(selected);
  const days: BoardDay[] = [...dates].reverse().map(day => ({ date: day, formats: [...new Set((byDay.get(day) ?? []).map(piece => piece.format))] as BoardFormat[] }));
  const reading = minutes(today.map(piece => `${piece.title} ${piece.body}`).join(" "));

  return <section className="board-page">
    <header className="board-masthead">
      <p className="eyebrow">{t("展板 · 每日展出", "The Board · on show today")}</p>
      {selected ? <div className="board-date">
        <span className="board-day">{selected.slice(8, 10)}</span>
        <span className="board-date-text"><strong>{month(selected, en)}</strong><span>{weekday(selected, en)}</span><small>No. {dates.length - index} · {t(`${today.length} 件展品 · 约 ${reading} 分钟`, `${today.length} piece${today.length === 1 ? "" : "s"} · about ${reading} min`)}</small></span>
      </div> : <h1>{t("展板还空着。", "The board is still bare.")}</h1>}
      <p className="board-lede">{t("每天挂上几件小展品：一首诗、一段英文散文、一篇有意思的文章。不用点进去，站在这里读就好。", "A few small pieces hung up each day — a poem, some English prose, an article worth your time. No clicking through; just stand here and read.")}</p>
    </header>

    {days.length > 0 && <BoardNav days={days} selected={selected} />}

    {today.length > 0 ? <div className="board-wall" key={selected}>{today.map((piece, i) => <BoardPieceView key={piece.slug} piece={piece} index={i} />)}</div>
      : <div className="mailbox-empty"><p>{t("第一件展品还在路上。", "The first piece is on its way.")}</p><span>Something worth reading will hang here soon.</span></div>}

    {days.length > 1 && <nav className="board-foot" aria-label={t("前后翻页", "Previous and next day")}>
      {index < dates.length - 1 ? <Link href={`/board/${dates[index + 1]}`} className="board-turn">← {t("前一天", "Earlier")}<small>{dates[index + 1]}</small></Link> : <span />}
      {index > 0 ? <Link href={`/board/${dates[index - 1]}`} className="board-turn is-next">{t("后一天", "Later")} →<small>{dates[index - 1]}</small></Link> : <span />}
    </nav>}
  </section>;
}
