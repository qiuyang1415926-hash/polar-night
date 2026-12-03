"use client";
import { useState } from "react";
import { builtInProjects, projectSymbol, projectTones } from "@/lib/career";
import { WorkCover } from "@/components/work/work-cover";

/**
 * Selected work, edited as cards: a cover (a symbol and one of six colours, drawn by the site, so nothing
 * needs to be prepared), a name, one line about it, a link and a tag. Every card shows on the home page.
 * The field itself stays the plain text the site reads: "Title | summary | link | tag | symbol | colour", one per line.
 */
type Row = { id: number; title: string; summary: string; href: string; tag: string; symbol: string; tone: number };
let nextId = 1;
const clean = (text: string) => text.replace(/[|｜\n]+/g, " ").trim();
const suggestions = ["✦", "🌌", "🪐", "🌙", "✒️", "📷", "🎧", "🧪", "💻", "📚", "🌱", "🗺️", "诗", "Fr", "01", "∞"];
const toneNames = ["蓝", "紫", "玫瑰", "暖橙", "青绿", "天青"];
function toRows(text: string): Row[] {
  return text.split(/\n/).map(line => line.trim()).filter(Boolean).map((line, index) => {
    const [title = "", summary = "", href = "", tag = "", symbol = "", tone = ""] = line.split(/\s*[|｜]\s*/);
    const colour = Number(tone);
    return { id: nextId++, title, summary, href, tag, symbol: projectSymbol(symbol) || builtInProjects.find(item => item.title === title)?.symbol || "", tone: colour >= 1 && colour <= projectTones ? colour - 1 : index % projectTones };
  });
}
const toText = (rows: Row[]) => rows.filter(row => row.title.trim()).map(row => [row.title, row.summary, row.href, row.tag, row.symbol, String(row.tone + 1)].map(clean).join(" | ")).join("\n");
const blank = (count: number): Row => ({ id: nextId++, title: "", summary: "", href: "", tag: "", symbol: "", tone: count % projectTones });

function Cover({ row, onSymbol, onTone }: { row: Row; onSymbol: (symbol: string) => void; onTone: (tone: number) => void }) {
  return <div className="project-card-picture">
    <span className="project-card-art"><WorkCover project={row} /></span>
    <label className="project-card-symbol">封面符号<input maxLength={12} placeholder="留空用名称首字" value={row.symbol} onChange={event => onSymbol(projectSymbol(event.target.value))} /></label>
    <span className="project-card-suggest" role="group" aria-label="常用符号">{suggestions.map(symbol => <button type="button" key={symbol} aria-pressed={row.symbol === symbol} onClick={() => onSymbol(row.symbol === symbol ? "" : symbol)}>{symbol}</button>)}</span>
    <span className="project-card-tones" role="radiogroup" aria-label="颜色">{toneNames.map((name, tone) => <button type="button" key={name} role="radio" aria-checked={row.tone === tone} aria-label={name} title={name} style={{ "--tone": tone } as React.CSSProperties} onClick={() => onTone(tone)} />)}</span>
  </div>;
}

export function ProjectsField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [rows, setRows] = useState(() => toRows(value));
  function update(next: Row[]) { setRows(next); onChange(toText(next)); }
  function edit<K extends keyof Omit<Row, "id">>(id: number, key: K, text: Row[K]) { update(rows.map(row => row.id === id ? { ...row, [key]: text } : row)); }
  function move(index: number, by: number) { const next = [...rows], [row] = next.splice(index, 1); next.splice(index + by, 0, row); update(next); }
  return <div className="studio-field-group"><span>精选作品 · Selected work（可选）</span>
    {!rows.length && <div className="project-field-empty">
      <p>现在首页显示的是网站内置的 6 个作品。在这里添加后，首页和指南页就改为显示你写的这些。</p>
      <span><button type="button" className="outline-button" onClick={() => update(builtInProjects.map((item, index) => ({ id: nextId++, title: item.title, summary: item.summary, href: item.href, tag: item.tag, symbol: item.symbol, tone: index % projectTones })))}>从现有的 6 个作品开始改</button>
        <button type="button" className="text-link" onClick={() => setRows([blank(0)])}>从空白开始</button></span>
    </div>}
    <ol className="project-cards">{rows.map((row, index) => <li key={row.id} className="project-card">
      <Cover row={row} onSymbol={symbol => edit(row.id, "symbol", symbol)} onTone={tone => edit(row.id, "tone", tone)} />
      <div className="project-card-fields">
        <label>名称<input maxLength={80} placeholder="如：Polar Night" value={row.title} onChange={event => edit(row.id, "title", event.target.value)} /></label>
        <label>一句话介绍<textarea rows={2} maxLength={300} placeholder="做了什么、用了什么" value={row.summary} onChange={event => edit(row.id, "summary", event.target.value)} /></label>
        <div className="project-card-pair">
          <label>链接<input maxLength={500} placeholder="/research#poetry 或 https://…" value={row.href} onChange={event => edit(row.id, "href", event.target.value)} /></label>
          <label>标签<input maxLength={40} placeholder="如：Full-stack" value={row.tag} onChange={event => edit(row.id, "tag", event.target.value)} /></label>
        </div>
      </div>
      <span className="contact-row-tools project-card-tools">
        <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label="上移">↑</button>
        <button type="button" disabled={index === rows.length - 1} onClick={() => move(index, 1)} aria-label="下移">↓</button>
        <button type="button" onClick={() => { if (!row.title || window.confirm(`删除「${row.title}」？`)) update(rows.filter(item => item.id !== row.id)); }} aria-label="删除这个作品">×</button>
      </span>
    </li>)}</ol>
    {rows.length > 0 && <button type="button" className="outline-button contact-add" onClick={() => setRows([...rows, blank(rows.length)])}>＋ 添加一个作品</button>}
    <small>封面由网站自动画出：选一个符号（emoji 或一到三个字）和一种颜色即可，不用准备图片。这里的每个作品都会显示在首页，第一个是大卡片。链接可以是站内地址（如 /french）、resource:资料标题，或 https 网址。全部删除后，首页恢复显示内置作品。保存或发布资料后生效。</small>
  </div>;
}
