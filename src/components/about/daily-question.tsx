"use client";
import { useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/locale-provider";
import { dailyQuestions, questionIndexFor } from "@/lib/daily-question";

const STORE = "polar-night.daily-question";
const subscribe = (change: () => void) => { addEventListener("storage", change); return () => removeEventListener("storage", change); };
let cachedRaw: string | null = null, cachedValue: { day: number; choice: number } | null = null;
/** Parsed once per stored string, so the snapshot stays referentially stable between renders. */
const readSaved = () => {
  let raw: string | null = null;
  try { raw = localStorage.getItem(STORE); } catch { /* storage blocked */ }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try { const value = JSON.parse(raw ?? "null"); cachedValue = Number.isInteger(value?.day) && Number.isInteger(value?.choice) && value.choice >= -1 && value.choice < 4 ? value : null; } catch { cachedValue = null; }
  }
  return cachedValue;
};

/**
 * 每日一问: a small window beside the introduction. Pick an answer and the explanation opens
 * beneath; the day's answer is remembered on this device. "Another one" walks on through the bank
 * without touching today's record. `day` comes from the server so both renders agree.
 */
export function DailyQuestion({ day }: { day: number }) {
  const en = useLocale() === "en", tr = (text: { zh: string; en: string }) => en ? text.en : text.zh;
  const [step, setStep] = useState(0), [picked, setPicked] = useState<number | null>(null);
  // Today's answer from an earlier visit (read after hydration; the server renders it unanswered).
  const saved = useSyncExternalStore(subscribe, readSaved, () => null);
  const restored = step === 0 && saved?.day === day ? saved.choice : null;
  const choice = picked ?? restored;
  const index = questionIndexFor(day + step), item = dailyQuestions[index];
  const answered = choice !== null, right = choice === item.answer;

  const pick = (option: number) => {
    if (answered) return;
    setPicked(option);
    if (step === 0) try { localStorage.setItem(STORE, JSON.stringify({ day, choice: option })); } catch { /* storage blocked */ }
  };
  const another = () => { setStep(value => value + 1); setPicked(null); };

  const date = new Intl.DateTimeFormat(en ? "en-GB" : "zh-CN", { month: en ? "short" : "long", day: "numeric", timeZone: "Asia/Shanghai" }).format(new Date(day * 86_400_000));

  return <aside className="daily-question" aria-labelledby="daily-question-title">
    <div className="daily-question-bar">
      <span className="daily-question-dots" aria-hidden="true"><i /><i /><i /></span>
      <span id="daily-question-title">{en ? "Question of the day" : "每日一问"}</span>
      <span className="daily-question-date">{step === 0 ? date : en ? `Extra · ${step}` : `加练 · ${step}`}</span>
    </div>
    <div className="daily-question-body" key={index}>
      <p className="daily-question-topic"><span aria-hidden="true">{item.icon}</span>{tr(item.topic)}</p>
      <p className="daily-question-text">{tr(item.question)}</p>
      <ol className="daily-question-options">{item.options.map((option, i) => {
        const state = !answered ? "" : i === item.answer ? "is-right" : i === choice ? "is-wrong" : "is-muted";
        return <li key={i}><button type="button" className={state} disabled={answered} aria-pressed={choice === i} onClick={() => pick(i)}>
          <span className="daily-question-letter" aria-hidden="true">{"ABCD"[i]}</span>{tr(option)}
          {answered && i === item.answer && <span className="sr-only">{en ? " (correct answer)" : "（正确答案）"}</span>}
        </button></li>;
      })}</ol>
      <div className="daily-question-reveal" data-open={answered || undefined}>
        <div>
          <div role="status">{answered && <p className="daily-question-verdict">{choice === -1 ? (en ? `The answer is ${"ABCD"[item.answer]}` : `答案是 ${"ABCD"[item.answer]}`) : right ? (en ? "✓ Spot on!" : "✓ 答对啦！") : (en ? "✗ Not quite — here’s why" : "✗ 差一点，看看答案")}</p>}</div>
          {answered && <p className="daily-question-note">{tr(item.note)}</p>}
        </div>
      </div>
      <div className="daily-question-actions">
        {!answered && <button type="button" className="daily-question-link" onClick={() => pick(-1)}>{en ? "Just show me" : "直接看答案"}</button>}
        {answered && <button type="button" className="daily-question-link" onClick={another}>{en ? "Another one →" : "再来一题 →"}</button>}
        {step === 0 && answered && <span className="daily-question-later">{en ? "A new one tomorrow" : "明天换新题"}</span>}
      </div>
    </div>
  </aside>;
}
