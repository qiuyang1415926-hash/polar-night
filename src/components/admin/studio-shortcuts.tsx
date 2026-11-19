"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

export type StudioCommand = { id: string; label: string; hint?: string; run: () => void };

const modKey = () => /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
const noSubscription = () => () => {};
const visible = (selector: string) => [...document.querySelectorAll<HTMLButtonElement>(selector)].filter(button => button.offsetParent !== null && !button.disabled).at(-1);

/**
 * Studio-wide keys. Editors only mark their buttons (data-shortcut="save" / "publish"), so every
 * editor gets the same behaviour:
 *   ⌘/Ctrl+S      save, keeping the current state (a published item is updated, never withdrawn)
 *   ⌘/Ctrl+Enter  publish
 *   ⌘/Ctrl+K      command palette: jump to a section, start something new, open a post
 */
export function StudioShortcuts({ commands }: { commands: StudioCommand[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "k") { event.preventDefault(); setOpen(value => !value); return; }
      if (key === "s") {
        event.preventDefault();
        const publish = visible('[data-shortcut="publish"]');
        (publish?.dataset.published === "true" ? publish : visible('[data-shortcut="save"]'))?.click();
        return;
      }
      if (key === "enter") { const publish = visible('[data-shortcut="publish"]'); if (publish) { event.preventDefault(); publish.click(); } }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  return open ? <CommandPalette commands={commands} onClose={() => setOpen(false)} /> : null;
}

export function ShortcutHint() {
  const mod = useSyncExternalStore(noSubscription, modKey, () => "Ctrl");
  return <p className="studio-shortcut-hint" aria-label="快捷键"><kbd>{mod} S</kbd> 保存<kbd>{mod} ↵</kbd> 发布<kbd>{mod} K</kbd> 快速跳转</p>;
}

function CommandPalette({ commands, onClose }: { commands: StudioCommand[]; onClose: () => void }) {
  const [query, setQuery] = useState(""), [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null), list = useRef<HTMLUListElement>(null);
  const matches = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter(command => words.every(word => `${command.label} ${command.hint ?? ""}`.toLowerCase().includes(word))).slice(0, 40);
  }, [commands, query]);
  const current = Math.min(active, Math.max(0, matches.length - 1));
  useEffect(() => { const node = dialog.current; node?.showModal(); return () => node?.close(); }, []);
  useEffect(() => { list.current?.children[current]?.scrollIntoView({ block: "nearest" }); }, [current]);
  function run(command?: StudioCommand) { if (!command) return; onClose(); command.run(); }
  return <dialog ref={dialog} className="command-palette" aria-label="快速跳转" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <input autoFocus value={query} placeholder="跳转栏目、新建内容，或输入文章标题…" aria-label="搜索命令"
      onChange={event => { setQuery(event.target.value); setActive(0); }}
      onKeyDown={event => {
        if (event.key === "ArrowDown") { event.preventDefault(); setActive(Math.min(current + 1, matches.length - 1)); }
        if (event.key === "ArrowUp") { event.preventDefault(); setActive(Math.max(current - 1, 0)); }
        if (event.key === "Enter") { event.preventDefault(); run(matches[current]); }
      }} />
    <ul ref={list} role="listbox" aria-label="命令">
      {matches.map((command, index) => <li key={command.id} role="option" aria-selected={index === current}>
        <button type="button" onMouseMove={() => setActive(index)} onClick={() => run(command)}><span>{command.label}</span>{command.hint && <small>{command.hint}</small>}</button>
      </li>)}
      {!matches.length && <li className="command-empty">没有找到，换个词试试。</li>}
    </ul>
    <p className="command-footer"><kbd>↑</kbd><kbd>↓</kbd> 选择 · <kbd>↵</kbd> 打开 · <kbd>Esc</kbd> 关闭</p>
  </dialog>;
}
