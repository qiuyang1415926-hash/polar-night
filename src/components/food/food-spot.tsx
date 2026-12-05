"use client";
import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { Modal } from "@/components/site/modal";
import { deviceId, readReacted, rememberReacted } from "@/lib/community/device";
import { FOOD_KINDS, coverUrl, distanceKm, formatKm, kindMark, mapLinks, photoUrl, type FoodRoute, type FoodSpot } from "@/lib/food";
import { formatDay, translator } from "@/lib/i18n";

const markKey = (id: string) => `food:${id}`;
/** Which spots this browser has said 想吃 to (kept beside the mailbox's reactions). */
export function useMarked() {
  const [mine, setMine] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => { const list = readReacted().filter(item => item.startsWith("food:")).map(item => item.slice(5)); if (list.length) queueMicrotask(() => setMine(new Set(list))); }, []);
  return [mine, (id: string, on: boolean) => { rememberReacted(markKey(id), on); setMine(current => { const next = new Set(current); if (on) next.add(id); else next.delete(id); return next; }); }] as const;
}

/** 想吃: "I want to eat this", once per device; tapping again takes it back. */
export function CraveButton({ spot, on, onChange }: { spot: FoodSpot; on: boolean; onChange: (active: boolean, total: number) => void }) {
  const t = translator(useLocale());
  const [pending, setPending] = useState(false), [error, setError] = useState("");
  async function toggle() {
    if (pending || spot.status === "hidden") return;
    setPending(true); setError("");
    onChange(!on, Math.max(0, spot.marks + (on ? -1 : 1)));
    try {
      const response = await fetch(`/api/food/${spot.id}/marks`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ device: deviceId() }), cache: "no-store" });
      const data = await response.json() as { active?: boolean; total?: number; error?: string };
      if (!response.ok || data.active === undefined) throw new Error(data.error ?? "");
      onChange(data.active, data.total ?? 0);
    } catch (failure) { onChange(on, spot.marks); setError((failure as Error).message || t("没有记上，请稍后再试。", "Didn’t go through. Try again later.")); }
    finally { setPending(false); }
  }
  return <button type="button" className={`food-crave${on ? " is-on" : ""}`} aria-pressed={on} disabled={pending} onClick={toggle} title={error || undefined}
    aria-label={t(`想吃${spot.marks ? `，${spot.marks} 人` : ""}`, `Want to eat here${spot.marks ? `, ${spot.marks}` : ""}`)}>
    <span aria-hidden="true">{on ? "🤤" : "😋"}</span>{t("想吃", "Crave")}{spot.marks > 0 && <small>{spot.marks}</small>}
  </button>;
}

/** A small card in a list or a route strip. */
export function SpotCard({ spot, stop, hue, active, onOpen }: { spot: FoodSpot; stop?: number; hue?: number; active: boolean; onOpen: () => void }) {
  const t = translator(useLocale()), cover = coverUrl(spot);
  return <button type="button" className={`food-spot-card${active ? " is-active" : ""}${spot.status === "hidden" ? " is-hidden" : ""}`} style={hue !== undefined ? { "--h": hue } as CSSProperties : undefined} onClick={onOpen} aria-pressed={active}>
    <span className="food-spot-cover">{cover ? <Image unoptimized src={cover} alt="" width={240} height={180} loading="lazy" decoding="async" /> : <i aria-hidden="true">{kindMark(spot.kind)}</i>}{stop !== undefined && <b>{stop}</b>}</span>
    <span className="food-spot-text">
      <strong>{spot.name}</strong>
      <small>{spot.dish ? <>🍴 {spot.dish}</> : spot.place || " "}</small>
      <small className="food-spot-meta">{spot.owner ? (spot.place || "") : t(`${spot.by} 推荐`, `from ${spot.by}`)}{spot.marks > 0 && <span> · 😋 {spot.marks}</span>}{spot.status === "hidden" && <span> · {t("已取下", "hidden")}</span>}</small>
    </span>
  </button>;
}

/** A route: its name, length and dates, then the stops in order with the distance between each. */
export function RouteStrip({ route, active, onOpen, onPick }: { route: FoodRoute; active: string | null; onOpen: (spot: FoodSpot) => void; onPick?: () => void }) {
  const locale = useLocale(), t = translator(locale);
  const span = route.first && route.last ? route.first === route.last ? formatDay(route.first, locale) : `${formatDay(route.first, locale)} – ${formatDay(route.last, locale)}` : "";
  const head = <><span className="food-route-dot" aria-hidden="true" /><strong>{route.name}</strong><small>{t(`${route.spots.length} 站`, `${route.spots.length} stop${route.spots.length === 1 ? "" : "s"}`)}{route.spots.length > 1 && ` · ${formatKm(route.km, locale)}`}{span && ` · ${span}`}</small></>;
  return <section className="food-route-strip" style={{ "--h": route.hue } as CSSProperties}>
    {onPick ? <button type="button" className="food-route-head" onClick={onPick}>{head}<span className="food-route-go" aria-hidden="true">→</span></button> : <div className="food-route-head">{head}</div>}
    <ol>{route.spots.map((spot, index) => <li key={spot.id}>
      {index > 0 && <span className="food-leg" aria-label={t(`距上一站 ${formatKm(distance(route.spots[index - 1], spot), locale)}`, `${formatKm(distance(route.spots[index - 1], spot), locale)} from the last stop`)}>{formatKm(distance(route.spots[index - 1], spot), locale)}</span>}
      <SpotCard spot={spot} stop={index + 1} hue={route.hue} active={active === spot.id} onOpen={() => onOpen(spot)} />
    </li>)}</ol>
  </section>;
}
const distance = (a: FoodSpot, b: FoodSpot) => distanceKm(a.latitude, a.longitude, b.latitude, b.longitude);

