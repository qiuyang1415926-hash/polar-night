"use client";
import { useState, type CSSProperties } from "react";
import { useT } from "@/components/locale-provider";
import type { Contact } from "@/lib/contacts";

/** Personal tags as a colourful scatter of stickers you can shuffle. */
export function TagCloud({ tags }: { tags: string[] }) {
  const t = useT(), [order, setOrder] = useState(tags), [round, setRound] = useState(0);
  const shuffle = () => { setOrder(current => { const next = [...current]; for (let i = next.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [next[i], next[j]] = [next[j], next[i]]; } return next; }); setRound(value => value + 1); };
  return <section className="identity-tags-section" id="about-tags" aria-label={t("个人标签", "Tags")}>
    <div className="about-mini-heading"><h3># Tags</h3>{tags.length > 2 && <button type="button" className="about-shuffle" onClick={shuffle} aria-label={t("打乱标签", "Shuffle tags")}>🔀 {t("换个顺序", "Shuffle")}</button>}</div>
    <ul className="identity-tags" key={round}>{order.map((tag, index) => <li key={tag} style={{ "--hue": tags.indexOf(tag) % 6, "--i": index, "--tilt": `${((tags.indexOf(tag) * 37) % 7) - 3}deg` } as CSSProperties}>{tag}</li>)}</ul>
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
