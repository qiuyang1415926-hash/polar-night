"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { studioFetch } from "./api";
import { ACTIVITIES, taipeiDate, taipeiTime, formatMinutes, periodOf, shiftPeriod, summarize, type PeriodKind, type Weight, type Workout } from "@/lib/fitness";

/** The author's private fitness log: type in the day's workouts and weight, read the week, month or year at a glance. */
type Draft = { id: string | null; day: string; time: string; activity: string; duration_min: string; kcal: string; avg_hr: string; max_hr: string; distance_km: string; note: string };
const today = () => taipeiDate(Date.now());
const blank = (day = today()): Draft => ({ id: null, day, time: "", activity: "", duration_min: "", kcal: "", avg_hr: "", max_hr: "", distance_km: "", note: "" });
const text = (value: number | null) => value === null ? "" : String(value);
const json = (body: unknown) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const kinds: { id: PeriodKind; name: string }[] = [{ id: "week", name: "周" }, { id: "month", name: "月" }, { id: "year", name: "年" }];
function dayLabel(day: string) {
  const [y, m, d] = day.split("-").map(Number), week = "日一二三四五六"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${day === today() ? "今天 · " : ""}${m} 月 ${d} 日 · 周${week}`;
}
const kg = (value: number) => `${value.toFixed(1)} kg`;

export function FitnessLog({ onDirty }: { onDirty?: (dirty: boolean) => void }) {
  const [workouts, setWorkouts] = useState<Workout[]>([]), [weights, setWeights] = useState<Weight[]>([]);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft>(blank), [touched, setTouched] = useState(false);
  const [weightDay, setWeightDay] = useState(today), [weightTyped, setWeightTyped] = useState<string | null>(null);
  const [kind, setKind] = useState<PeriodKind>("week"), [anchor, setAnchor] = useState(today);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => { let active = true; studioFetch<{ workouts: Workout[]; weights: Weight[] }>("/api/admin/fitness").then(data => { if (active) { setWorkouts(data.workouts); setWeights(data.weights); } }).catch(error => { if (active) setError(error.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  useEffect(() => { onDirty?.(touched || weightTyped !== null); }, [touched, weightTyped, onDirty]);
  // Until something is typed, the weight box shows what is saved for the chosen day, so saving again simply corrects it.
  const savedWeight = weights.find(item => item.day === weightDay), weightValue = weightTyped ?? (savedWeight ? String(savedWeight.kg) : "");

  const edit = (patch: Partial<Draft>) => { setDraft(current => ({ ...current, ...patch })); setTouched(true); };
  const activities = useMemo(() => [...new Set([...workouts.map(item => item.activity), ...ACTIVITIES])], [workouts]);
  const period = periodOf(kind, anchor);
  const summary = useMemo(() => summarize(workouts, weights, period.start, period.end), [workouts, weights, period.start, period.end]);
  const days = useMemo(() => {
    const map = new Map<string, { workouts: Workout[]; weight?: number }>();
    const slot = (day: string) => { if (!map.has(day)) map.set(day, { workouts: [] }); return map.get(day)!; };
    for (const item of workouts) { const day = taipeiDate(item.started_at); if (day >= period.start && day <= period.end) slot(day).workouts.push(item); }
    for (const item of weights) if (item.day >= period.start && item.day <= period.end) slot(item.day).weight = item.kg;
    for (const value of map.values()) value.workouts.sort((a, b) => a.started_at.localeCompare(b.started_at));
    return [...map].sort((a, b) => b[0].localeCompare(a[0]));
  }, [workouts, weights, period.start, period.end]);

  async function save(event: FormEvent) {
    event.preventDefault(); if (busy) return; setBusy(true); setError("");
    const { id, ...body } = draft;
    try {
      if (id) { const data = await studioFetch<{ workout: Workout }>(`/api/admin/fitness/workouts/${id}`, { method: "PATCH", ...json(body) }); setWorkouts(current => current.map(item => item.id === id ? data.workout : item)); }
      else { const data = await studioFetch<{ workout: Workout }>("/api/admin/fitness/workouts", { method: "POST", ...json(body) }); setWorkouts(current => [data.workout, ...current]); }
      setDraft(blank(draft.day)); setTouched(false); setAnchor(draft.day);
    } catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  async function remove(item: Workout) {
    if (busy || !window.confirm(`删除这条「${item.activity}」？`)) return; setBusy(true); setError("");
    try { await studioFetch(`/api/admin/fitness/workouts/${item.id}`, { method: "DELETE" }); setWorkouts(current => current.filter(entry => entry.id !== item.id)); if (draft.id === item.id) { setDraft(blank()); setTouched(false); } }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  async function saveWeight(event: FormEvent) {
    event.preventDefault(); if (busy) return; setBusy(true); setError("");
    try {
      const data = await studioFetch<{ weight: Weight | null; day: string }>("/api/admin/fitness/weights", { method: "PUT", ...json({ day: weightDay, kg: weightValue }) });
      setWeights(current => [...current.filter(item => item.day !== data.day), ...(data.weight ? [data.weight] : [])]); setWeightTyped(null);
    } catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  function open(item: Workout) {
    setDraft({ id: item.id, day: taipeiDate(item.started_at), time: taipeiTime(item.started_at), activity: item.activity, duration_min: text(item.duration_min), kcal: text(item.kcal), avg_hr: text(item.avg_hr), max_hr: text(item.max_hr), distance_km: text(item.distance_km), note: item.note });
    setTouched(false); form.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return <section className="fitness">
    <header className="personal-head"><div><p className="eyebrow">🔒 只有你能看到</p><h2>运动</h2></div></header>

    <div className="fitness-entry">
      <form ref={form} className="fitness-form" onSubmit={save} aria-label={draft.id ? "修改运动记录" : "记一次运动"}>
        <h3>{draft.id ? "修改这次运动" : "记一次运动"}</h3>
        <div className="fitness-fields">
          <label>日期<input type="date" required value={draft.day} max={today()} onChange={event => edit({ day: event.target.value })} /></label>
          <label>开始时间<input type="time" value={draft.time} onChange={event => edit({ time: event.target.value })} /></label>
          <label className="is-wide">运动项目<input required list="fitness-activities" maxLength={40} placeholder="乒乓球" value={draft.activity} onChange={event => edit({ activity: event.target.value })} /></label>
          <label>时长（分钟）<input required inputMode="decimal" type="number" min={1} max={1440} step="any" value={draft.duration_min} onChange={event => edit({ duration_min: event.target.value })} /></label>
          <label>卡路里（千卡）<input inputMode="numeric" type="number" min={0} max={20000} value={draft.kcal} onChange={event => edit({ kcal: event.target.value })} /></label>
          <label>平均心率<input inputMode="numeric" type="number" min={20} max={250} value={draft.avg_hr} onChange={event => edit({ avg_hr: event.target.value })} /></label>
          <label>最高心率<input inputMode="numeric" type="number" min={20} max={250} value={draft.max_hr} onChange={event => edit({ max_hr: event.target.value })} /></label>
          <label>距离（公里）<input inputMode="decimal" type="number" min={0} max={1000} step="any" value={draft.distance_km} onChange={event => edit({ distance_km: event.target.value })} /></label>
          <label className="is-wide">备注<input maxLength={500} value={draft.note} onChange={event => edit({ note: event.target.value })} /></label>
        </div>
        <datalist id="fitness-activities">{activities.map(name => <option key={name} value={name} />)}</datalist>
        <div className="personal-composer-bar">{draft.id && <button type="button" className="text-link" onClick={() => { setDraft(blank()); setTouched(false); }}>取消</button>}<button className="solid-button" disabled={busy}>{draft.id ? "保存修改" : "记下"}</button></div>
      </form>

      <form className="fitness-form fitness-weight" onSubmit={saveWeight} aria-label="记体重">
        <h3>体重</h3>
        <div className="fitness-fields">
          <label>日期<input type="date" required value={weightDay} max={today()} onChange={event => { setWeightDay(event.target.value); setWeightTyped(null); }} /></label>
          <label>体重（kg）<input inputMode="decimal" type="number" min={20} max={300} step="any" value={weightValue} onChange={event => setWeightTyped(event.target.value)} /></label>
        </div>
        <div className="personal-composer-bar"><button className="solid-button" disabled={busy}>保存</button></div>
      </form>
    </div>

    {error && <p className="auth-error" role="alert">{error}</p>}

    <div className="fitness-period">
      <div className="filter-tabs" role="group" aria-label="汇总范围">{kinds.map(item => <button key={item.id} aria-pressed={kind === item.id} onClick={() => setKind(item.id)}>{item.name}</button>)}</div>
      <div className="fitness-period-nav"><button onClick={() => setAnchor(shiftPeriod(kind, anchor, -1))} aria-label="上一段">←</button><h3>{period.label}</h3><button onClick={() => setAnchor(shiftPeriod(kind, anchor, 1))} disabled={period.end >= today()} aria-label="下一段">→</button>{(today() < period.start || today() > period.end) && <button className="text-link" onClick={() => setAnchor(today())}>回到现在</button>}</div>
    </div>

    {loading ? <p className="studio-empty" role="status">正在读取…</p> : <>
      <dl className="personal-stats fitness-totals">
        <div><dt>运动天数</dt><dd>{summary.days}</dd></div>
        <div><dt>次数</dt><dd>{summary.count}</dd></div>
        <div><dt>总时长</dt><dd>{formatMinutes(summary.minutes)}</dd></div>
        <div><dt>千卡</dt><dd>{summary.kcal.toLocaleString("zh-CN")}</dd></div>
        <div><dt>平均心率</dt><dd>{summary.avg_hr ?? "—"}</dd></div>
      </dl>

      {summary.byActivity.length > 0 && <div className="fitness-table-wrap"><table className="fitness-table">
        <thead><tr><th>项目</th><th>次数</th><th>时长</th><th>千卡</th><th>平均心率</th><th>最高心率</th><th>距离</th></tr></thead>
        <tbody>{summary.byActivity.map(row => <tr key={row.activity}><th>{row.activity}</th><td>{row.count}</td><td>{formatMinutes(row.minutes)}</td><td>{row.kcal || "—"}</td><td>{row.avg_hr ?? "—"}</td><td>{row.max_hr ?? "—"}</td><td>{row.km ? `${row.km} km` : "—"}</td></tr>)}</tbody>
      </table></div>}

      {summary.weight && <p className="fitness-weight-line">体重 {kg(summary.weight.first.kg)} → {kg(summary.weight.last.kg)}<span>（{summary.weight.last.kg - summary.weight.first.kg >= 0 ? "+" : ""}{(summary.weight.last.kg - summary.weight.first.kg).toFixed(1)}）</span> · 平均 {kg(summary.weight.avg)} · 最低 {kg(summary.weight.min)} · 最高 {kg(summary.weight.max)} · 记了 {summary.weight.count} 天</p>}

      {!days.length ? <p className="studio-empty">这段时间还没有记录。</p> : <ol className="personal-days fitness-days">{days.map(([day, entry]) => <li key={day}>
        <h3>{dayLabel(day)}{entry.weight !== undefined && <small>{kg(entry.weight)}</small>}</h3>
        {entry.workouts.length > 0 && <ul>{entry.workouts.map(item => <li key={item.id} className="personal-note fitness-workout">
          <div className="fitness-workout-line"><strong>{item.activity}</strong><span>{formatMinutes(item.duration_min)}</span>{item.kcal !== null && <span>{item.kcal} 千卡</span>}{item.avg_hr !== null && <span>平均 {item.avg_hr}</span>}{item.max_hr !== null && <span>最高 {item.max_hr}</span>}{item.distance_km !== null && <span>{item.distance_km} km</span>}<time dateTime={item.started_at}>{taipeiTime(item.started_at)}</time></div>
          {item.note && <p>{item.note}</p>}
          <div className="personal-note-actions"><button className="text-link" disabled={busy} onClick={() => open(item)}>编辑</button><button className="text-link" disabled={busy} onClick={() => remove(item)}>删除</button></div>
        </li>)}</ul>}
      </li>)}</ol>}
    </>}
  </section>;
}
