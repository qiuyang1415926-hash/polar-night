/** Small astronomy for the "sky tonight" panel. Pure functions, accurate to about a day. */
const SYNODIC = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
const DAY = 86400000;

export type MoonPhase = { fraction: number; age: number; illumination: number; name: { zh: string; en: string }; daysToFull: number };

/** fraction: 0 new → 0.5 full → 1 new. */
export function moonPhase(date: Date): MoonPhase {
  const age = (((date.getTime() / DAY - KNOWN_NEW_MOON) % SYNODIC) + SYNODIC) % SYNODIC;
  const fraction = age / SYNODIC;
  const names: [number, string, string][] = [
    [.034, "新月", "New moon"], [.216, "峨眉月", "Waxing crescent"], [.284, "上弦月", "First quarter"], [.466, "盈凸月", "Waxing gibbous"],
    [.534, "满月", "Full moon"], [.716, "亏凸月", "Waning gibbous"], [.784, "下弦月", "Last quarter"], [.966, "残月", "Waning crescent"], [1.01, "新月", "New moon"],
  ];
  const [, zh, en] = names.find(([limit]) => fraction < limit)!;
  return { fraction, age, illumination: (1 - Math.cos(2 * Math.PI * fraction)) / 2, name: { zh, en }, daysToFull: ((.5 - fraction + 1) % 1) * SYNODIC };
}

/** The lit part of a moon of radius r centred at 0,0 (north-hemisphere view: waxing lit on the right). */
export function moonPath(fraction: number, r: number) {
  const k = Math.cos(2 * Math.PI * fraction), waxing = fraction < .5, rx = (r * Math.abs(k)).toFixed(2);
  return `M0,${-r} A${r},${r} 0 0 ${waxing ? 1 : 0} 0,${r} A${rx},${r} 0 0 ${waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0)} 0,${-r}Z`;
}

const declination = (date: Date) => {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0), dayOfYear = Math.floor((date.getTime() - start) / DAY);
  return -23.44 * Math.cos(2 * Math.PI * (dayOfYear + 10) / 365);
};
/** Polar night: the sun's upper edge (with refraction) never clears the horizon at noon; polar day: never sets. */
function state(date: Date, latitude: number): "night" | "day" | "normal" {
  const d = declination(date);
  if (90 - latitude + d < -.83) return "night";
  if (latitude - 90 + d > -.83) return "day";
  return "normal";
}
const startOfDay = (date: Date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

export type PolarStatus = { state: "night" | "day" | "normal"; day: number; daysLeft: number; until: Date; next: "night" | "day"; daysToNext: number };
/** Where a high-latitude place is in its year of light: inside polar night or day, and for how long. */
export function polarStatus(date: Date, latitude = 69.65): PolarStatus {
  const today = startOfDay(date), now = state(today, latitude);
  let day = 1, back = new Date(today.getTime() - DAY);
  while (now !== "normal" && state(back, latitude) === now && day < 200) { day++; back = new Date(back.getTime() - DAY); }
  let ahead = 0, cursor = today;
  while (state(cursor, latitude) === now && ahead < 400) { ahead++; cursor = new Date(cursor.getTime() + DAY); }
  // The next polar stretch: for an ordinary day it starts at `until`; inside one, after the ordinary days that follow.
  let toNext = ahead, probe = cursor;
  while (state(probe, latitude) === "normal" && toNext < 400) { toNext++; probe = new Date(probe.getTime() + DAY); }
  const next = state(probe, latitude) === "night" ? "night" : "day";
  return { state: now, day, daysLeft: ahead, until: cursor, next, daysToNext: toNext };
}

export type KpReading = { time: string; kp: number };
/** NOAA's feed has been both [{time_tag,Kp}] and [["time_tag","Kp",…],[…]]; accept either. */
export function parseKp(raw: unknown): KpReading[] {
  if (!Array.isArray(raw)) return [];
  const rows = raw.flatMap((row): KpReading[] => {
    if (Array.isArray(row)) { const kp = Number(row[1]); return typeof row[0] === "string" && Number.isFinite(kp) ? [{ time: row[0], kp }] : []; }
    if (row && typeof row === "object") { const value = row as Record<string, unknown>; const kp = Number(value.Kp ?? value.kp); return typeof value.time_tag === "string" && Number.isFinite(kp) ? [{ time: value.time_tag, kp }] : []; }
    return [];
  });
  return rows.slice(-8);
}
export function kpLevel(kp: number) {
  if (kp >= 7) return { zh: "强烈地磁暴：低纬度也可能看到极光", en: "Strong storm: auroras may reach far south" };
  if (kp >= 5) return { zh: "地磁暴：极光会延伸到更南的地方", en: "Geomagnetic storm: auroras spread south" };
  if (kp >= 4) return { zh: "活跃：北欧与加拿大的夜空正在舞动", en: "Active: lively skies over the Nordics and Canada" };
  if (kp >= 2) return { zh: "微动：极圈内可能看到淡淡的光", en: "Unsettled: faint light inside the Arctic circle" };
  return { zh: "平静：磁层今晚很安静", en: "Quiet: the magnetosphere is calm tonight" };
}
