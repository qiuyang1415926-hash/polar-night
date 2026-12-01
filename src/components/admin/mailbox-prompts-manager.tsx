"use client";
import { useEffect, useState, type FormEvent } from "react";
import { studioFetch } from "./api";
import { BANK_THEMES, PROMPT_BANK, PROMPT_THEMES, buildBank, isBuiltIn, type BankTheme, type CustomPrompt } from "@/lib/mailbox-prompts";

/** The little questions in the mailbox composer: add your own (one per line, several at once), and hide
 *  any built-in one you don't like. Built-in questions live in the code; only changes are stored. */
const themeName = (id: BankTheme) => PROMPT_THEMES.find(item => item.id === id)?.zh ?? id;
const json = (body: unknown) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
/** "中文问题 | English question" → both; a line without "|" is Chinese only. */
export function parseLines(text: string) {
  return text.split("\n").map(line => line.trim()).filter(Boolean).map(line => { const at = line.indexOf("|"); return at < 0 ? { zh: line, en: "" } : { zh: line.slice(0, at).trim(), en: line.slice(at + 1).trim() }; }).filter(item => item.zh);
}

export function MailboxPromptsManager() {
  const [items, setItems] = useState<CustomPrompt[]>([]), [loaded, setLoaded] = useState(false), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [theme, setTheme] = useState<BankTheme>("school"), [lines, setLines] = useState(""), [busy, setBusy] = useState(false), [query, setQuery] = useState("");
  useEffect(() => { let active = true; studioFetch<{ prompts: CustomPrompt[] }>("/api/admin/mailbox/prompts").then(data => { if (active) { setItems(data.prompts); setLoaded(true); } }).catch(error => { if (active) setError(error.message); }); return () => { active = false; }; }, []);
  const store = (prompt: CustomPrompt) => setItems(current => [...current.filter(item => item.id !== prompt.id && item.zh !== prompt.zh), prompt]);

  async function add(event: FormEvent) {
    event.preventDefault(); const entries = parseLines(lines); if (!entries.length || busy) return;
    setBusy(true); setError(""); setNotice(""); let added = 0; const left: string[] = [];
    for (const entry of entries) {
      if (isBuiltIn(entry.zh) || items.some(item => item.zh === entry.zh && item.status === "visible")) continue;
      try { const data = await studioFetch<{ prompt: CustomPrompt }>("/api/admin/mailbox/prompts", { method: "POST", ...json({ theme, ...entry, status: "visible" }) }); store(data.prompt); added++; }
      catch (error) { setError((error as Error).message); left.push(entry.en ? `${entry.zh} | ${entry.en}` : entry.zh); }
    }
    setLines(left.join("\n")); setBusy(false);
    setNotice(added ? `已加入 ${added} 个问题到「${themeName(theme)}」。` : left.length ? "" : "这些问题都已经在题库里了。");
  }
  async function hideBuiltIn(zh: string, en: string, id: BankTheme) {
    setBusy(true); setError(""); setNotice("");
    try { const data = await studioFetch<{ prompt: CustomPrompt }>("/api/admin/mailbox/prompts", { method: "POST", ...json({ theme: id, zh, en, status: "hidden" }) }); store(data.prompt); }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  async function toggle(prompt: CustomPrompt) {
    setBusy(true); setError(""); setNotice("");
    try { const data = await studioFetch<{ prompt: CustomPrompt }>(`/api/admin/mailbox/prompts/${prompt.id}`, { method: "PATCH", ...json({ ...prompt, status: prompt.status === "visible" ? "hidden" : "visible" }) }); store(data.prompt); }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  /** Deletes an added question, or brings a hidden built-in one back. */
  async function remove(prompt: CustomPrompt) {
    if (!isBuiltIn(prompt.zh) && !window.confirm(`删除「${prompt.zh}」？`)) return;
    setBusy(true); setError(""); setNotice("");
    try { await studioFetch(`/api/admin/mailbox/prompts/${prompt.id}`, { method: "DELETE" }); setItems(current => current.filter(item => item.id !== prompt.id)); }
    catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }

  const bank = buildBank(items), needle = query.trim().toLowerCase();
  const matches = (zh: string, en: string) => !needle || `${zh} ${en}`.toLowerCase().includes(needle);
  const total = BANK_THEMES.reduce((sum, id) => sum + bank[id].length, 0);
  return <section className="admin-prompts">
    <div className="section-heading"><h2>小问题 · {total}</h2></div>
    <form className="admin-prompts-add" onSubmit={add}>
      <label><span>类别</span><select value={theme} onChange={event => setTheme(event.target.value as BankTheme)} disabled={busy}>{BANK_THEMES.map(id => <option key={id} value={id}>{themeName(id)}</option>)}</select></label>
      <label className="admin-prompts-lines"><span>一行一个问题；需要英文时写成「中文 | English」</span><textarea rows={4} value={lines} onChange={event => setLines(event.target.value)} placeholder={"高中时你最常坐在教室的哪个位置\n第一次离家住校的那个晚上 | Your first night away from home at school"} disabled={busy || !loaded} /></label>
      <button className="solid-button" disabled={busy || !loaded || !parseLines(lines).length}>{busy ? "正在加入…" : `加入 ${parseLines(lines).length || ""} 个问题`}</button>
    </form>
    {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="journey-notice" role="status">{notice}</p>}
    <label className="search-field admin-prompts-search"><span className="sr-only">搜索问题</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索问题…" /></label>
    <div className="admin-prompts-themes">{BANK_THEMES.map(id => {
      const added = items.filter(item => item.theme === id && !isBuiltIn(item.zh) && matches(item.zh, item.en));
      const builtIn = PROMPT_BANK[id].filter(([zh, en]) => matches(zh, en));
      return <details key={id} open={Boolean(needle) || undefined}>
        <summary><strong>{themeName(id)}</strong><span>{bank[id].length} 个在用{added.length ? ` · 我加的 ${added.length}` : ""}</span></summary>
        <ul>
          {added.map(item => <li key={item.id} className={item.status === "hidden" ? "is-hidden" : "is-mine"}><span>{item.zh}{item.en && <small>{item.en}</small>}</span><button type="button" className="text-link" disabled={busy} onClick={() => toggle(item)}>{item.status === "visible" ? "停用" : "启用"}</button><button type="button" className="text-link" disabled={busy} onClick={() => remove(item)}>删除</button></li>)}
          {builtIn.map(([zh, en]) => { const hidden = items.find(item => item.zh === zh && item.status === "hidden"); return <li key={zh} className={hidden ? "is-hidden" : undefined}><span>{zh}<small>{en}</small></span>{hidden ? <button type="button" className="text-link" disabled={busy} onClick={() => remove(hidden)}>恢复</button> : <button type="button" className="text-link" disabled={busy || !loaded} onClick={() => hideBuiltIn(zh, en, id)}>停用</button>}</li>; })}
          {!added.length && !builtIn.length && <li className="is-hidden"><span>没有符合的问题</span></li>}
        </ul>
      </details>;
    })}</div>
  </section>;
}
