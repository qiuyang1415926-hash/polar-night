import "server-only";
import Link from "next/link";
import { getBoardPieces } from "@/lib/cms/public-documents";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import { BoardPieceView } from "@/components/board/board-piece";
import { BoardNav, type BoardDay } from "@/components/board/board-nav";
import type { BoardFormat } from "@/lib/cms/documents";

export async function boardMetadata({params}:{params:LangParams}) { const { t } = await getTranslator(params); return { title: t("展板", "The Board"), description: t("每天挂上几件展品：小诗、英文散文、有意思的文章，还有最近的安排。点开就能读。", "A few pieces hung up each day: small poems, English prose, interesting articles, and what I mean to do next. Open it and read.") }; }

const weekday = (date: string, en: boolean) => new Date(`${date}T12:00:00`).toLocaleDateString(en ? "en-GB" : "zh-CN", { weekday: "long" });
const month = (date: string, en: boolean) => new Date(`${date}T12:00:00`).toLocaleDateString(en ? "en-GB" : "zh-CN", { month: "long", year: "numeric" });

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
  // The plan in force that day: the newest one written on or before it, pinned when the day has none of its own.
  const plan = today.some(piece => piece.format === "plan") ? undefined : pieces.find(piece => piece.format === "plan" && piece.date <= (selected ?? ""));
  const days: BoardDay[] = [...dates].reverse().map(day => ({ date: day, formats: [...new Set((byDay.get(day) ?? []).map(piece => piece.format))] as BoardFormat[] }));

  return <section className="board-page">
    <header className="board-masthead">
      {selected ? <div className="board-date">
        <span className="board-day">{selected.slice(8, 10)}</span>
        <span className="board-date-text"><strong>{month(selected, en)}</strong><span>{weekday(selected, en)}</span></span>
      </div> : <h1>{t("展板还空着。", "The board is still bare.")}</h1>}
    </header>

    {days.length > 0 && <BoardNav days={days} selected={selected} />}

    {today.length > 0 ? <div className="board-wall" key={selected}>{plan && <BoardPieceView piece={plan} pinned />}{today.map((piece, i) => <BoardPieceView key={piece.slug} piece={piece} index={i + (plan ? 1 : 0)} />)}</div>
      : <div className="mailbox-empty"><p>{t("还没有展品。", "Nothing here yet.")}</p></div>}

    {days.length > 1 && <nav className="board-foot" aria-label={t("前后翻页", "Previous and next day")}>
      {index < dates.length - 1 ? <Link href={`/board/${dates[index + 1]}`} className="board-turn">← {t("前一天", "Earlier")}<small>{dates[index + 1]}</small></Link> : <span />}
      {index > 0 ? <Link href={`/board/${dates[index - 1]}`} className="board-turn is-next">{t("后一天", "Later")} →<small>{dates[index - 1]}</small></Link> : <span />}
    </nav>}
  </section>;
}
