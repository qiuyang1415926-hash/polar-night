"use client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { studioFetch } from "./api";
import { ACTIVITIES, taipeiDate, taipeiInstant, taipeiTime, formatMinutes, periodOf, shiftPeriod, summarize, type PeriodKind, type Weight, type Workout } from "@/lib/fitness";

/** The author's private fitness log: a panel of tiles for the week, month or year, a square for every day,
 *  and a small form to type in the day's workouts and weight. */
export type FitnessData = { workouts: Workout[]; weights: Weight[] };
type Draft = { id: string | null; day: string; time: string; activity: string; duration_min: string; kcal: string; avg_hr: string; max_hr: string; distance_km: string; note: string };

// Kept between tab switches, so coming back to the tab shows the log at once.
let remembered: FitnessData | null = null, pending: Promise<FitnessData> | null = null;
/** Reads the log once; the studio calls this in the background so the tab opens already filled. */
export function loadFitness() {
  if (remembered) return Promise.resolve(remembered);
  pending ??= studioFetch<FitnessData>("/api/admin/fitness").then(data => (remembered = data)).finally(() => { pending = null; });
  return pending;
}
const number = (value: string) => value.trim() === "" ? null : Number(value);
/** What the server will store, shown straight away while the save is on its way. */
const preview = (draft: Draft, id: string): Workout => ({ id, started_at: taipeiInstant(draft.day, draft.time || "12:00"), activity: draft.activity.trim(), duration_min: Number(draft.duration_min), kcal: number(draft.kcal), avg_hr: number(draft.avg_hr), max_hr: number(draft.max_hr), distance_km: number(draft.distance_km) || null, note: draft.note.trim() });

const today = () => taipeiDate(Date.now());
const blank = (day = today()): Draft => ({ id: null, day, time: "", activity: "", duration_min: "", kcal: "", avg_hr: "", max_hr: "", distance_km: "", note: "" });
const text = (value: number | null) => value === null ? "" : String(value);
const json = (body: unknown) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const kinds: { id: PeriodKind; name: string }[] = [{ id: "week", name: "周" }, { id: "month", name: "月" }, { id: "year", name: "年" }];
const WEEK = "一二三四五六日";
const addDays = (day: string, count: number) => new Date(Date.parse(`${day}T00:00:00Z`) + count * 864e5).toISOString().slice(0, 10);
const weekday = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
const shortDay = (day: string) => `${Number(day.slice(5, 7))} 月 ${Number(day.slice(8))} 日`;
/** Squares darken with the time spent moving that day: none, under 30 min, under an hour, under 90, longer. */
const LEVELS = [30, 60, 90];
const level = (minutes: number) => minutes <= 0 ? 0 : LEVELS.findIndex(limit => minutes < limit) + 1 || 4;

/** "12 小时 30 分" as big digits with small units. */
function Duration({ minutes }: { minutes: number }) {
  const total = Math.round(minutes), hours = Math.floor(total / 60), rest = total % 60;
  return <>{hours > 0 && <><b>{hours}</b><small>小时</small></>}{(rest > 0 || hours === 0) && <><b>{rest}</b><small>分</small></>}</>;
}
function Tile({ label, children, note }: { label: string; children: React.ReactNode; note?: React.ReactNode }) {
  return <div className="fit-tile"><span className="fit-label">{label}</span><p className="fit-value">{children}</p>{note && <span className="fit-note">{note}</span>}</div>;
}

