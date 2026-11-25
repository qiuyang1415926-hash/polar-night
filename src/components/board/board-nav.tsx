"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useLocale, useT } from "@/components/locale-provider";
import type { BoardFormat } from "@/lib/cms/documents";

export type BoardDay = { date: string; formats: BoardFormat[] };
const icon: Record<BoardFormat, string> = { poem: "✒️", prose: "📜", article: "📰", quote: "❝", picture: "🖼️" };

/**
 * A filmstrip of the days that have something on the board, oldest on the left.
 * ← / → step through days, Home jumps to the latest, and the dice lands on any day.
 */
export function BoardNav({ days, selected }: { days: BoardDay[]; selected: string }) {
  const t = useT(), en = useLocale() === "en", router = useRouter(), strip = useRef<HTMLOListElement>(null);
  const index = days.findIndex(day => day.date === selected);
  const go = (date: string | undefined) => { if (date && date !== selected) router.push(`/board?date=${date}`, { scroll: false }); };

  useEffect(() => { strip.current?.querySelector<HTMLElement>("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }, [selected]);
  useEffect(() => {
    // Neighbouring days load in the background, so stepping through feels instant.
    for (const step of [-1, 1]) { const day = days[index + step]; if (day) router.prefetch(`/board?date=${day.date}`); }
    const key = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || (event.target as HTMLElement).closest?.("input,textarea,select,[contenteditable]")) return;
      if (event.key === "ArrowLeft") go(days[index - 1]?.date);
      else if (event.key === "ArrowRight") go(days[index + 1]?.date);
      else return;
      event.preventDefault();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const random = () => { if (days.length < 2) return; let pick = index; while (pick === index) pick = Math.floor(Math.random() * days.length); go(days[pick].date); };
  const monthOf = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(en ? "en-GB" : "zh-CN", { month: "short", year: "numeric" });

  return <nav className="board-nav" aria-label={t("按日期翻看展板", "Browse the board by date")}>
    <button type="button" className="board-arrow" disabled={index <= 0} onClick={() => go(days[index - 1]?.date)} aria-label={t("前一天", "Earlier day")}>←</button>
    <ol className="board-strip" ref={strip}>
      {days.map((day, i) => {
        const showMonth = i === 0 || day.date.slice(0, 7) !== days[i - 1].date.slice(0, 7);
        const d = new Date(`${day.date}T12:00:00`);
        return <li key={day.date} className={showMonth ? "has-month" : ""}>
          {showMonth && <span className="board-month">{monthOf(day.date)}</span>}
          <Link href={`/board?date=${day.date}`} scroll={false} aria-current={day.date === selected ? "date" : undefined} aria-label={`${day.date} · ${day.formats.length}`}>
            <small>{d.toLocaleDateString(en ? "en-GB" : "zh-CN", { weekday: "short" })}</small>
            <strong>{d.getDate()}</strong>
            <span className="board-strip-icons" aria-hidden="true">{day.formats.slice(0, 3).map(format => <i key={format}>{icon[format]}</i>)}</span>
          </Link>
        </li>;
      })}
    </ol>
    <button type="button" className="board-arrow" disabled={index >= days.length - 1} onClick={() => go(days[index + 1]?.date)} aria-label={t("后一天", "Later day")}>→</button>
    <div className="board-nav-actions">
      {index < days.length - 1 && <button type="button" className="outline-button" onClick={() => go(days[days.length - 1].date)}>{t("最新一期", "Latest")}</button>}
      {days.length > 1 && <button type="button" className="outline-button" onClick={random}>🎲 {t("随便翻一天", "Any day")}</button>}
      <span className="board-keys" aria-hidden="true">← → {t("翻页", "to turn")}</span>
    </div>
  </nav>;
}
