"use client";
import { useRef, useState, type ChangeEvent } from "react";
import { compressPhoto } from "@/lib/client-image";
import { avatarPhotoTitle } from "@/lib/cms/avatar";
import type { Picture } from "@/lib/cms/types";
import { studioFetch } from "./api";

/**
 * The About page's portrait, uploaded straight from the computer: the browser shrinks it (whole, never
 * cropped), then it is stored in the photo library as a published photo titled 关于页头像, which the
 * public gallery leaves out. The field keeps only its /api/media/… address.
 */
export function AvatarField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [local, setLocal] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const original = event.target.files?.[0]; event.target.value = ""; if (!original) return;
    setBusy(true); setError("");
    try {
      const file = await compressPhoto(original), form = new FormData(); form.set("file", file);
      const { photo } = await studioFetch<{ photo: Picture }>("/api/admin/photos", { method: "POST", body: form });
      await studioFetch(`/api/admin/photos/${photo.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: avatarPhotoTitle, english: "", alt: "头像", note: "了解页面的头像，不会出现在影像画廊。", place_label: "", latitude: null, longitude: null, sort_order: 100000, status: "published", updated_at: photo.updated_at }) });
      setLocal(current => { if (current) URL.revokeObjectURL(current); return URL.createObjectURL(file); });
      onChange(`/api/media/${photo.id}`);
    } catch (error) { setError(error instanceof Error ? error.message : "头像上传失败，请重试。"); }
    finally { setBusy(false); }
  }
  const shown = local || value;
  return <div className="studio-field-group"><span>头像（可选）</span>
    <div className="avatar-field">
      <button type="button" className="avatar-field-preview" onClick={() => input.current?.click()} disabled={busy} aria-label="从电脑选择头像">
        {/* eslint-disable-next-line @next/next/no-img-element -- a local preview or an already-sized avatar */}
        {shown ? <img src={shown} alt="" /> : <span aria-hidden="true">＋</span>}
      </button>
      <div className="avatar-field-actions">
        <button type="button" className="outline-button" onClick={() => input.current?.click()} disabled={busy}>{busy ? "正在上传…" : shown ? "换一张" : "从电脑上传"}</button>
        {shown && !busy && <button type="button" className="text-link" onClick={() => { setLocal(""); onChange(""); }}>移除头像</button>}
        <small>JPEG、PNG 或 WebP。会完整保留并自动压缩，保存或发布介绍后生效。</small>
      </div>
      <input ref={input} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} tabIndex={-1} aria-hidden="true" />
    </div>
    {error && <p className="auth-error" role="alert">{error}</p>}
  </div>;
}

type Row = { id: number; name: string; value: string };
const suggestions = ["Email", "Website", "GitHub", "小红书", "Bilibili", "微信", "QQ", "微博", "知乎", "抖音", "Instagram", "X", "Telegram", "Discord", "YouTube", "LinkedIn", "豆瓣", "Steam"];
let nextId = 1;
function toRows(text: string): Row[] {
  const rows = text.split(/\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const split = /^(.+?)\s*[|｜]\s*(.+)$/.exec(line);
    return { id: nextId++, name: split ? split[1].trim() : "", value: split ? split[2].trim() : line };
  });
  return rows.length ? rows : [{ id: nextId++, name: "", value: "" }];
}
function toText(rows: Row[]) {
  return rows.filter(row => row.value.trim()).map(row => { const name = row.name.replace(/[|｜\n]/g, " ").trim(), value = row.value.replace(/\n/g, " ").trim(); return name ? `${name} | ${value}` : value; }).join("\n");
}
function placeholder(name: string) {
  if (/mail|邮箱/i.test(name)) return "hi@example.com";
  if (/微信|wechat|qq|discord/i.test(name)) return "你的账号 ID";
  return "https://… 或账号名";
}

/** As many contacts as wanted: each row is a name (Email, GitHub, 小红书 …) and an address, link or account. */
export function ContactsField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [rows, setRows] = useState(() => toRows(value));
  function update(next: Row[]) { setRows(next); onChange(toText(next)); }
  function edit(id: number, key: "name" | "value", text: string) { update(rows.map(row => row.id === id ? { ...row, [key]: text } : row)); }
  function move(index: number, by: number) { const next = [...rows], [row] = next.splice(index, 1); next.splice(index + by, 0, row); update(next); }
  return <div className="studio-field-group"><span>联系方式 · Contact（可选）</span>
    <datalist id="contact-kinds">{suggestions.map(item => <option key={item} value={item} />)}</datalist>
    <ol className="contact-rows">{rows.map((row, index) => <li key={row.id}>
      <input aria-label={`第 ${index + 1} 条 · 名称`} list="contact-kinds" placeholder="名称，如 GitHub" maxLength={40} value={row.name} onChange={event => edit(row.id, "name", event.target.value)} />
      <input aria-label={`第 ${index + 1} 条 · 地址或账号`} placeholder={placeholder(row.name)} maxLength={500} value={row.value} onChange={event => edit(row.id, "value", event.target.value)} />
      <span className="contact-row-tools">
        <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label="上移">↑</button>
        <button type="button" disabled={index === rows.length - 1} onClick={() => move(index, 1)} aria-label="下移">↓</button>
        <button type="button" onClick={() => update(rows.length > 1 ? rows.filter(item => item.id !== row.id) : [{ id: nextId++, name: "", value: "" }])} aria-label="删除这一条">×</button>
      </span>
    </li>)}</ol>
    <button type="button" className="outline-button contact-add" onClick={() => setRows([...rows, { id: nextId++, name: "", value: "" }])}>＋ 添加一条联系方式</button>
    <small>想写几条就写几条：邮箱、个人网站、GitHub、小红书、B 站、微信号……名称可从下拉建议里选，也可以自己写。邮箱可点击发信，HTTPS 链接可打开，账号会显示为可一键复制。</small>
  </div>;
}
