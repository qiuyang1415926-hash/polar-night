"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { PlanetsTonight } from "@/components/cosmos/planets-tonight";
import { PhotonRide } from "@/components/cosmos/photon-ride";
import { departure, formatYear, lifeInSpace, motions, stars, type Star } from "@/lib/cosmos";

const BIRTH_KEY = "polar-night.birthday";
const number = (value: number, locale: "zh" | "en", digits = 0) => value.toLocaleString(locale === "en" ? "en-GB" : "zh-CN", { maximumFractionDigits: digits, minimumFractionDigits: digits });
const bigKm = (km: number, locale: "zh" | "en") => locale === "en" ? (km >= 1e9 ? `${number(km / 1e9, locale, 1)} billion km` : `${number(km / 1e6, locale, 1)} million km`) : (km >= 1e8 ? `${number(km / 1e8, locale, 1)} 亿公里` : `${number(km / 1e4, locale, 0)} 万公里`);

/** Seconds since this page opened, ticking ten times a second. */
function useElapsed() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => { const start = performance.now(); const timer = setInterval(() => setElapsed((performance.now() - start) / 1000), 100); return () => clearInterval(timer); }, []);
  return elapsed;
}

function Motion() {
  const locale = useLocale(), t = translator(locale), elapsed = useElapsed();
  return <section className="cosmos-block" aria-labelledby="motion-title">
    <div className="section-heading"><div><h2 id="motion-title">{t("此刻，你正在移动", "Right now, you are moving")}</h2><p className="section-aside">{t("坐着不动的你，其实从未停下。下面的数字从你打开这一页开始计算。", "Sitting still, you never stop. These numbers started when you opened this page.")}</p></div></div>
    <div className="motion-grid">
      <svg className="motion-orbits" viewBox="-110 -110 220 220" aria-hidden="true">{motions.map((motion, i) => <g key={motion.id} className="motion-ring" style={{ "--d": `${[10, 24, 60, 140][i]}s` } as CSSProperties}><circle r={28 + i * 24} /><circle r={4 - i * .5} cx={28 + i * 24} className="motion-body" /></g>)}<circle r="9" className="motion-you" /></svg>
      <ol className="motion-list">{motions.map(motion => <li key={motion.id}>
        <span className="motion-label">{t(motion.zh, motion.en)}</span>
        <strong className="motion-distance">{number(motion.kms * elapsed, locale, 1)}<small>{t(" 公里", " km")}</small></strong>
        <span className="motion-speed">{t(`每秒 ${motion.kms} 公里`, `${motion.kms} km per second`)} · {t(motion.note.zh, motion.note.en)}</span>
      </li>)}</ol>
    </div>
  </section>;
}

function TimeMachine() {
  const locale = useLocale(), t = translator(locale), year = new Date().getFullYear();
  const [chosen, setChosen] = useState<Star>(stars.find(star => star.id === "polaris")!);
  const position = (ly: number) => (Math.log10(ly) - Math.log10(3)) / (Math.log10(4e6) - Math.log10(3)) * 100;
  const pct = (ly: number) => `${position(ly).toFixed(3)}%`;
  return <section className="cosmos-block" aria-labelledby="time-title">
    <div className="section-heading"><div><h2 id="time-title">{t("星光时间机器", "The starlight time machine")}</h2><p className="section-aside">{t("你看到的每颗星，都是它很久以前的样子。点一颗，看看它的光是哪一年出发的。", "Every star you see is how it looked long ago. Pick one to see when its light set out.")}</p></div></div>
    <div className="light-ruler" role="group" aria-label={t("按距离排列的恒星", "Stars by distance")}>
      <div className="light-ruler-track" />
      {[10, 100, 1000, 1e4, 1e5, 1e6].map(tick => <span key={tick} className="light-ruler-tick" style={{ left: pct(tick) }}>{tick >= 1e4 ? (locale === "en" ? `${tick / 1000}k` : `${tick / 1e4} 万`) : tick}{t(" 光年", " ly")}</span>)}
      {stars.map((star, i) => <button key={star.id} className={`light-star${star.id === chosen.id ? " is-chosen" : ""}`} style={{ left: pct(star.ly), "--row": String(i % 3) } as CSSProperties} onClick={() => setChosen(star)} aria-pressed={star.id === chosen.id}><span className="light-star-dot" /><span className="light-star-name">{t(star.zh, star.en)}</span></button>)}
    </div>
    <div className="light-chips" role="group" aria-label={t("选择一颗星", "Choose a star")}>{stars.map(star => <button key={star.id} aria-pressed={star.id === chosen.id} onClick={() => setChosen(star)}>{t(star.zh, star.en)}</button>)}</div>
    <article className="light-card" key={chosen.id} aria-live="polite">
      <p className="eyebrow">{t(chosen.constellation.zh, chosen.constellation.en)} · {number(chosen.ly, locale, chosen.ly < 100 ? 1 : 0)}{t(" 光年", " light years")}</p>
      <h3>{t(chosen.zh, chosen.en)}</h3>
      <p className="light-departure">{t("今晚到达你眼中的这束光，出发于", "The light reaching you tonight set out in")} <strong>{formatYear(departure(chosen, year), locale)}</strong></p>
      {chosen.event && <p className="light-event">{t(chosen.event.zh, chosen.event.en)}</p>}
    </article>
  </section>;
}

