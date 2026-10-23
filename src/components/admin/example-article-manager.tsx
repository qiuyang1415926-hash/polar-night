"use client";

import { useEffect, useState } from "react";
import type { ExampleArticleSummary } from "@/lib/cms/example-articles";
import { studioFetch } from "./api";

export function ExampleArticleManager() {
  const [items, setItems] = useState<ExampleArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<"published" | "archived">("published");
  useEffect(() => {
    let active = true;
    studioFetch<{ items: ExampleArticleSummary[] }>("/api/admin/posts/examples")
      .then(result => { if (active) setItems(result.items); })
      .catch(error => { if (active) setError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  async function change(item: ExampleArticleSummary) {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    const status = item.status === "archived" ? "published" : "archived";
    try {
      const result = await studioFetch<{ items: ExampleArticleSummary[] }>("/api/admin/posts/examples", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: item.slug, status }) });
      setItems(result.items);
      setNotice(status === "archived" ? "已移入回收站，刷新网站后不再展示；原文保留，可随时恢复。" : "已恢复显示，刷新网站即可看到。");
    } catch (error) { setError(error instanceof Error ? error.message : "操作失败，请重试。"); }
    finally { setBusy(false); }
  }
  const visible = items.filter(item => item.status === filter);
  return <section className="example-media-manager">
    <div className="section-heading"><h2>示例文章</h2><div className="filter-tabs" role="group" aria-label="示例文章状态">
      <button aria-pressed={filter === "published"} onClick={() => setFilter("published")}>显示中</button>
      <button aria-pressed={filter === "archived"} onClick={() => setFilter("archived")}>回收站</button>
    </div></div>
    <p className="quiet-note">网站自带的文章也可回收。回收后会从列表、详情、搜索和首页精选中隐藏。</p>
    {error && <p role="alert" className="auth-error">{error}</p>}
    {notice && <p role="status" className="journey-notice">{notice}</p>}
    {loading ? <p role="status">正在读取示例文章…</p> : <div className="studio-posts">
      {visible.map(item => <div className="studio-media-row" key={item.slug}>
        <div className="studio-post-row"><span className={`studio-status ${item.status}`}>{item.status === "archived" ? "回收站" : "示例"}</span><span><strong>{item.title}</strong></span></div>
        <button className={filter === "archived" ? "outline-button" : "studio-archive"} disabled={busy} onClick={() => change(item)} aria-label={`${filter === "archived" ? "恢复" : "移入回收站"}：${item.title}`}>{filter === "archived" ? "恢复显示" : "移入回收站"}</button>
      </div>)}
      {!visible.length && <p className="quiet-note">{filter === "archived" ? "没有已回收的示例文章。" : "所有示例文章均已移除，可到回收站恢复。"}</p>}
    </div>}
  </section>;
}
