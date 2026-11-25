"use client";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useT } from "@/components/locale-provider";
import type { Contact } from "@/lib/contacts";

type Offsets = Map<HTMLElement, { x: number; y: number }>;
/** Moves a tag by (x, y) from its natural spot, clamped so it never leaves the field. */
function placeTag(field: HTMLElement, offsets: Offsets, tag: HTMLElement, x: number, y: number) {
  const box = field.getBoundingClientRect(), rect = tag.getBoundingClientRect(), at = offsets.get(tag) ?? { x: 0, y: 0 };
  const left = rect.left - at.x, top = rect.top - at.y, pad = 6;
  const next = {
    x: Math.min(box.right - pad - (left + rect.width), Math.max(box.left + pad - left, x)),
    y: Math.min(box.bottom - pad - (top + rect.height), Math.max(box.top + pad - top, y)),
  };
  offsets.set(tag, next);
  tag.style.transform = `translate3d(${next.x}px, ${next.y}px, 0)`;
}

/**
 * Personal tags as stickers you can pick up and drop anywhere inside their own little field.
 * Each tag starts where the normal flow puts it; dragging (mouse, touch or arrow keys) moves it
 * by an offset that is clamped to the field. Moves write straight to the element once per frame,
 * so React never re-renders mid-drag.
 */
export function TagCloud({ tags }: { tags: string[] }) {
  const t = useT(), field = useRef<HTMLUListElement>(null), offsets = useRef<Offsets>(new Map());
  const [moved, setMoved] = useState(false);

  const place = (tag: HTMLElement, x: number, y: number) => { if (field.current) placeTag(field.current, offsets.current, tag, x, y); };

  const grab = (event: ReactPointerEvent<HTMLLIElement>) => {
    if (event.button !== 0 || !field.current) return;
    const tag = event.currentTarget, start = offsets.current.get(tag) ?? { x: 0, y: 0 }, originX = event.clientX, originY = event.clientY;
    let frame = 0, latest = { x: originX, y: originY };
    tag.setPointerCapture(event.pointerId);
    tag.classList.add("is-dragging");
    const move = (e: PointerEvent) => {
      latest = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; place(tag, start.x + latest.x - originX, start.y + latest.y - originY); });
    };
    const drop = () => {
      cancelAnimationFrame(frame);
      place(tag, start.x + latest.x - originX, start.y + latest.y - originY);
      tag.classList.remove("is-dragging");
      tag.removeEventListener("pointermove", move); tag.removeEventListener("pointerup", drop); tag.removeEventListener("pointercancel", drop);
      if (Math.abs(latest.x - originX) + Math.abs(latest.y - originY) > 2) setMoved(true);
    };
    tag.addEventListener("pointermove", move); tag.addEventListener("pointerup", drop); tag.addEventListener("pointercancel", drop);
  };

  const nudge = (event: ReactKeyboardEvent<HTMLLIElement>) => {
    const step = event.shiftKey ? 40 : 12, delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!delta || !field.current) return;
    event.preventDefault();
    const at = offsets.current.get(event.currentTarget) ?? { x: 0, y: 0 };
    place(event.currentTarget, at.x + delta[0], at.y + delta[1]);
    setMoved(true);
  };

  const reset = () => {
    for (const tag of offsets.current.keys()) { tag.classList.add("is-returning"); tag.style.transform = ""; window.setTimeout(() => tag.classList.remove("is-returning"), 600); }
    offsets.current.clear();
    setMoved(false);
  };

  // The field changes size with the window: pull any tag that ended up outside back in.
  useEffect(() => {
    const box = field.current; if (!box) return;
    let frame = 0;
    const moved = offsets.current;
    const observer = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { for (const [tag, at] of moved) placeTag(box, moved, tag, at.x, at.y); }); });
    observer.observe(box);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return <section className="identity-tags-section" id="about-tags" aria-label={t("个人标签", "Tags")}>
    <div className="about-mini-heading"><h3># Tags</h3>{moved ? <button type="button" className="about-tags-hint" onClick={reset}>↺ {t("归位", "Tidy up")}</button> : <span className="about-tags-hint" aria-hidden="true">{t("拖一拖，随便放", "Drag them anywhere")}</span>}</div>
    <ul className="identity-tags tag-field" ref={field} aria-describedby="tag-field-help">{tags.map((tag, index) => <li key={tag} tabIndex={0} onPointerDown={grab} onKeyDown={nudge} style={{ "--hue": index % 6, "--i": index, "--tilt": `${((index * 37) % 7) - 3}deg` } as CSSProperties}>{tag}</li>)}</ul>
    <p id="tag-field-help" className="sr-only">{t("可以用方向键移动选中的标签。", "Use the arrow keys to move a focused tag.")}</p>
  </section>;
}

/** Contact cards (always in English): mail opens, links open, IDs copy. */
export function ContactCards({ contacts }: { contacts: Contact[] }) {
  const [copied, setCopied] = useState<number | null>(null);
  const copy = async (index: number, value: string) => { try { await navigator.clipboard.writeText(value); setCopied(index); window.setTimeout(() => setCopied(current => current === index ? null : current), 1600); } catch { /* clipboard blocked: the value is still visible to copy by hand */ } };
  return <ul className="about-contacts">{contacts.map((contact, index) => <li key={`${contact.label}-${index}`} style={{ "--hue": contact.hue, "--i": index } as CSSProperties}>
    <span className="about-contact-badge" aria-hidden="true">{contact.badge}</span>
    <span className="about-contact-text"><strong>{contact.label}</strong><span>{contact.display}</span></span>
    <span className="about-contact-actions">
      {contact.href && <a href={contact.href} {...(contact.kind === "link" ? { target: "_blank", rel: "noopener noreferrer" } : {})} aria-label={`${contact.kind === "email" ? "Write to" : "Open"} ${contact.label}${contact.kind === "link" ? " (opens in a new window)" : ""}`}>{contact.kind === "email" ? "Write ✉" : "Visit ↗"}</a>}
      {contact.kind !== "link" && <button type="button" onClick={() => copy(index, contact.value)} aria-label={`Copy ${contact.label}`}>{copied === index ? "Copied ✓" : "Copy"}</button>}
    </span>
    <span className="sr-only" aria-live="polite">{copied === index ? `${contact.label} copied` : ""}</span>
  </li>)}</ul>;
}
