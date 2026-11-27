/** The studio's private fitness log: workouts and daily weight, summed up by week, month or year.
 *  Shared by the studio (client) and its API (server). Days are Taipei days (UTC+8, no daylight saving). */
import { InputError } from "./cms/validation";

export type Workout = { id: string; started_at: string; activity: string; duration_min: number; kcal: number | null; avg_hr: number | null; max_hr: number | null; distance_km: number | null; note: string };
export type Weight = { day: string; kg: number };
export type PeriodKind = "week" | "month" | "year";
export const workoutColumns = "id,started_at,activity,duration_min,kcal,avg_hr,max_hr,distance_km,note";

/** Names as the Fitness app shows them, offered as suggestions; any other name is fine too. */
export const ACTIVITIES = ["乒乓球", "跑步", "步行", "骑行", "游泳", "羽毛球", "篮球", "足球", "网球", "徒步", "力量训练", "核心训练", "高强度间歇训练", "瑜伽", "普拉提", "椭圆机", "划船机", "跳绳", "舞蹈", "其他"] as const;

const DAY = 864e5, TAIPEI = 8 * 36e5;
const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
/** The Taipei calendar day of an instant. */
export function taipeiDate(at: string | number | Date) { return new Date(new Date(at).getTime() + TAIPEI).toISOString().slice(0, 10); }
export function taipeiTime(at: string) { return new Date(new Date(at).getTime() + TAIPEI).toISOString().slice(11, 16); }
/** "2026-11-27" + "19:30" in Taipei → an ISO instant. */
export function taipeiInstant(day: string, time: string) { return new Date(Date.parse(`${day}T${time}:00Z`) - TAIPEI).toISOString(); }
const addDays = (day: string, count: number) => new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY).toISOString().slice(0, 10);

function number(data: Record<string, unknown>, key: string, label: string, min: number, max: number, required = false) {
  const raw = data[key];
  if (raw === null || raw === undefined || raw === "") { if (required) throw new InputError(`请填写${label}。`); return null; }
  const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.trim()) : NaN;
  if (!Number.isFinite(value) || value < min || value > max) throw new InputError(`${label}应在 ${min}–${max} 之间。`);
  return value;
}
function record(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new InputError("提交内容格式不正确。");
  return input as Record<string, unknown>;
}

/** A workout from the studio form: { day, time, activity, duration_min, kcal?, avg_hr?, max_hr?, distance_km?, note? }. */
export function workoutRow(input: unknown) {
  const data = record(input);
  const day = typeof data.day === "string" ? data.day : "", time = typeof data.time === "string" && data.time ? data.time : "12:00";
  if (!isDay(day)) throw new InputError("日期格式不正确。");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new InputError("时间格式不正确。");
  const activity = typeof data.activity === "string" ? data.activity.trim() : "";
  if (!activity || Array.from(activity).length > 40) throw new InputError("请填写运动项目（40 字以内）。");
  const note = typeof data.note === "string" ? data.note.trim() : "";
  if (note.length > 500) throw new InputError("备注不能超过 500 字。");
  const round = (value: number | null) => value === null ? null : Math.round(value);
  const avg_hr = round(number(data, "avg_hr", "平均心率", 20, 250)), max_hr = round(number(data, "max_hr", "最高心率", 20, 250));
  if (avg_hr !== null && max_hr !== null && max_hr < avg_hr) throw new InputError("最高心率不应低于平均心率。");
  const duration = number(data, "duration_min", "时长（分钟）", 1, 1440, true) as number;
  const distance = number(data, "distance_km", "距离（公里）", 0, 1000);
  return {
    started_at: taipeiInstant(day, time), activity, note, avg_hr, max_hr,
    duration_min: Math.round(duration * 10) / 10,
    kcal: round(number(data, "kcal", "卡路里", 0, 20000)),
    distance_km: distance === null || distance === 0 ? null : Math.round(distance * 100) / 100,
  };
}

/** { day, kg }; an empty kg means "remove that day's weight". */
export function weightInput(input: unknown) {
  const data = record(input);
  const day = typeof data.day === "string" ? data.day : "";
  if (!isDay(day)) throw new InputError("日期格式不正确。");
  const kg = number(data, "kg", "体重（kg）", 20, 300);
  return { day, kg: kg === null ? null : Math.round(kg * 100) / 100 };
}

