"use client";
import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { Letter } from "@/lib/community/types";
import { bodies } from "@/lib/celestial";
import { formatDay, type Locale } from "@/lib/i18n";

/**
 * Small pleasures for the mailbox, none of which store anything new on the server:
 * planet stamps, how far a card has travelled with the Earth, the wall drawn as a night sky,
 * and a letter to your future self that stays sealed in this browser.
 */
const subscribeMinute = (tick: () => void) => { const timer = setInterval(tick, 60000); return () => clearInterval(timer); };
const minuteNow = () => Math.floor(Date.now() / 60000);
const useNow = () => useSyncExternalStore(subscribeMinute, minuteNow, () => 0) * 60000;

/** A stamp with a body of the solar system on it, chosen from the letter id, so it never changes. */
export function PlanetStamp({ seed, size = 44 }: { seed: number; size?: number }) {
  const body = bodies[seed % bodies.length];
  return <span className="planet-stamp" aria-hidden="true" style={{ "--glow": body.glow, width: size, height: Math.round(size * 1.14) } as CSSProperties}>
    <Image src={body.src} alt="" width={size} height={size} sizes={`${size * 2}px`} />
  </span>;
}

const ORBIT_SPEED = 29.78; // km/s, the Earth around the Sun
/** How far the card has travelled with the Earth around the Sun since it was written: "Since then: 12.4 million km around the Sun". */
export function Journey({ iso, locale }: { iso: string; locale: Locale }) {
  const now = useNow(), since = new Date(iso).getTime();
  if (!now || !Number.isFinite(since) || now < since) return null;
  const km = (now - since) / 1000 * ORBIT_SPEED, en = locale === "en";
  const text = en
    ? km >= 1e9 ? `${(km / 1e9).toFixed(2)} billion km` : km >= 1e6 ? `${(km / 1e6).toFixed(1)} million km` : `${Math.round(km).toLocaleString("en-US")} km`
    : km >= 1e8 ? `${(km / 1e8).toFixed(2)} 亿公里` : `${(km / 1e4).toFixed(km >= 1e6 ? 0 : 1)} 万公里`;
  return <p className="postcard-journey" title={en ? "The Earth moves about 30 km every second around the Sun" : "地球每秒绕太阳走约 30 公里"}>
    <span aria-hidden="true" className="postcard-journey-orbit" />{en ? `Since then: ${text} around the Sun` : `此后已随地球绕日 ${text}`}
  </p>;
}

/** The wall as a night sky: one star per postcard, older to the left, brighter when more people reacted. */
export function LetterSky({ letters, picked, onPick, locale, hash }: { letters: Letter[]; picked: string | null; onPick: (id: string) => void; locale: Locale; hash: (text: string) => number }) {
  const stars = useMemo(() => {
    const times = letters.map(letter => new Date(letter.created_at).getTime()).filter(Number.isFinite);
    const first = Math.min(...times), last = Math.max(...times), span = Math.max(last - first, 1);
    return letters.map(letter => {
      const h = hash(letter.id), reactions = Object.values(letter.reactions ?? {}).reduce<number>((sum, n) => sum + (n ?? 0), 0);
      return { id: letter.id, x: 4 + 92 * (letters.length > 1 ? (new Date(letter.created_at).getTime() - first) / span : .5), y: 16 + (h % 68), r: Math.min(1.6 + reactions * .5 + (letter.comments?.length ?? 0) * .3, 4.2), delay: (h % 40) / 10, who: letter.guest_name || letter.profile?.display_name || "", when: letter.created_at };
    }).sort((a, b) => a.x - b.x);
  }, [letters, hash]);
  if (letters.length < 3) return null;
  const en = locale === "en";
  return <figure className="letter-sky" aria-label={en ? "Every postcard as a star" : "每张明信片是一颗星"}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={stars.map(star => `${star.x},${star.y}`).join(" ")} />
    </svg>
    {stars.map(star => <button key={star.id} type="button" className={`letter-star${picked === star.id ? " is-picked" : ""}`} onClick={() => onPick(star.id)}
      style={{ left: `${star.x}%`, top: `${star.y}%`, "--r": `${star.r * 2}px`, "--delay": `${star.delay}s` } as CSSProperties}
      aria-label={`${star.who} · ${formatDay(star.when, locale)}`} title={`${star.who} · ${formatDay(star.when, locale)}`} />)}
    <figcaption>{en ? `${letters.length} postcards, ${letters.length} stars` : `${letters.length} 张明信片，${letters.length} 颗星`}</figcaption>
  </figure>;
}

