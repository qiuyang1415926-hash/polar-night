"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useT } from "@/components/locale-provider";

/**
 * /journal?date=… shows one day. The page itself lists every note (so it is the same for every visitor
 * and can be served from the edge); this hides the other days in the browser.
 */
export function JournalFilter({ dates }: { dates: string[] }) {
  const t = useT(), raw = useSearchParams().get("date");
  const date = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
  if (!date) return null;
  const found = dates.includes(date);
  return <>
    <style>{found ? `.journal-page article:not([data-date="${date}"]){display:none}` : `.journal-page article{display:none}`}</style>
    <p className="quiet-note">{date} · <Link href="/journal">{t("查看全部日期 ↗", "All dates ↗")}</Link></p>
    {!found && <p className="quiet-note">{t("这段日子还没有公开的随记。", "No journal notes have been shared for these days.")}</p>}
  </>;
}
