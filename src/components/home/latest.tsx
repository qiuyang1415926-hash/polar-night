import Link from "next/link";
import type { CSSProperties } from "react";
import type { ActivityItem } from "@/lib/site-content";
import { kindLabel, translator, type Locale } from "@/lib/i18n";

/** A few numbers that count up into view, and the latest things left here. */
export function Latest({ items, locale, today }: { items: ActivityItem[]; locale: Locale; today: string }) {
  const t = translator(locale);
  const dated = items.filter(item => item.date && item.kind !== "页面").sort((a, b) => b.date!.localeCompare(a.date!));
  const count = (kinds: string[]) => items.filter(item => kinds.includes(item.kind)).length;
  const first = dated.at(-1)?.date, days = first ? Math.max(1, Math.round((Date.parse(today) - Date.parse(first)) / 86400000) + 1) : 0;
  const stats = [
    { value: count(["文章"]), label: t("篇文字", "pieces of writing") },
    { value: count(["照片", "视频"]), label: t("帧影像", "photos & films") },
    { value: count(["随记"]), label: t("则随记", "journal notes") },
    { value: days, label: t("天，仍在继续", "days and counting") },
  ];
  return <div className="latest">
    <dl className="site-stats">{stats.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd><span className="count-up" style={{ "--n": stat.value } as CSSProperties} aria-hidden="true" /><span className="sr-only">{stat.value}</span></dd></div>)}</dl>
    <ol className="latest-list">{dated.slice(0, 5).map(item => {
      const body = <><span className="latest-kind">{kindLabel(item.kind, locale)}</span><span className="latest-title">{item.title}</span><time dateTime={item.date!}>{item.date!.slice(5).replace("-", "/")}</time></>;
      return <li key={item.id}>{item.external ? <a href={item.url} target="_blank" rel="noopener noreferrer">{body}</a> : <Link href={item.url}>{body}</Link>}</li>;
    })}{!dated.length && <li className="sky-muted">{t("这里会出现最近留下的痕迹。", "Recent traces will appear here.")}</li>}</ol>
  </div>;
}