type Sealed = { text: string; sealed: string; opens: string };
const FUTURE_KEY = "mailbox-future";
const spans = [{ months: 1, zh: "一个月后", en: "In a month" }, { months: 6, zh: "半年后", en: "In six months" }, { months: 12, zh: "一年后", en: "In a year" }];
/** A letter to your future self: sealed in this browser until the day it opens. Nothing is sent anywhere. */
export function FutureLetter({ locale }: { locale: Locale }) {
  const en = locale === "en", now = useNow();
  const [sealed, setSealed] = useState<Sealed | null>(null), [open, setOpen] = useState(false), [text, setText] = useState(""), [months, setMonths] = useState(6), [reading, setReading] = useState(false);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(FUTURE_KEY) ?? "null") as Sealed | null; if (saved?.text && saved.opens) queueMicrotask(() => setSealed(saved)); } catch { /* private mode */ } }, []);
  function seal() {
    if (!text.trim()) return;
    const opens = new Date(); opens.setMonth(opens.getMonth() + months);
    const letter = { text: text.trim(), sealed: new Date().toISOString(), opens: opens.toISOString() };
    try { localStorage.setItem(FUTURE_KEY, JSON.stringify(letter)); } catch { /* private mode: it lives until the tab closes */ }
    setSealed(letter); setText(""); setOpen(false);
  }
  function discard() { try { localStorage.removeItem(FUTURE_KEY); } catch { /* private mode */ } setSealed(null); setReading(false); }
  if (!now) return null;
  if (sealed) {
    const ready = now >= new Date(sealed.opens).getTime(), days = Math.ceil((new Date(sealed.opens).getTime() - now) / 86400000);
    return <section className={`future-letter${ready ? " is-ready" : " is-sealed"}`} aria-live="polite">
      <span className="future-seal" aria-hidden="true" />
      {!ready ? <div><strong>{en ? "A letter to yourself is sealed" : "一封写给自己的信，已经封好"}</strong><p>{en ? `It opens on ${formatDay(sealed.opens, locale)} — ${days} ${days === 1 ? "day" : "days"} to go.` : `将在 ${formatDay(sealed.opens, locale)} 拆开，还有 ${days} 天。`}</p></div>
        : reading ? <div><strong>{en ? `From you, on ${formatDay(sealed.sealed, locale)}` : `${formatDay(sealed.sealed, locale)} 的你写道：`}</strong><p className="future-text">{sealed.text}</p><button type="button" className="text-link" onClick={discard}>{en ? "Put it away" : "收起这封信"}</button></div>
        : <div><strong>{en ? "Your letter from the past has arrived" : "过去的你寄来的信，到了"}</strong><button type="button" className="solid-button" onClick={() => setReading(true)}>{en ? "Open it" : "拆开"}</button></div>}
    </section>;
  }
  return <section className="future-letter">
    <span className="future-seal" aria-hidden="true" />
    {!open ? <div><strong>{en ? "Write to your future self" : "给未来的自己写一封信"}</strong><p>{en ? "Sealed in this browser until the day you choose. Nobody else ever sees it." : "封存在这个浏览器里，到你选的那天才能拆开。除了你，没有人看得到。"}</p><button type="button" className="outline-button" onClick={() => setOpen(true)}>✉ {en ? "Start a letter" : "开始写"}</button></div>
      : <div className="future-compose">
        <label className="sr-only" htmlFor="future-text">{en ? "Letter to your future self" : "写给未来的信"}</label>
        <textarea id="future-text" rows={4} maxLength={3000} value={text} onChange={event => setText(event.target.value)} placeholder={en ? "Dear me, by the time you read this…" : "亲爱的我，当你读到这封信的时候……"} autoFocus />
        <div className="future-actions" role="group" aria-label={en ? "When it opens" : "什么时候拆开"}>
          {spans.map(span => <button key={span.months} type="button" aria-pressed={months === span.months} onClick={() => setMonths(span.months)}>{en ? span.en : span.zh}</button>)}
          <button type="button" className="solid-button" disabled={!text.trim()} onClick={seal}>{en ? "Seal it" : "封好"}</button>
          <button type="button" className="text-link" onClick={() => setOpen(false)}>{en ? "Cancel" : "取消"}</button>
        </div>
      </div>}
  </section>;
}
