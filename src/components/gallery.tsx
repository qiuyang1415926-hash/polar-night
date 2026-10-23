"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { type Photo } from "@/lib/media";
export function Gallery({ photos }: { photos: Photo[] }) {
 const [selected, setSelected] = useState<Photo | null>(null);
 const dialog = useRef<HTMLDialogElement>(null);
 const trigger = useRef<HTMLButtonElement | null>(null);
 useEffect(() => { const modal = dialog.current; if (selected) modal?.showModal(); else if (modal?.open) modal.close(); }, [selected]);
 function close() { setSelected(null); trigger.current?.focus(); }
 return <><div className="gallery-grid">{photos.map((p,i) => <figure key={p.src} className={`gallery-item gallery-item-${i % 3}`}><button className="gallery-image" onClick={e => { trigger.current = e.currentTarget; setSelected(p); }} aria-label={`放大查看：${p.title}`}><Image unoptimized={p.src.startsWith("/api/")} src={p.src} alt={p.alt} fill sizes={i === 0 ? "(max-width: 700px) 100vw, 1100px" : "(max-width: 700px) 100vw, 550px"} priority={i===0}/><span className="image-zoom" aria-hidden="true">↗</span></button><figcaption><div><h2>{p.title}</h2><span className="eyebrow">{p.english}</span></div><span className="eyebrow">{String(i+1).padStart(2,"0")} / {p.example ? "示例影像" : "影像手记"}</span></figcaption></figure>)}</div><dialog ref={dialog} className="photo-dialog" onCancel={e => { e.preventDefault(); close(); }} onClose={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>{selected && <div className="photo-dialog-inner"><button className="dialog-close" autoFocus onClick={close} aria-label="关闭图片">关闭 ×</button><div className="dialog-image"><Image unoptimized={selected.src.startsWith("/api/")} src={selected.src} alt={selected.alt} fill sizes="90vw" style={{ objectFit: "contain" }} /></div><div className="dialog-caption"><div><h2>{selected.title}</h2><p>{selected.note}</p></div>{selected.source && <a href={selected.source} target="_blank" rel="noopener noreferrer">图片来源 ↗</a>}</div></div>}</dialog></>;
}
