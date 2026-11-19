"use client";
import { useT } from "@/components/locale-provider";
export default function Loading() {
  const t = useT();
  return <section className="route-loading" role="status" aria-label={t("正在加载内容", "Loading")}>
    <span className="sr-only">{t("正在加载内容…", "Loading…")}</span>
    <div className="route-loading-title" />
    <div className="route-loading-line" />
    <div className="route-loading-panel" />
  </section>;
}
