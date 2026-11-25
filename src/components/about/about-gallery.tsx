"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/locale-provider";
import { gridSrc } from "@/lib/media-library";
import { FadeImage } from "@/components/media/fade-image";

/** Photos on the About page: a loose masonry that opens into a lightbox you can page through. */
export function AboutGallery({ urls, name }: { urls: string[]; name: string }) {
  const t = useT(), [open, setOpen] = useState<number | null>(null), dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const node = dialog.current; if (open !== null && !node?.open) node?.showModal(); if (open === null && node?.open) node.close(); }, [open]);
  const move = (step: number) => setOpen(value => value === null ? null : (value + step + urls.length) % urls.length);
  // Warm the photos either side of the open one so paging through the lightbox doesn't wait.
  useEffect(() => { if (open === null || urls.length < 2) return; for (const step of [-1, 1]) { const image = new window.Image(); image.decoding = "async"; image.src = urls[(open + step + urls.length) % urls.length]; } }, [open, urls]);
  return <>
    <div className="about-masonry">{urls.map((url, index) => <button key={`${url}-${index}`} style={{ animationDelay: `${index * 70}ms` }} onClick={() => setOpen(index)} aria-label={t(`查看第 ${index + 1} 张照片`, `View photo ${index + 1}`)}><FadeImage src={gridSrc(url)} alt={t(`${name}的影像 ${index + 1}`, `Photo ${index + 1} of ${name}`)} width={900} height={700} sizes="(max-width:520px) 100vw, (max-width:900px) 50vw, 380px" {...(index < 3 ? { loading: "eager" as const } : {})} /></button>)}</div>
    <dialog ref={dialog} className="about-lightbox" onClose={() => setOpen(null)} onCancel={event => { event.preventDefault(); setOpen(null); }} onClick={event => { if (event.target === event.currentTarget) setOpen(null); }} onKeyDown={event => { if (event.key === "ArrowRight") move(1); if (event.key === "ArrowLeft") move(-1); }}>
      {open !== null && <figure key={open}><div className="about-lightbox-frame">{gridSrc(urls[open]) !== urls[open] && <Image className="about-lightbox-placeholder" unoptimized src={gridSrc(urls[open])} alt="" aria-hidden="true" width={1600} height={1200} sizes="92vw" />}<FadeImage src={urls[open]} alt="" width={1600} height={1200} sizes="92vw" /></div><figcaption>{open + 1} / {urls.length}</figcaption></figure>}
      <button className="window-x" onClick={() => setOpen(null)} aria-label={t("关闭", "Close")}>×</button>
      {urls.length > 1 && <><button className="about-lightbox-prev" onClick={() => move(-1)} aria-label={t("上一张", "Previous")}>←</button><button className="about-lightbox-next" onClick={() => move(1)} aria-label={t("下一张", "Next")}>→</button></>}
    </dialog>
  </>;
}
