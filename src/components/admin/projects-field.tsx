"use client";
import { useRef, useState, type ChangeEvent } from "react";
import { compressPhoto } from "@/lib/client-image";
import { workPhotoTitle } from "@/lib/cms/avatar";
import type { Picture } from "@/lib/cms/types";
import { builtInProjects, projectImage } from "@/lib/career";
import { studioFetch } from "./api";

/**
 * Selected work, edited as cards: a picture, a name, one line about it, a link and a tag.
 * Pictures come straight from the computer: the browser shrinks them, then they are stored in the photo
 * library as published photos titled 精选作品配图, which the public gallery leaves out. The field itself
 * stays the plain text the site reads: "Title | summary | link | tag | picture", one project per line.
 */
type Row = { id: number; title: string; summary: string; href: string; tag: string; image: string };
let nextId = 1;
const clean = (text: string) => text.replace(/[|｜\n]+/g, " ").trim();
function toRows(text: string): Row[] {
  return text.split(/\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const [title = "", summary = "", href = "", tag = "", image = ""] = line.split(/\s*[|｜]\s*/);
    return { id: nextId++, title, summary, href, tag, image: projectImage(image) || builtInProjects.find(item => item.title === title)?.image || "" };
  });
}
const toText = (rows: Row[]) => rows.filter(row => row.title.trim()).map(row => [row.title, row.summary, row.href, row.tag, row.image].map(clean).join(" | ")).join("\n");
const blank = (): Row => ({ id: nextId++, title: "", summary: "", href: "", tag: "", image: "" });

function Picture({ row, onChange }: { row: Row; onChange: (image: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [local, setLocal] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const original = event.target.files?.[0]; event.target.value = ""; if (!original) return;
    setBusy(true); setError("");
    try {
      const file = await compressPhoto(original), form = new FormData(); form.set("file", file);
      const { photo } = await studioFetch<{ photo: Picture }>("/api/admin/photos", { method: "POST", body: form });
      await studioFetch(`/api/admin/photos/${photo.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: workPhotoTitle, english: "", alt: row.title || "作品配图", note: "精选作品的配图，不会出现在影像画廊。", place_label: "", latitude: null, longitude: null, sort_order: 100000, status: "published", updated_at: photo.updated_at }) });
      setLocal(current => { if (current) URL.revokeObjectURL(current); return URL.createObjectURL(file); });
      onChange(`/api/media/${photo.id}`);
    } catch (error) { setError(error instanceof Error ? error.message : "上传失败，请重试。"); }
    finally { setBusy(false); }
  }
  const shown = local || row.image;
  return <div className="project-card-picture">
    <button type="button" className="project-card-art" onClick={() => input.current?.click()} disabled={busy} aria-label="从电脑选择配图">
      {/* eslint-disable-next-line @next/next/no-img-element -- a local preview or an already-sized picture */}
      {shown ? <img src={shown} alt="" /> : <span aria-hidden="true">＋ 配图</span>}
      {busy && <span className="project-card-busy">正在上传…</span>}
    </button>
    <span className="project-card-picture-actions">
      <button type="button" className="text-link" onClick={() => input.current?.click()} disabled={busy}>{shown ? "换一张" : "上传配图"}</button>
      {shown && !busy && <button type="button" className="text-link" onClick={() => { setLocal(""); onChange(""); }}>移除</button>}
    </span>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <input ref={input} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} tabIndex={-1} aria-hidden="true" />
  </div>;
}

export function ProjectsField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [rows, setRows] = useState(() => toRows(value));
  function update(next: Row[]) { setRows(next); onChange(toText(next)); }
  function edit(id: number, key: keyof Omit<Row, "id">, text: string) { update(rows.map(row => row.id === id ? { ...row, [key]: text } : row)); }
  function move(index: number, by: number) { const next = [...rows], [row] = next.splice(index, 1); next.splice(index + by, 0, row); update(next); }
  return <div className="studio-field-group"><span>精选作品 · Selected work（可选）</span>
    {!rows.length && <div className="project-field-empty">
      <p>现在首页显示的是网站内置的 6 个作品。在这里添加后，首页和指南页就改为显示你写的这些。</p>
      <span><button type="button" className="outline-button" onClick={() => update(builtInProjects.map(item => ({ id: nextId++, title: item.title, summary: item.summary, href: item.href, tag: item.tag, image: item.image ?? "" })))}>从现有的 6 个作品开始改</button>
        <button type="button" className="text-link" onClick={() => setRows([blank()])}>从空白开始</button></span>
    </div>}
    <ol className="project-cards">{rows.map((row, index) => <li key={row.id} className="project-card">
      <Picture row={row} onChange={image => edit(row.id, "image", image)} />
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
    {rows.length > 0 && <button type="button" className="outline-button contact-add" onClick={() => setRows([...rows, blank()])}>＋ 添加一个作品</button>}
    <small>第一个作品在首页显示为大卡片。配图建议横向 16:10，JPEG、PNG 或 WebP，会自动压缩。链接可以是站内地址（如 /french）、resource:资料标题，或 https 网址。全部删除后，首页恢复显示内置作品。保存或发布资料后生效。</small>
  </div>;
}