/** The chosen spot in full: photos, the dish, the note, where to find it, and the blogger's tools. */
export function SpotDetail({ spot, stop, hue, owner, marked, onMark, onClose, onEdit, onStatus, onDelete }: {
  spot: FoodSpot; stop?: number; hue?: number; owner: boolean; marked: boolean;
  onMark: (active: boolean, total: number) => void; onClose: () => void; onEdit: () => void; onStatus: (status: "visible" | "hidden") => void; onDelete: () => void;
}) {
  const locale = useLocale(), t = translator(locale);
  const [viewing, setViewing] = useState<number | null>(null), [copied, setCopied] = useState(false);
  const kind = FOOD_KINDS.find(item => item.id === spot.kind), links = mapLinks(spot);
  async function share() {
    const url = `${location.origin}/aesthetics?view=food&spot=${spot.id}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { history.replaceState(null, "", `/aesthetics?view=food&spot=${spot.id}`); }
  }
  return <article className={`food-detail${spot.status === "hidden" ? " is-hidden" : ""}`} style={hue !== undefined ? { "--h": hue } as CSSProperties : undefined} aria-label={spot.name}>
    {spot.photos.length > 0 && <div className="food-detail-photos">{spot.photos.map((key, index) => <button type="button" key={key} onClick={() => setViewing(index)} aria-label={t(`看第 ${index + 1} 张照片`, `View photo ${index + 1}`)}>
      <Image unoptimized src={index === 0 && spot.thumb ? photoUrl(spot, spot.thumb, "thumb") : photoUrl(spot, key, index)} alt="" width={360} height={270} loading="lazy" decoding="async" />
    </button>)}</div>}
    <div className="food-detail-body">
      <div className="food-detail-title">
        {stop !== undefined ? <b className="food-detail-stop">{stop}</b> : <span className="food-detail-kind" aria-hidden="true">{kindMark(spot.kind)}</span>}
        <div><h3>{spot.name}</h3><p>{[kind ? t(kind.zh, kind.en) : "", spot.place, spot.route].filter(Boolean).join(" · ")}</p></div>
        <button type="button" className="text-link food-detail-close" onClick={onClose} aria-label={t("收起", "Close")}>×</button>
      </div>
      {spot.dish && <p className="food-detail-dish"><span>{t("推荐", "Order")}</span>{spot.dish}</p>}
      {spot.note && <p className="food-detail-note">{spot.note}</p>}
      {spot.address && <p className="food-detail-address">{spot.address}</p>}
      <p className="food-detail-by">{spot.owner ? (spot.visitedOn ? formatDay(spot.visitedOn, locale) : "") : t(`${spot.by} 放上星球 · ${formatDay(spot.createdAt, locale)}`, `Added by ${spot.by} · ${formatDay(spot.createdAt, locale)}`)}</p>
      <div className="food-detail-actions">
        <CraveButton spot={spot} on={marked} onChange={onMark} />
        <span className="food-go">{locale === "en" ? <><a href={links.google} target="_blank" rel="noopener noreferrer">Google Maps ↗</a><a href={links.apple} target="_blank" rel="noopener noreferrer">Apple Maps ↗</a></> : <><a href={links.amap} target="_blank" rel="noopener noreferrer">高德 ↗</a><a href={links.apple} target="_blank" rel="noopener noreferrer">Apple ↗</a><a href={links.google} target="_blank" rel="noopener noreferrer">Google ↗</a></>}</span>
        <button type="button" className="food-share" onClick={share} aria-label={t("复制这家店的链接", "Copy a link to this place")}>{copied ? t("已复制", "Copied") : "🔗"}</button>
      </div>
      {owner && <div className="food-detail-owner">
        {spot.owner && <button type="button" className="text-link" onClick={onEdit}>{t("编辑", "Edit")}</button>}
        <button type="button" className="text-link" onClick={() => onStatus(spot.status === "hidden" ? "visible" : "hidden")}>{spot.status === "hidden" ? t("放回星球", "Restore") : t("取下", "Hide")}</button>
        <button type="button" className="text-link is-danger" onClick={onDelete}>{t("删除", "Delete")}</button>
      </div>}
    </div>
    <Modal open={viewing !== null} onClose={() => setViewing(null)} title={spot.name} className="food-viewer">
      {viewing !== null && <div className="food-viewer-stage" onKeyDown={event => { if (event.key === "ArrowRight") setViewing(index => ((index ?? 0) + 1) % spot.photos.length); if (event.key === "ArrowLeft") setViewing(index => ((index ?? 0) - 1 + spot.photos.length) % spot.photos.length); }}>
        <Image key={viewing} unoptimized src={photoUrl(spot, spot.photos[viewing], viewing)} alt={t(`${spot.name}，第 ${viewing + 1} 张`, `${spot.name}, photo ${viewing + 1}`)} width={1600} height={1200} />
        {spot.photos.length > 1 && <div className="food-viewer-nav">
          <button type="button" onClick={() => setViewing(index => ((index ?? 0) - 1 + spot.photos.length) % spot.photos.length)} aria-label={t("上一张", "Previous")}>‹</button>
          <span>{viewing + 1} / {spot.photos.length}</span>
          <button type="button" onClick={() => setViewing(index => ((index ?? 0) + 1) % spot.photos.length)} aria-label={t("下一张", "Next")}>›</button>
        </div>}
      </div>}
    </Modal>
  </article>;
}
