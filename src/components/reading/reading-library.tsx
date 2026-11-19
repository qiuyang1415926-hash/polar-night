"use client";
import { useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";
import { ReadingCard, typeLabel, type ShelfItem } from "./reading-card";

/** The whole shelf, filterable by kind and by how far along it is. */
export function ReadingLibrary({ items }: { items: ShelfItem[] }) {
  const locale = useLocale(), t = translator(locale);
  const types = [...new Set(items.map(item => item.type))];
  const [type, setType] = useState("all"), [status, setStatus] = useState("all");
  const shown = items.filter(item => (type === "all" || item.type === type) && (status === "all" || (item.status ?? "done") === status));
  return <>
    <div className="collection-toolbar reading-filters">
      <div className="filter-tabs" role="group" aria-label={t("类型", "Kind")}><button aria-pressed={type === "all"} onClick={() => setType("all")}>{t("全部", "All")}</button>{types.map(name => <button key={name} aria-pressed={type === name} onClick={() => setType(name)}>{typeLabel(name, locale)}</button>)}</div>
      <div className="filter-tabs" role="group" aria-label={t("进度", "Progress")}>{[["all", t("全部进度", "Any progress")], ["ongoing", t("在读", "Reading")], ["done", t("读完", "Finished")], ["plan", t("想读", "Want to")]].map(([id, name]) => <button key={id} aria-pressed={status === id} onClick={() => setStatus(id)}>{name}</button>)}</div>
    </div>
    <p className="result-count" role="status">{t(`${shown.length} 本 / 篇`, `${shown.length} item${shown.length === 1 ? "" : "s"}`)}</p>
    <div className="reading-grid">{shown.map(item => <ReadingCard key={item.slug} item={item} locale={locale} full />)}</div>
    {!shown.length && <p className="quiet-note">{t("这一格还空着。", "Nothing here yet.")}</p>}
  </>;
}
