"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useT } from "@/components/locale-provider";
import { useLearningProgress } from "@/lib/french/progress";

export type LabDoor = { id: string; href: string; symbol: string; title: [string, string]; how: [string, string]; action: [string, string]; meta?: [string, string] };

/**
 * The Lab's front: one card per thing to play with, each saying in a line what you do there and what a
 * click does — ↓ scrolls to it on this page, → opens its own page (the French course).
 */
export function LabDoors({ doors }: { doors: LabDoor[] }) {
  const t = useT(), { progress } = useLearningProgress(), done = progress.completedLessons.length;
  return <nav className="lab-doors" aria-label={t("趣味里有什么", "What is in the Lab")}>
    <p className="lab-doors-hint">{t("选一个点进去：↓ 在本页往下，→ 打开新页面。", "Pick one: ↓ stays on this page, → opens its own page.")}</p>
    <ul>{doors.map((door, index) => {
      const away = door.href.startsWith("/"), meta = door.id === "french" && done ? [`已完成 ${done} 课`, `${done} lesson${done === 1 ? "" : "s"} done`] as [string, string] : door.meta;
      const body = <>
        <span className="lab-door-symbol" aria-hidden="true">{door.symbol}</span>
        <span className="lab-door-text">
          <strong>{t(...door.title)}</strong>
          <span>{t(...door.how)}</span>
          {meta && <small>{t(...meta)}</small>}
        </span>
        <span className="lab-door-action">{t(...door.action)} <span aria-hidden="true">{away ? "→" : "↓"}</span></span>
      </>;
      const style = { "--tone": index % 6, "--i": index } as CSSProperties;
      return <li key={door.id} style={style}>{away ? <Link className="lab-door" href={door.href} prefetch>{body}</Link> : <a className="lab-door" href={door.href}>{body}</a>}</li>;
    })}</ul>
  </nav>;
}
