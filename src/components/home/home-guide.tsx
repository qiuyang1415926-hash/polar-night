"use client";
import { useEffect, useRef } from "react";
import { LinkedText } from "@/components/linked-text";
import { useT } from "@/components/locale-provider";

/**
 * A small notice pinned beside the home title: how to get the most out of the site, written in the
 * studio (Home → 食用指南). Open on wide screens; on phones it folds into one line so the cover stays clear.
 */
export function HomeGuide({ title, tips }: { title: string; tips: string[] }) {
  const t = useT(), box = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (box.current && matchMedia("(min-width: 901px)").matches) box.current.open = true; }, []);
  if (!tips.length) return null;
  return <details ref={box} className="home-guide">
    <summary>
      <span className="home-guide-pin" aria-hidden="true" />
      <span className="home-guide-kicker">{t("公告 · Notice", "Notice")}</span>
      <span className="home-guide-title">{title}</span>
      <span className="home-guide-toggle" aria-hidden="true" />
    </summary>
    <ol className="home-guide-list">{tips.map((tip, index) => <li key={index} style={{ "--i": index } as React.CSSProperties}><LinkedText text={tip} /></li>)}</ol>
  </details>;
}