/** Supabase returns numeric columns as strings; the studio wants numbers. */
export function toWorkout(row: Record<string, unknown>): Workout {
  const num = (value: unknown) => value === null || value === undefined ? null : Number(value);
  return { id: String(row.id), started_at: String(row.started_at), activity: String(row.activity), duration_min: Number(row.duration_min), kcal: num(row.kcal), avg_hr: num(row.avg_hr), max_hr: num(row.max_hr), distance_km: num(row.distance_km), note: String(row.note ?? "") };
}
export function toWeight(row: Record<string, unknown>): Weight { return { day: String(row.day), kg: Number(row.kg) }; }

/** The week (Monday first), month or year containing `day`, as inclusive Taipei days. */
export function periodOf(kind: PeriodKind, day: string) {
  if (kind === "year") { const y = day.slice(0, 4); return { kind, start: `${y}-01-01`, end: `${y}-12-31`, label: `${y} 年` }; }
  if (kind === "month") {
    const [y, m] = day.split("-").map(Number), end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    return { kind, start: `${day.slice(0, 7)}-01`, end, label: `${y} 年 ${m} 月` };
  }
  const weekday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7, start = addDays(day, -weekday), end = addDays(start, 6);
  const short = (value: string) => `${Number(value.slice(5, 7))} 月 ${Number(value.slice(8))} 日`;
  return { kind, start, end, label: `${start.slice(0, 4)} 年 ${short(start)} – ${short(end)}` };
}
/** The period before (-1) or after (+1) the one containing `day`. */
export function shiftPeriod(kind: PeriodKind, day: string, step: number) {
  const period = periodOf(kind, day);
  if (kind === "week") return addDays(period.start, step * 7);
  const [y, m] = period.start.split("-").map(Number);
  return kind === "year" ? `${y + step}-01-01` : new Date(Date.UTC(y, m - 1 + step, 1)).toISOString().slice(0, 10);
}

export type ActivityTotal = { activity: string; count: number; minutes: number; kcal: number; avg_hr: number | null; max_hr: number | null; km: number };
export type Summary = { days: number; count: number; minutes: number; kcal: number; avg_hr: number | null; byActivity: ActivityTotal[]; weight: { first: Weight; last: Weight; min: number; max: number; avg: number; count: number } | null };

/** Plain totals for a period. Average heart rate is weighted by each workout's length. */
export function summarize(workouts: Workout[], weights: Weight[], start: string, end: string): Summary {
  const inside = workouts.filter(item => { const day = taipeiDate(item.started_at); return day >= start && day <= end; });
  const totals = (items: Workout[]) => {
    const rated = items.filter(item => item.avg_hr !== null), ratedMinutes = rated.reduce((sum, item) => sum + item.duration_min, 0);
    const maxes = items.flatMap(item => item.max_hr ?? item.avg_hr ?? []);
    return {
      count: items.length,
      minutes: items.reduce((sum, item) => sum + item.duration_min, 0),
      kcal: items.reduce((sum, item) => sum + (item.kcal ?? 0), 0),
      avg_hr: ratedMinutes ? Math.round(rated.reduce((sum, item) => sum + (item.avg_hr as number) * item.duration_min, 0) / ratedMinutes) : null,
      max_hr: maxes.length ? Math.max(...maxes) : null,
      km: Math.round(items.reduce((sum, item) => sum + (item.distance_km ?? 0), 0) * 100) / 100,
    };
  };
  const groups = new Map<string, Workout[]>();
  for (const item of inside) groups.set(item.activity, [...(groups.get(item.activity) ?? []), item]);
  const byActivity = [...groups].map(([activity, items]) => ({ activity, ...totals(items) })).sort((a, b) => b.minutes - a.minutes || b.count - a.count);
  const all = totals(inside);
  const kept = weights.filter(item => item.day >= start && item.day <= end).sort((a, b) => a.day.localeCompare(b.day));
  const weight = kept.length ? {
    first: kept[0], last: kept[kept.length - 1], count: kept.length,
    min: Math.min(...kept.map(item => item.kg)), max: Math.max(...kept.map(item => item.kg)),
    avg: Math.round(kept.reduce((sum, item) => sum + item.kg, 0) / kept.length * 100) / 100,
  } : null;
  return { days: new Set(inside.map(item => taipeiDate(item.started_at))).size, count: all.count, minutes: all.minutes, kcal: all.kcal, avg_hr: all.avg_hr, byActivity, weight };
}

/** 95 → "1 小时 35 分", 40 → "40 分钟". */
export function formatMinutes(minutes: number) {
  const total = Math.round(minutes), hours = Math.floor(total / 60), rest = total % 60;
  return hours ? `${hours} 小时${rest ? ` ${rest} 分` : ""}` : `${total} 分钟`;
}
