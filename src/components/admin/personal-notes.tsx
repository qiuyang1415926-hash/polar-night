"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { studioFetch } from "./api";
import { MOODS, type PersonalNote } from "@/lib/personal-notes";

/** The author's private notebook inside the studio: quick to write, never published. */
const dayKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function dayLabel(key: string) {
  const today = dayKey(new Date().toISOString()), yesterday = dayKey(new Date(Date.now() - 864e5).toISOString());
  if (key === today) return "今天";
  if (key === yesterday) return "昨天";
  const [y, m, d] = key.split("-").map(Number), week = "日一二三四五六"[new Date(y, m - 1, d).getDay()];
  return `${y === new Date().getFullYear() ? "" : `${y} 年 `}${m} 月 ${d} 日 · 周${week}`;
}
const clock = (iso: string) => new Date(iso).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
const MOOD_NAMES: Record<string, string> = { "☀️": "晴朗", "🌙": "安静", "🌧️": "低落", "🌈": "开心", "🔥": "有干劲", "🍃": "放松", "☕": "专注", "💭": "在想事情" };

export function PersonalNotes({ onDirty }: { onDirty?: (dirty: boolean) => void }) {
  const [notes, setNotes] = useState<PersonalNote[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [text, setText] = useState(""), [mood, setMood] = useState(""), [busy, setBusy] = useState(false), [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ id: string; text: string; mood: string } | null>(null);
  const composer = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { let active = true; studioFetch<{ notes: PersonalNote[] }>("/api/admin/personal").then(data => { if (active) setNotes(data.notes); }).catch(error => { if (active) setError(error.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  useEffect(() => { onDirty?.(Boolean(text.trim()) || editing !== null); }, [text, editing, onDirty]);

  async function add() {
    if (busy || !text.trim()) return; setBusy(true); setError("");
    try { const data = await studioFetch<{ note: PersonalNote }>("/api/admin/personal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, mood }) }); setNotes(current => [data.note, ...current]); setText(""); setMood(""); composer.current?.focus(); }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  async function saveEdit() {
    if (!editing || busy || !editing.text.trim()) return; setBusy(true); setError("");
    try { const data = await studioFetch<{ note: PersonalNote }>(`/api/admin/personal/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: editing.text, mood: editing.mood }) }); setNotes(current => current.map(note => note.id === data.note.id ? data.note : note)); setEditing(null); }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  async function remove(note: PersonalNote) {
    if (busy || !window.confirm("删除这条随记？删除后无法恢复。")) return; setBusy(true); setError("");
    try { await studioFetch(`/api/admin/personal/${note.id}`, { method: "DELETE" }); setNotes(current => current.filter(item => item.id !== note.id)); if (editing?.id === note.id) setEditing(null); }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  const submitOnShortcut = (event: KeyboardEvent, run: () => void) => { if ((event.metaKey || event.ctrlKey) && event.key === "Enter") { event.preventDefault(); run(); } };

  const days = useMemo(() => {
    const needle = query.trim().toLowerCase(), groups = new Map<string, PersonalNote[]>();
    for (const note of notes) { if (needle && !note.text.toLowerCase().includes(needle) && !(MOOD_NAMES[note.mood] ?? "").includes(needle)) continue; const key = dayKey(note.created_at); groups.set(key, [...(groups.get(key) ?? []), note]); }
    return [...groups];
  }, [notes, query]);
  const streak = useMemo(() => { const set = new Set(notes.map(note => dayKey(note.created_at))); let count = 0; for (let d = new Date(); set.has(dayKey(d.toISOString())); d = new Date(d.getTime() - 864e5)) count++; return count; }, [notes]);

  return <section className="personal-notes">
    <header className="personal-head">
      <div><p className="eyebrow">🔒 Personal · 只有你能看到</p><h2>写给自己的随记</h2><p>不发布、不公开，也不会出现在网站任何地方。想到什么就记下什么。</p></div>
      <dl className="personal-stats"><div><dt>条随记</dt><dd>{notes.length}</dd></div><div><dt>天连续</dt><dd>{streak}</dd></div></dl>
    </header>

    <div className="personal-composer">
      <label className="sr-only" htmlFor="personal-text">新的随记</label>
      <textarea id="personal-text" ref={composer} rows={4} maxLength={20000} placeholder="此刻在想什么…" value={text} onChange={event => setText(event.target.value)} onKeyDown={event => submitOnShortcut(event, add)} disabled={busy} />
      <div className="personal-composer-bar">
        <div className="personal-moods" role="group" aria-label="此刻的心情">{MOODS.map(item => <button type="button" key={item} aria-pressed={mood === item} title={MOOD_NAMES[item]} aria-label={MOOD_NAMES[item]} onClick={() => setMood(current => current === item ? "" : item)}>{item}</button>)}</div>
        <span className="personal-hint">⌘ / Ctrl + Enter 记下</span>
        <button className="solid-button" disabled={busy || !text.trim()} onClick={add}>{busy && !editing ? "正在记下…" : "记下"}</button>
      </div>
    </div>

    {error && <p className="auth-error" role="alert">{error}</p>}

    {notes.length > 3 && <input className="personal-search" type="search" placeholder="在随记里找一找…" aria-label="搜索随记" value={query} onChange={event => setQuery(event.target.value)} />}

    {loading ? <p className="studio-empty" role="status">正在翻开笔记本…</p> : !notes.length && !error ? <div className="studio-empty personal-empty"><span aria-hidden="true">📓</span><p>笔记本还是空的。第一条随记，写点今天的小事吧。</p></div> : !days.length ? <p className="studio-empty">没有找到相关的随记。</p> :
      <ol className="personal-days">{days.map(([key, items]) => <li key={key}>
        <h3>{dayLabel(key)}<small>{items.length} 条</small></h3>
        <ul>{items.map(note => <li key={note.id} className="personal-note">
          {editing?.id === note.id ? <div className="personal-edit">
            <textarea rows={Math.min(14, Math.max(3, editing.text.split("\n").length + 1))} maxLength={20000} value={editing.text} onChange={event => setEditing({ ...editing, text: event.target.value })} onKeyDown={event => { submitOnShortcut(event, saveEdit); if (event.key === "Escape") setEditing(null); }} autoFocus aria-label="编辑随记" />
            <div className="personal-composer-bar"><div className="personal-moods" role="group" aria-label="心情">{MOODS.map(item => <button type="button" key={item} aria-pressed={editing.mood === item} aria-label={MOOD_NAMES[item]} onClick={() => setEditing({ ...editing, mood: editing.mood === item ? "" : item })}>{item}</button>)}</div><button className="text-link" onClick={() => setEditing(null)}>取消</button><button className="solid-button" disabled={busy || !editing.text.trim()} onClick={saveEdit}>保存</button></div>
          </div> : <>
            <div className="personal-note-meta"><time dateTime={note.created_at}>{clock(note.created_at)}</time>{note.mood && <span title={MOOD_NAMES[note.mood]}>{note.mood}</span>}{note.updated_at && new Date(note.updated_at).getTime() - new Date(note.created_at).getTime() > 60000 && <small>已编辑</small>}</div>
            <p>{note.text}</p>
            <div className="personal-note-actions"><button className="text-link" disabled={busy} onClick={() => setEditing({ id: note.id, text: note.text, mood: note.mood })}>编辑</button><button className="text-link" disabled={busy} onClick={() => remove(note)}>删除</button></div>
          </>}
        </li>)}</ul>
      </li>)}</ol>}
  </section>;
}
