"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { C, photonStops } from "@/lib/planets";

const notes: Record<string, { zh: string; en: string }> = {
  earth: { zh: "你此刻看到的太阳，是它 8 分 19 秒之前的样子。", en: "The Sun you see is the Sun of 8 minutes 19 seconds ago." },
  jupiter: { zh: "1676 年，罗默正是靠木卫一的“迟到”，第一次量出了光速。", en: "In 1676, Rømer first measured the speed of light from Io running late." },
  neptune: { zh: "从这里看，太阳只是一颗格外亮的星。", en: "From here the Sun is just an unusually bright star." },
  voyager: { zh: "人类送得最远的东西，1977 年出发，至今仍在发回信号。", en: "The farthest thing we have sent, launched in 1977 and still calling home." },
  oort: { zh: "太阳引力的边疆，长周期彗星的故乡。", en: "The frontier of the Sun's pull, where long-period comets are born." },
  proxima: { zh: "离太阳最近的恒星。在宇宙的尺度上，这只是隔壁。", en: "The nearest star to the Sun. On the cosmic scale, next door." },
};
const speeds = [{ x: 1, zh: "真实光速", en: "True speed" }, { x: 60, zh: "1 秒 = 1 分钟", en: "1 s = 1 min" }, { x: 3600, zh: "1 秒 = 1 小时", en: "1 s = 1 h" }, { x: 86400, zh: "1 秒 = 1 天", en: "1 s = 1 day" }];
const END = photonStops.at(-1)!.km / C;
const position = (seconds: number) => (Math.log10(Math.max(1, seconds)) / Math.log10(END) * 100).toFixed(3);

function duration(seconds: number, locale: "zh" | "en") {
  const s = Math.floor(seconds), [y, d, h, m, sec] = [Math.floor(s / 31557600), Math.floor(s % 31557600 / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
  const parts = locale === "en" ? [[y, "y"], [d, "d"], [h, "h"], [m, "m"], [sec, "s"]] : [[y, " 年"], [d, " 天"], [h, " 小时"], [m, " 分"], [sec, " 秒"]];
  const first = parts.findIndex(([value]) => value), shown = first < 0 ? [parts[4]] : parts.slice(first, first + 2);
  return shown.map(([value, unit]) => `${value}${unit}`).join(" ");
}

/** Leave the Sun as a photon and see how long the solar system really is. */
export function PhotonRide() {
  const locale = useLocale(), t = translator(locale);
  const [seconds, setSeconds] = useState(0), [running, setRunning] = useState(false), [speed, setSpeed] = useState(60);
  const speedRef = useRef(speed);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => {
    if (!running) return;
    let frame = 0, last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(.25, (now - last) / 1000) : 0; last = now;
      setSeconds(value => { const next = value + dt * speedRef.current; if (next >= END) { setRunning(false); return END; } return next; });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  const km = seconds * C, passed = photonStops.filter(stop => stop.km / C <= seconds), last = passed.at(-1), next = photonStops.find(stop => stop.km / C > seconds);
  const note = last && notes[last.id];
  return <section className="cosmos-block" aria-labelledby="photon-title">
    <div className="section-heading"><div><h2 id="photon-title">{t("乘一束光离开太阳", "Ride a beam of light out of the Sun")}</h2><p className="section-aside">{t("宇宙里最快的东西，每秒 30 万公里。跟着它走一趟，才知道太阳系有多空旷。", "The fastest thing there is, 300,000 km every second. Ride along and feel how empty the solar system is.")}</p></div></div>
    <div className="photon-panel">
      <div className="photon-readout" aria-live="polite">
        <p className="photon-time">{duration(seconds, locale)}</p>
        <p className="photon-km">{km < 1e8 ? t(`${Math.round(km / 1e4).toLocaleString()} 万公里`, `${Math.round(km).toLocaleString("en-GB")} km`) : t(`${(km / 1e8).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 亿公里`, `${(km / 1e9).toLocaleString("en-GB", { maximumFractionDigits: 1 })} billion km`)}</p>
        <p className="photon-next">{next ? t(`下一站：${next.zh}，还要 ${duration(next.km / C - seconds, "zh")}`, `Next: ${next.en}, in ${duration(next.km / C - seconds, "en")}`) : t("你到了。", "You have arrived.")}</p>
      </div>
      <div className="photon-buttons">
        <button className="button" onClick={() => { if (seconds >= END) setSeconds(0); setRunning(!running); }}>{running ? t("暂停", "Pause") : seconds ? (seconds >= END ? t("再来一次", "Again") : t("继续", "Resume")) : t("出发", "Set off")}</button>
        {seconds > 0 && <button className="text-link" onClick={() => { setRunning(false); setSeconds(0); }}>{t("回到太阳", "Back to the Sun")}</button>}
        <div className="light-chips" role="group" aria-label={t("速度", "Speed")}>{speeds.map(option => <button key={option.x} aria-pressed={speed === option.x} onClick={() => setSpeed(option.x)}>{t(option.zh, option.en)}</button>)}</div>
      </div>
    </div>
    <div className="photon-track" style={{ "--p": `${position(seconds)}%` } as CSSProperties}>
      <span className="photon-sun" aria-hidden="true" />
      <span className="photon-trail" aria-hidden="true" />
      {photonStops.map((stop, i) => <button key={stop.id} className={`photon-stop${stop.km / C <= seconds ? " is-passed" : ""}${stop.id === (last ?? photonStops[0]).id && last ? " is-current" : ""}${stop.id === next?.id ? " is-next" : ""}`} style={{ left: `${position(stop.km / C)}%`, "--row": String(i % 2) } as CSSProperties} onClick={() => { setRunning(false); setSeconds(stop.km / C); }} title={t(`${stop.zh} · ${duration(stop.km / C, "zh")}`, `${stop.en} · ${duration(stop.km / C, "en")}`)}><span className="photon-stop-dot" /><span className="photon-stop-name">{t(stop.zh, stop.en)}</span></button>)}
      <span className="photon" aria-hidden="true" />
      {[[60, "1 分钟", "1 min"], [3600, "1 小时", "1 hour"], [86400, "1 天", "1 day"], [31557600, "1 年", "1 year"]].map(([s, zh, en]) => <span key={en} className="photon-tick" style={{ left: `${position(Number(s))}%` }}>{t(String(zh), String(en))}</span>)}
    </div>
    {note && last && <p className="light-event photon-note" key={last.id}>{t(`${last.zh}：`, `${last.en}: `)}{t(note.zh, note.en)}</p>}
  </section>;
}
