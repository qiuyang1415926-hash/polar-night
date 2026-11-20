import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { getAuroraActivity } from "@/lib/aurora-activity";
import { kpLevel, moonPath, moonPhase, polarStatus } from "@/lib/sky";
import { shanghaiEvening } from "@/lib/planets";
import { translator, type Locale } from "@/lib/i18n";

/** Tonight's sky: the moon, the Arctic's polar night, and live aurora activity. */
export function SkyPanel({ locale }: { locale: Locale }) {
  const t = translator(locale), now = new Date(), moon = moonPhase(now), polar = polarStatus(now);
  const evening = shanghaiEvening(now), names = evening.planets.map(p => ({ mercury: ["水星", "Mercury"], venus: ["金星", "Venus"], mars: ["火星", "Mars"], jupiter: ["木星", "Jupiter"], saturn: ["土星", "Saturn"] } as Record<string, string[]>)[p.id]?.[locale === "en" ? 1 : 0]).filter(Boolean);
  const total = polar.day - 1 + polar.daysLeft;
  const polarLine = polar.state === "night"
    ? t(`极夜第 ${polar.day} 天 · 再过 ${polar.daysLeft} 天，太阳回来`, `Polar night, day ${polar.day} · the sun returns in ${polar.daysLeft} days`)
    : polar.state === "day"
      ? t(`极昼第 ${polar.day} 天 · 午夜的太阳还会停留 ${polar.daysLeft} 天`, `Midnight sun, day ${polar.day} · ${polar.daysLeft} more days of it`)
      : polar.next === "night"
        ? t(`还有 ${polar.daysToNext} 天，太阳将整日不再升起`, `In ${polar.daysToNext} days the sun stops rising`)
        : t(`还有 ${polar.daysToNext} 天，迎来不落的午夜太阳`, `In ${polar.daysToNext} days, the sun stops setting`);
  return <div className="sky-panel">
    <div className="sky-moon">
      <svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="moon-light" cx="35%" cy="35%" r="75%"><stop offset="0" stopColor="currentColor" stopOpacity=".95" /><stop offset="1" stopColor="currentColor" stopOpacity=".7" /></radialGradient></defs><circle r="40" className="sky-moon-dark" /><path d={moonPath(moon.fraction, 40)} fill="url(#moon-light)" /></svg>
      <div><p className="eyebrow">{t("今晚的月亮", "Tonight's moon")}</p><h3>{moon.name[locale]}</h3><p>{t(`照亮 ${Math.round(moon.illumination * 100)}% · 月龄 ${moon.age.toFixed(1)} 天`, `${Math.round(moon.illumination * 100)}% lit · ${moon.age.toFixed(1)} days old`)}</p><p className="sky-muted">{moon.daysToFull < .75 ? t("今夜正圆", "Full tonight") : t(`${Math.round(moon.daysToFull)} 天后满月`, `Full in ${Math.round(moon.daysToFull)} days`)}</p></div>
    </div>
    <div className="sky-polar">
      <p className="eyebrow">{t("特罗姆瑟 · 北纬 69.6°", "Tromsø · 69.6° N")}</p>
      <p className="sky-polar-line">{polarLine}</p>
      <p className="sky-planets"><Link href="/cosmos#planets">{names.length ? t(`今晚上海抬头可见：${names.join("、")}`, `Over Shanghai tonight: ${names.join(", ")}`) : t("今晚上海没有明亮的行星", "No bright planets over Shanghai tonight")} →</Link></p>
      {polar.state !== "normal" && <div className="sky-progress" role="img" aria-label={polarLine}><span style={{ "--p": `${Math.round((polar.day / Math.max(1, total)) * 100)}%` } as CSSProperties} /></div>}
    </div>
    <Suspense fallback={<div className="sky-aurora is-loading" aria-hidden="true"><p className="eyebrow">{t("极光活动", "Aurora activity")}</p><div className="kp-bars">{Array.from({ length: 8 }, (_, i) => <span key={i} />)}</div></div>}>
      <AuroraIndex locale={locale} />
    </Suspense>
  </div>;
}

async function AuroraIndex({ locale }: { locale: Locale }) {
  const t = translator(locale), readings = await getAuroraActivity();
  if (!readings.length) return <div className="sky-aurora"><p className="eyebrow">{t("极光活动", "Aurora activity")}</p><p className="sky-muted">{t("今晚的空间天气暂时读不到。", "Space weather is unavailable right now.")}</p></div>;
  const latest = readings.at(-1)!.kp, level = kpLevel(latest);
  return <div className="sky-aurora">
    <p className="eyebrow">{t("极光活动 · 行星 Kp 指数", "Aurora activity · planetary Kp")}</p>
    <div className="kp-now"><strong>{latest.toFixed(1).replace(/\.0$/, "")}</strong><span>/ 9</span></div>
    <p>{level[locale]}</p>
    <div className="kp-bars" role="img" aria-label={t(`过去 24 小时 Kp：${readings.map(r => r.kp).join("、")}`, `Kp over the last 24 hours: ${readings.map(r => r.kp).join(", ")}`)}>
      {readings.map((reading, index) => <span key={reading.time} className={reading.kp >= 5 ? "storm" : reading.kp >= 4 ? "active" : ""} style={{ "--h": `${Math.max(6, (reading.kp / 9) * 100)}%`, "--i": index } as CSSProperties} />)}
    </div>
    <p className="sky-muted">{t("过去 24 小时 · 每 3 小时 · 数据来自 NOAA", "Last 24 hours · every 3 hours · data from NOAA")}</p>
  </div>;
}
