"use client";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { dailyCard } from "@/lib/daily-question";

const STORE = "polar-night.daily-question";
const subscribe = (change: () => void) => { addEventListener("storage", change); return () => removeEventListener("storage", change); };
/** The day whose answer was opened on this device, or null. A number, so the snapshot is stable. */
const readOpened = () => {
  try { const value = JSON.parse(localStorage.getItem(STORE) ?? "null"); return Number.isInteger(value?.day) ? value.day as number : null; } catch { return null; }
};

/**
 * 每日一问: one playful question a day beside the introduction. Tap to turn the answer over; this
 * device remembers that today's is open. There is no "another one": a new card arrives at
 * midnight, Beijing time. `day` comes from the server so both renders agree.
 */
export function DailyQuestion({ day }: { day: number }) {
  const en = useLocale() === "en", tr = (text: { zh: string; en: string }) => en ? text.en : text.zh;
  const card = dailyCard(day);
  const [flipped, setFlipped] = useState(false), [burst, setBurst] = useState(0);
  // Opened on an earlier visit today (read after hydration; the server renders it closed).
  const opened = useSyncExternalStore(subscribe, readOpened, () => null) === day;
  const open = flipped || opened;

  const reveal = () => {
    setFlipped(true); setBurst(value => value + 1);
    try { localStorage.setItem(STORE, JSON.stringify({ day })); } catch { /* storage blocked */ }
  };

  const date = new Intl.DateTimeFormat(en ? "en-GB" : "zh-CN", { month: en ? "short" : "long", day: "numeric", weekday: "short", timeZone: "Asia/Shanghai" }).format(new Date(day * 86_400_000));

  return <aside className={`daily-question is-${card.kind}`} aria-labelledby="daily-question-title">
    <div className="daily-question-bar">
      <span className="daily-question-dots" aria-hidden="true"><i /><i /><i /></span>
      <span id="daily-question-title">{en ? "Question of the day" : "每日一问"}</span>
      <span className="daily-question-date">{date}</span>
    </div>
    <div className="daily-question-body">
      <p className="daily-question-topic"><span aria-hidden="true">{card.icon}</span>{tr(card.topic)}</p>
      <p className="daily-question-text">{tr(card.question)}</p>
      {burst > 0 && <span className="daily-question-sparks" key={burst} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--a": `${i * 30}deg`, "--d": `${40 + (i % 3) * 16}px` } as CSSProperties}>{i % 2 ? "✦" : "•"}</i>)}</span>}
      <div className="daily-question-reveal" data-open={open || undefined}>
        <div>
          <div className="daily-question-answer" role="status">
            {open && <>
              <p className="daily-question-headline">{tr(card.answer)}</p>
              {card.detail && <p className="daily-question-note">{tr(card.detail)}</p>}
              {card.extras && <dl className="daily-question-extras">{card.extras.map((extra, index) => <div key={index} style={{ "--i": index } as CSSProperties}>
                <dt>{tr(extra.label)}</dt>
                <dd>{extra.swatch && <span className="daily-question-swatch" style={{ background: extra.swatch }} aria-hidden="true" />}{tr(extra.value)}</dd>
              </div>)}</dl>}
            </>}
          </div>
        </div>
      </div>
      {!open && <button type="button" className="daily-question-flip" onClick={reveal}><span aria-hidden="true">✦</span>{en ? "Reveal the answer" : "翻开答案"}</button>}
      {open && <p className="daily-question-later">{en ? "A new question at midnight ☾" : "零点换下一问 ☾"}</p>}
    </div>
  </aside>;
}
