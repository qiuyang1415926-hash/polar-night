"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { compass, heliocentric, planets, SHANGHAI, skyAt, skyState, visibility } from "@/lib/planets";

type Place = { latitude: number; longitude: number; mine: boolean };
const meta = (id: string) => planets.find(planet => planet.id === id)!;
/** Looking up: zenith in the middle, north at the top, east on the left, as on a star chart held overhead. */
const dome = (altitude: number, azimuth: number) => { const r = (90 - altitude) / 90 * 100, a = azimuth * Math.PI / 180; return { x: -r * Math.sin(a), y: -r * Math.cos(a) }; };

/** Which planets are up, where, and whether you could see them: from Shanghai or from wherever you are. */
export function PlanetsTonight() {
  const locale = useLocale(), t = translator(locale);
  const [base, setBase] = useState<Date | null>(null), [offset, setOffset] = useState(0);
  const [place, setPlace] = useState<Place>({ ...SHANGHAI, mine: false }), [locating, setLocating] = useState(false);
  useEffect(() => { queueMicrotask(() => setBase(new Date())); }, []);
  const at = useMemo(() => base && new Date(base.getTime() + offset * 3600000), [base, offset]);
  const sky = useMemo(() => at && skyAt(at, place.latitude, place.longitude), [at, place]);
  const orbits = useMemo(() => at && [{ id: "earth" as const, zh: "地球", en: "Earth", color: "#6fa8ff" }, ...planets].map(body => ({ ...body, ...heliocentric(body.id, at) })), [at]);
  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => { setPlace({ latitude: coords.latitude, longitude: coords.longitude, mine: true }); setLocating(false); }, () => setLocating(false), { timeout: 10000, maximumAge: 3600000 });
  };
  const jumpTo = (hour: number) => {
    if (!base) return;
    const target = new Date(base); target.setHours(hour, 0, 0, 0);
    if (target < base) target.setDate(target.getDate() + 1);
    setOffset(Math.min(24, (target.getTime() - base.getTime()) / 3600000));
  };
  const time = at?.toLocaleString(locale === "en" ? "en-GB" : "zh-CN", { month: "short", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });
  const state = sky ? skyState(sky.sun.altitude) : "night";
  const rows = sky?.bodies.map(body => ({ body, ...meta(body.id), seen: visibility(body, sky.sun.altitude, meta(body.id).naked) })) ?? [];
  const seen = rows.filter(row => row.seen === "visible");
  const statusText = (row: (typeof rows)[number]) => ({
    visible: t(`可见 · ${compass(row.body.azimuth, "zh")}方，高 ${Math.round(row.body.altitude)}°`, `Visible · ${compass(row.body.azimuth, "en")}, ${Math.round(row.body.altitude)}° up`),
    below: t("在地平线下", "Below the horizon"),
    daylight: t(`天还亮 · ${compass(row.body.azimuth, "zh")}方，高 ${Math.round(row.body.altitude)}°`, `Sky too bright · ${compass(row.body.azimuth, "en")}, ${Math.round(row.body.altitude)}° up`),
    glare: t(`离太阳只有 ${Math.round(row.body.elongation)}°，淹没在阳光里`, `Only ${Math.round(row.body.elongation)}° from the Sun, lost in its glare`),
    faint: t(`在天上，但需要望远镜 · ${compass(row.body.azimuth, "zh")}方`, `Up, but needs a telescope · ${compass(row.body.azimuth, "en")}`),
  })[row.seen];

  return <section className="cosmos-block" id="planets" aria-labelledby="planets-title">
    <div className="section-heading"><div><h2 id="planets-title">{t("今晚的行星", "The planets tonight")}</h2><p className="section-aside">{t("根据行星轨道实时推算。拖动时间，看它们升起、落下；太阳一沉下去，天空就暗下来。", "Worked out live from their orbits. Drag through the hours to watch them rise and set; the sky darkens as the Sun goes down.")}</p></div></div>
    <div className="planet-controls">
      <div className="light-chips" role="group" aria-label={t("时间", "Time")}>
        <button aria-pressed={offset === 0} onClick={() => setOffset(0)}>{t("此刻", "Now")}</button>
        <button onClick={() => jumpTo(21)}>{t("今晚 21:00", "Tonight 21:00")}</button>
        <button onClick={() => jumpTo(5)}>{t("黎明 05:00", "Dawn 05:00")}</button>
        <button aria-pressed={place.mine} onClick={place.mine ? () => setPlace({ ...SHANGHAI, mine: false }) : locate} disabled={locating}>{locating ? t("定位中…", "Locating…") : place.mine ? t("回到上海", "Back to Shanghai") : t("用我的位置", "Use my location")}</button>
      </div>
      <label className="planet-time"><span>{time ?? "—"}</span><input type="range" min={0} max={24} step={0.25} value={offset} onChange={event => setOffset(Number(event.target.value))} aria-label={t("往后推的小时数", "Hours ahead")} /></label>
      <p className="planet-place">{place.mine ? t("你的位置", "Your location") : t("上海", "Shanghai")} · {Math.abs(place.latitude).toFixed(1)}°{place.latitude >= 0 ? "N" : "S"} {Math.abs(place.longitude).toFixed(1)}°{place.longitude >= 0 ? "E" : "W"}{place.mine && t("（只在你的浏览器里计算）", " (worked out in your browser only)")}</p>
    </div>
    <div className="planet-grid">
      <figure className={`planet-dome is-${state}`}>
        <svg viewBox="-118 -118 236 236" role="img" aria-label={seen.length ? t(`天上可见：${seen.map(row => row.zh).join("、")}`, `Visible: ${seen.map(row => row.en).join(", ")}`) : t("此刻没有肉眼可见的行星", "No naked-eye planets right now")}>
          <circle r="100" className="dome-sky" />
          {[30, 60].map(alt => <circle key={alt} r={(90 - alt) / 90 * 100} className="dome-ring" />)}
          <path d="M0-100V100M-100 0H100" className="dome-ring" />
          {[["N", "北", 0, -108], ["E", "东", -109, 4], ["S", "南", 0, 113], ["W", "西", 109, 4]].map(([en, zh, x, y]) => <text key={en} x={x} y={y} className="dome-cardinal">{t(String(zh), String(en))}</text>)}
          {sky && sky.sun.altitude > -1 && (() => { const p = dome(Math.max(0, sky.sun.altitude), sky.sun.azimuth); return <g className="dome-sun" transform={`translate(${p.x} ${p.y})`}><circle r="9" /><text y="-14">{t("太阳", "Sun")}</text></g>; })()}
          {rows.filter(row => row.body.altitude > 0).map(row => { const p = dome(row.body.altitude, row.body.azimuth); return <g key={row.id} className={`dome-planet is-${row.seen}`} transform={`translate(${p.x} ${p.y})`} style={{ "--c": row.color } as CSSProperties}><title>{t(row.zh, row.en)}</title><circle r={row.naked ? 4 : 2.6} /><text y="-8">{t(row.zh, row.en)}</text></g>; })}
        </svg>
        <figcaption>{seen.length ? t(`抬头可以看到：${seen.map(row => row.zh).join("、")}`, `Look up for ${seen.map(row => row.en).join(", ")}`) : state === "day" ? t("天还亮着。拖到天黑看看。", "It's still daylight. Drag on to nightfall.") : t("此刻没有肉眼可见的行星。", "No naked-eye planets right now.")}</figcaption>
      </figure>
      <ol className="planet-list">{rows.map(row => <li key={row.id} className={`is-${row.seen}`} style={{ "--c": row.color } as CSSProperties}>
        <span className="planet-dot" /><strong>{t(row.zh, row.en)}</strong><span className="planet-status">{statusText(row)}</span>
        <span className="planet-light">{t(`光从它那里到你这儿要 ${row.body.distance * 8.317 < 60 ? `${(row.body.distance * 8.317).toFixed(1)} 分钟` : `${(row.body.distance * 8.317 / 60).toFixed(1)} 小时`}`, `Its light takes ${row.body.distance * 8.317 < 60 ? `${(row.body.distance * 8.317).toFixed(1)} minutes` : `${(row.body.distance * 8.317 / 60).toFixed(1)} hours`} to reach you`)}</span>
      </li>)}</ol>
    </div>
    {orbits && <figure className="planet-orrery">
      <svg viewBox="-110 -110 220 220" role="img" aria-label={t("从北方俯瞰此刻的太阳系", "The solar system right now, seen from above the north")}>
        {orbits.map(body => { const a = Math.hypot(body.x, body.y), r = 10 + Math.sqrt(a) * 17, angle = Math.atan2(body.y, body.x); return <g key={body.id} style={{ "--c": body.color } as CSSProperties} className={body.id === "earth" ? "is-earth" : ""}>
          <circle r={r} className="orrery-orbit" /><circle cx={r * Math.cos(angle)} cy={-r * Math.sin(angle)} r={body.id === "earth" ? 4 : 3.2} className="orrery-body" />
          <title>{t(body.zh, body.en)}</title>{!["mercury", "venus", "mars"].includes(body.id) && <text x={r * Math.cos(angle)} y={-r * Math.sin(angle) - 7} className="orrery-label">{t(body.zh, body.en)}</text>}
        </g>; })}
        <circle r="5" className="orrery-sun" />
      </svg>
      <figcaption>{t("此刻的太阳系，从北方俯瞰，颜色与上面的列表一一对应。距离按平方根压缩，否则海王星要画在屏幕外三米。", "The solar system right now, seen from the north; colours match the list above. Distances are square-rooted; true to scale, Neptune would sit three metres off-screen.")}</figcaption>
    </figure>}
  </section>;
}