function SameAge() {
  const locale = useLocale(), t = translator(locale);
  const [birthday, setBirthday] = useState(""), [now] = useState(() => new Date());
  useEffect(() => { try { const saved = localStorage.getItem(BIRTH_KEY); if (saved) queueMicrotask(() => setBirthday(saved)); } catch { /* private mode */ } }, []);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(birthday) && Date.parse(birthday) < now.getTime() && Date.parse(birthday) > Date.parse("1900-01-01");
  const life = valid ? lifeInSpace(new Date(`${birthday}T00:00:00`), now) : null;
  return <section className="cosmos-block" aria-labelledby="age-title">
    <div className="section-heading"><div><h2 id="age-title">{t("与你同龄的星光", "Starlight your own age")}</h2><p className="section-aside">{t("生日只保存在你的浏览器里，不会上传。", "Your birthday stays in this browser; it is never sent anywhere.")}</p></div></div>
    <label className="age-input"><span>{t("你的生日", "Your birthday")}</span><input type="date" value={birthday} max={now.toISOString().slice(0, 10)} onChange={event => { setBirthday(event.target.value); try { localStorage.setItem(BIRTH_KEY, event.target.value); } catch { /* storage unavailable */ } }} /></label>
    {life ? <div className="age-results">
      <dl className="age-stats">
        <div><dt>{t("你已绕太阳", "Trips around the Sun")}</dt><dd>{number(life.laps, locale, 2)}<small>{t(" 圈", "")}</small></dd></div>
        <div><dt>{t("在地球轨道上走过", "Along Earth's orbit")}</dt><dd>{bigKm(life.orbitKm, locale)}</dd></div>
        <div><dt>{t("随太阳在银河里穿行", "Through the galaxy with the Sun")}</dt><dd>{bigKm(life.galaxyKm, locale)}</dd></div>
        <div><dt>{t("经历的日出", "Sunrises")}</dt><dd>{number(life.days, locale)}</dd></div>
      </dl>
      <p className="age-star">{t("今晚抬头看", "Tonight, look up at")} <strong>{t(life.star.zh, life.star.en)}</strong>{t(`（${life.star.constellation.zh}，${life.star.ly} 光年）。`, ` (${life.star.constellation.en}, ${life.star.ly} light years).`)}{t("你看到的那束光，差不多正是在你出生的那一年出发的。它和你一起走到了今天。", " The light you see set out around the year you were born, and has travelled alongside you ever since.")}</p>
      <p className="quiet-note">{t(`你的年岁已经长过 ${life.beyond} 颗近邻恒星的光程：此刻它们发出的光，你都还来得及等到。`, `You are now older than the light-travel time from ${life.beyond} of our nearest stars: you could wait for any light they send tonight.`)}</p>
    </div> : <p className="quiet-note">{t("填上生日，看看宇宙尺度下的你。", "Add your birthday to see yourself at cosmic scale.")}</p>}
  </section>;
}

/** Where you are, and when: your motion through space, how old starlight is, and starlight your age. */
export function CosmicAddress() {
  return <><Motion /><PlanetsTonight /><PhotonRide /><TimeMachine /><SameAge /></>;
}
