"use client";
import { useRef, useState } from "react";
import { useT } from "@/components/locale-provider";

/*
 * poetry: lines written by the C program in /poetry (a character n-gram model trained on the
 * published articles). `npm run poetry:web` regenerates public/poetry/lines.json; this only draws from it.
 */
type Line = { text: string; copied: boolean };
type Batch = { characters: number; vocabulary: number; orders: Record<string, Line[]> };
const ORDERS = [1, 2, 3];

export function Poetry() {
  const t = useT(), batch = useRef<Promise<Batch> | null>(null);
  const [order, setOrder] = useState(2), [line, setLine] = useState<Line | null>(null), [failed, setFailed] = useState(false);

  async function write(nextOrder = order) {
    batch.current ??= fetch("/poetry/lines.json").then(response => { if (!response.ok) throw Error(); return response.json(); });
    try {
      const pool = (await batch.current).orders[String(nextOrder)] ?? [];
      const choices = pool.filter(item => item.text !== line?.text);
      setLine(choices[Math.floor(Math.random() * choices.length)] ?? null);
      setFailed(false);
    } catch { batch.current = null; setFailed(true); }
  }

  return <section className="section-block poetry" id="poetry" aria-labelledby="poetry-title">
    <div className="section-heading"><h2 id="poetry-title">poetry</h2></div>
    <div className="poetry-card">
      <p className="poetry-line" aria-live="polite">{failed ? t("没有读到句子。", "Couldn't load the lines.") : line?.text ?? "……"}</p>
      <div className="poetry-controls">
        <button className="solid-button" onClick={() => write()}>{t("写一句", "Write a line")}</button>
        <div className="poetry-orders" role="group" aria-label={t("看前几个字", "Characters of context")}>
          <span>{t("看前", "Context")}</span>
          {ORDERS.map(value => <button key={value} aria-pressed={value === order} onClick={() => { setOrder(value); if (line) write(value); }}>{value}</button>)}
          <span>{t("个字", "")}</span>
        </div>
      </div>
      <p className="poetry-note">{line?.copied ? t("这句原文里就有。", "This one is word for word from an article.") : t("由 C 程序统计公开文章里“前几个字 → 下一个字”后预先写好。", "Pre-written by a C program that counts which character follows which in the published articles.")}</p>
    </div>
  </section>;
}