export function FitnessLog({ initial, onDirty }: { initial?: FitnessData; onDirty?: (dirty: boolean) => void }) {
  const start = initial ?? remembered;
  const [workouts, setWorkouts] = useState<Workout[]>(start?.workouts ?? []), [weights, setWeights] = useState<Weight[]>(start?.weights ?? []);
  const [loading, setLoading] = useState(!start), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null), [touched, setTouched] = useState(false);
  const [weightTyped, setWeightTyped] = useState<string | null>(null);
  const [kind, setKind] = useState<PeriodKind>("week"), [anchor, setAnchor] = useState(today), [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    if (initial) { remembered = initial; return; }
    let active = true;
    loadFitness().then(data => { if (active) { setWorkouts(data.workouts); setWeights(data.weights); } }).catch(error => { if (active) setError(error.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  // Once per visit to the tab; later changes are applied locally.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (!loading) remembered = { workouts, weights }; }, [workouts, weights, loading]);
  useEffect(() => { onDirty?.(touched || weightTyped !== null); }, [touched, weightTyped, onDirty]);

  const period = periodOf(kind, anchor), now = today();
  const summary = useMemo(() => summarize(workouts, weights, period.start, period.end), [workouts, weights, period.start, period.end]);
  const byDay = useMemo(() => {
    const map = new Map<string, { workouts: Workout[]; minutes: number; weight?: number }>();
    const slot = (day: string) => { let entry = map.get(day); if (!entry) map.set(day, entry = { workouts: [], minutes: 0 }); return entry; };
    for (const item of workouts) { const entry = slot(taipeiDate(item.started_at)); entry.workouts.push(item); entry.minutes += item.duration_min; }
    for (const item of weights) slot(item.day).weight = item.kg;
    for (const entry of map.values()) entry.workouts.sort((a, b) => a.started_at.localeCompare(b.started_at));
    return map;
  }, [workouts, weights]);
  const activities = useMemo(() => [...new Set([...workouts.map(item => item.activity), ...ACTIVITIES])], [workouts]);

  // The day shown in detail: the one clicked, else the latest day with something on it, else today or the period's end.
  const inPeriod = (day: string) => day >= period.start && day <= period.end;
  const focus = picked && inPeriod(picked) ? picked : [...byDay.keys()].filter(inPeriod).sort().at(-1) ?? (inPeriod(now) ? now : period.end);
  const focused = byDay.get(focus);
  const elapsed = Math.max(1, Math.round((Date.parse(`${period.end < now ? period.end : now}T00:00:00Z`) - Date.parse(`${period.start}T00:00:00Z`)) / 864e5) + 1);
  const savedWeight = weights.find(item => item.day === focus), weightValue = weightTyped ?? (savedWeight ? String(savedWeight.kg) : "");

  const edit = (patch: Partial<Draft>) => { setDraft(current => current && { ...current, ...patch }); setTouched(true); };
  const close = () => { setDraft(null); setTouched(false); };
  function step(direction: number) { setAnchor(shiftPeriod(kind, anchor, direction)); setPicked(null); }
  function pick(day: string) { setPicked(day); setWeightTyped(null); if (draft && !draft.id && !touched) setDraft(blank(day)); }

  async function save(event: FormEvent) {
    event.preventDefault(); if (busy || !draft) return; setBusy(true); setError("");
    const { id, ...body } = draft, before = workouts, temporary = id ?? `pending-${Date.now()}`;
    // The board changes at once; if the server refuses, it goes back and the form reopens with the reason.
    setWorkouts(current => id ? current.map(item => item.id === id ? preview(draft, id) : item) : [preview(draft, temporary), ...current]);
    if (!inPeriod(draft.day)) setAnchor(draft.day);
    setPicked(draft.day); close();
    try {
      const data = id ? await studioFetch<{ workout: Workout }>(`/api/admin/fitness/workouts/${id}`, { method: "PATCH", ...json(body) }) : await studioFetch<{ workout: Workout }>("/api/admin/fitness/workouts", { method: "POST", ...json(body) });
      setWorkouts(current => current.map(item => item.id === temporary ? data.workout : item));
    } catch (error) { setWorkouts(before); setDraft(draft); setTouched(true); setError((error as Error).message); } finally { setBusy(false); }
  }
  async function remove(item: Workout) {
    if (busy || !window.confirm(`删除这条「${item.activity}」？`)) return; setBusy(true); setError("");
    const before = workouts; setWorkouts(current => current.filter(entry => entry.id !== item.id)); if (draft?.id === item.id) close();
    try { await studioFetch(`/api/admin/fitness/workouts/${item.id}`, { method: "DELETE" }); }
    catch (error) { setWorkouts(before); setError((error as Error).message); } finally { setBusy(false); }
  }
  async function saveWeight(event: FormEvent) {
    event.preventDefault(); if (busy) return; setBusy(true); setError("");
    const before = weights, kg = number(weightValue), typed = weightTyped;
    setWeights(current => [...current.filter(item => item.day !== focus), ...(kg !== null && Number.isFinite(kg) ? [{ day: focus, kg }] : [])]); setWeightTyped(null);
    try {
      const data = await studioFetch<{ weight: Weight | null; day: string }>("/api/admin/fitness/weights", { method: "PUT", ...json({ day: focus, kg: weightValue }) });
      setWeights(current => [...current.filter(item => item.day !== data.day), ...(data.weight ? [data.weight] : [])]);
    } catch (error) { setWeights(before); setWeightTyped(typed); setError((error as Error).message); } finally { setBusy(false); }
  }
  function open(item: Workout) {
    setDraft({ id: item.id, day: taipeiDate(item.started_at), time: taipeiTime(item.started_at), activity: item.activity, duration_min: text(item.duration_min), kcal: text(item.kcal), avg_hr: text(item.avg_hr), max_hr: text(item.max_hr), distance_km: text(item.distance_km), note: item.note });
    setTouched(false);
  }

  /** One square per day. A week is seven large squares, a month a calendar, a year a strip of weeks. */
  function square(day: string, size: "large" | "medium" | "small") {
    const entry = byDay.get(day), minutes = entry?.minutes ?? 0, future = day > now;
    const names = [...new Set(entry?.workouts.map(item => item.activity) ?? [])];
    const label = `${shortDay(day)}，${minutes ? `${names.join("、")} ${formatMinutes(minutes)}` : "没有运动"}${entry?.weight !== undefined ? `，体重 ${entry.weight} kg` : ""}`;
    return <button key={day} type="button" className={`fit-day is-${size}`} data-level={level(minutes)} aria-pressed={day === focus} aria-label={label} title={label} disabled={future} data-today={day === now || undefined} onClick={() => pick(day)}>
      {size !== "small" && <span className="fit-day-date">{size === "large" ? `周${WEEK[weekday(day)]}` : Number(day.slice(8))}</span>}
      {size === "large" && <span className="fit-day-body">{minutes > 0 && <strong>{Math.round(minutes)}<small>分</small></strong>}<span>{names.join(" · ")}</span></span>}
    </button>;
  }
  function grid() {
    if (kind === "week") return <div className="fit-days is-week">{Array.from({ length: 7 }, (_, i) => square(addDays(period.start, i), "large"))}</div>;
    if (kind === "month") {
      const count = Number(period.end.slice(8));
      return <div className="fit-days is-month"><div className="fit-weekdays" aria-hidden="true">{[...WEEK].map(day => <span key={day}>{day}</span>)}</div>{Array.from({ length: weekday(period.start) }, (_, i) => <span key={`gap-${i}`} />)}{Array.from({ length: count }, (_, i) => square(addDays(period.start, i), "medium"))}</div>;
    }
    const first = addDays(period.start, -weekday(period.start)), weeks: string[][] = [];
    for (let day = first; day <= period.end; day = addDays(day, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(day, i)));
    return <div className="fit-days is-year"><div className="fit-year-months" aria-hidden="true">{weeks.map((week, i) => { const month = week.find(day => day.endsWith("-01") && inPeriod(day)); return <span key={i}>{month ? Number(month.slice(5, 7)) : ""}</span>; })}</div><div className="fit-year-grid">{weeks.map((week, i) => <div key={i} className="fit-year-week">{week.map(day => inPeriod(day) ? square(day, "small") : <span key={day} />)}</div>)}</div></div>;
  }

  return <section className="fit">
    <header className="fit-bar">
      <h2>运动</h2>
      <div className="fit-switch" role="group" aria-label="汇总范围">{kinds.map(item => <button key={item.id} aria-pressed={kind === item.id} onClick={() => { setKind(item.id); setPicked(null); }}>{item.name}</button>)}</div>
      <div className="fit-period"><button onClick={() => step(-1)} aria-label="上一段">←</button><h3>{period.label}</h3><button onClick={() => step(1)} disabled={period.end >= now} aria-label="下一段">→</button></div>
      {!inPeriod(now) && <button className="text-link" onClick={() => { setAnchor(now); setPicked(null); }}>回到现在</button>}
      <button className="fit-add" onClick={() => draft ? close() : setDraft(blank(focus))} aria-expanded={draft !== null}>{draft ? "收起" : "＋ 记一次"}</button>
    </header>

    {draft && <form className="fit-form" onSubmit={save} aria-label={draft.id ? "修改运动记录" : "记一次运动"}>
      <label>日期<input type="date" required value={draft.day} max={now} onChange={event => edit({ day: event.target.value })} /></label>
      <label>开始<input type="time" value={draft.time} onChange={event => edit({ time: event.target.value })} /></label>
      <label className="is-wide">项目<input required list="fitness-activities" maxLength={40} placeholder="乒乓球" value={draft.activity} onChange={event => edit({ activity: event.target.value })} autoFocus /></label>
      <label>时长 · 分钟<input required inputMode="decimal" type="number" min={1} max={1440} step="any" value={draft.duration_min} onChange={event => edit({ duration_min: event.target.value })} /></label>
      <label>千卡<input inputMode="numeric" type="number" min={0} max={20000} value={draft.kcal} onChange={event => edit({ kcal: event.target.value })} /></label>
      <label>平均心率<input inputMode="numeric" type="number" min={20} max={250} value={draft.avg_hr} onChange={event => edit({ avg_hr: event.target.value })} /></label>
      <label>最高心率<input inputMode="numeric" type="number" min={20} max={250} value={draft.max_hr} onChange={event => edit({ max_hr: event.target.value })} /></label>
      <label>距离 · km<input inputMode="decimal" type="number" min={0} max={1000} step="any" value={draft.distance_km} onChange={event => edit({ distance_km: event.target.value })} /></label>
      <label className="is-wide">备注<input maxLength={500} value={draft.note} onChange={event => edit({ note: event.target.value })} /></label>
      <datalist id="fitness-activities">{activities.map(name => <option key={name} value={name} />)}</datalist>
      <div className="fit-form-actions"><button type="button" className="text-link" onClick={close}>取消</button><button className="solid-button" disabled={busy}>{draft.id ? "保存修改" : "记下"}</button></div>
    </form>}

    {error && <p className="auth-error" role="alert">{error}</p>}

    {loading ? <div className="fit-panel is-loading" role="status" aria-label="正在读取">{Array.from({ length: 6 }, (_, i) => <div key={i} className="fit-tile" />)}</div> : <>
      <div className="fit-panel">
        <div className="fit-tile is-hero"><span className="fit-label">总时长</span><p className="fit-value"><Duration minutes={summary.minutes} /></p><span className="fit-note">{summary.count} 次运动</span></div>
        <Tile label="运动天数" note={`共 ${elapsed} 天`}><b>{summary.days}</b><small>天</small></Tile>
        <Tile label="消耗"><b>{summary.kcal.toLocaleString("zh-CN")}</b><small>千卡</small></Tile>
        <Tile label="平均心率">{summary.avg_hr === null ? <b className="is-empty">—</b> : <><b>{summary.avg_hr}</b><small>次/分</small></>}</Tile>
        <Tile label="体重" note={summary.weight && summary.weight.count > 1 ? `${summary.weight.last.kg - summary.weight.first.kg >= 0 ? "+" : "−"}${Math.abs(summary.weight.last.kg - summary.weight.first.kg).toFixed(1)} kg · 平均 ${summary.weight.avg.toFixed(1)}` : summary.weight ? "这段时间记了 1 天" : undefined}>{summary.weight ? <><b>{summary.weight.last.kg.toFixed(1)}</b><small>kg</small></> : <b className="is-empty">—</b>}</Tile>
      </div>

      <div className="fit-board">
        <div className="fit-main">
        <div className="fit-module">
          <div className="fit-module-head"><span className="fit-label">每天</span><span className="fit-legend" aria-label="颜色越深，运动越久：没有、30 分钟以内、1 小时以内、90 分钟以内、更久">少{[0, 1, 2, 3, 4].map(value => <i key={value} data-level={value} />)}多</span></div>
          {grid()}
        </div>
        {summary.byActivity.length > 0 && <div className="fit-modules">{summary.byActivity.map(row => <article key={row.activity} className="fit-module fit-activity">
          <div className="fit-module-head"><strong>{row.activity}</strong><span className="fit-count">{row.count} 次</span></div>
          <p className="fit-value"><Duration minutes={row.minutes} /></p>
          <div className="fit-share" role="img" aria-label={`占总时长 ${Math.round(row.minutes / summary.minutes * 100)}%`}><i style={{ width: `${row.minutes / summary.minutes * 100}%` }} /></div>
          <dl className="fit-readout">
            <div><dt>千卡</dt><dd>{row.kcal || "—"}</dd></div>
            <div><dt>平均心率</dt><dd>{row.avg_hr ?? "—"}</dd></div>
            <div><dt>最高心率</dt><dd>{row.max_hr ?? "—"}</dd></div>
            {row.km > 0 && <div><dt>距离</dt><dd>{row.km} km</dd></div>}
          </dl>
        </article>)}</div>}
        </div>

        <div className="fit-module fit-detail">
          <div className="fit-module-head"><span className="fit-label">{shortDay(focus)} · 周{WEEK[weekday(focus)]}{focus === now ? " · 今天" : ""}</span></div>
          {focused?.workouts.length ? <ul className="fit-entries">{focused.workouts.map(item => <li key={item.id} aria-current={draft?.id === item.id || undefined} aria-busy={item.id.startsWith("pending-") || undefined}>
            <div className="fit-entry-head"><strong>{item.activity}</strong><time dateTime={item.started_at}>{taipeiTime(item.started_at)}</time></div>
            <dl className="fit-readout">
              <div><dt>时长</dt><dd>{formatMinutes(item.duration_min)}</dd></div>
              <div><dt>千卡</dt><dd>{item.kcal ?? "—"}</dd></div>
              <div><dt>平均心率</dt><dd>{item.avg_hr ?? "—"}</dd></div>
              <div><dt>最高心率</dt><dd>{item.max_hr ?? "—"}</dd></div>
              {item.distance_km !== null && <div><dt>距离</dt><dd>{item.distance_km} km</dd></div>}
            </dl>
            {item.note && <p className="fit-entry-note">{item.note}</p>}
            <div className="fit-entry-actions"><button className="text-link" disabled={busy || item.id.startsWith("pending-")} onClick={() => open(item)}>编辑</button><button className="text-link" disabled={busy || item.id.startsWith("pending-")} onClick={() => remove(item)}>删除</button></div>
          </li>)}</ul> : <p className="fit-quiet">这天没有运动记录。</p>}
          <form className="fit-weight" onSubmit={saveWeight}><label>体重 · kg<input inputMode="decimal" type="number" min={20} max={300} step="any" value={weightValue} onChange={event => setWeightTyped(event.target.value)} /></label><button className="outline-button" disabled={busy || weightTyped === null}>保存</button></form>
        </div>
      </div>

    </>}
  </section>;
}
