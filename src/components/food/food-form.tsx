"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useLocale } from "@/components/locale-provider";
import { loadPlaces, placeName, searchAtlas, type AtlasPlace } from "@/lib/atlas-data";
import { compressPhoto, thumbnailPhoto } from "@/lib/client-image";
import { FOOD_KINDS, GUEST_PHOTOS, OWNER_PHOTOS, photoUrl, type FoodKind, type FoodSpot } from "@/lib/food";
import { searchPlaces } from "@/lib/gazetteer";
import { translator } from "@/lib/i18n";

export type DraftPlace = { latitude: number; longitude: number; place: string };
type Photo = { key: string; url: string } & ({ old: number } | { file: File });
/** Shared with the mailbox, so a visitor signs both with the same nickname. */
const NAME_KEY = "mailbox-name";
/** Vercel refuses bodies over 4.5 MB; leave room for the fields. */
const BODY_BUDGET = 4.2 * 1024 * 1024;
async function preparePhoto(file: File) { try { return await compressPhoto(file); } catch (error) { if (file.size <= 3 * 1024 * 1024 && /\.(jpe?g|png|webp)$/i.test(file.name)) return file; throw error; } }

/**
 * Add a place to eat, or (the blogger) edit one. Where it is comes from a town search, from "I'm here"
 * (the browser asks first; nothing is kept but the point), or from a tap on the map beside the form.
 */
export function FoodForm({ owner, editing, routes, draft, onDraft, onDone, onCancel }: {
  owner: boolean; editing: FoodSpot | null; routes: { name: string; size: number }[]; draft: DraftPlace | null;
  onDraft: (latitude: number, longitude: number, place?: string) => void; onDone: (spot: FoodSpot, created: boolean) => void; onCancel: () => void;
}) {
  const locale = useLocale(), t = translator(locale);
  const [name, setName] = useState(editing?.name ?? ""), [dish, setDish] = useState(editing?.dish ?? ""), [note, setNote] = useState(editing?.note ?? ""), [address, setAddress] = useState(editing?.address ?? "");
  const [kind, setKind] = useState<FoodKind>(editing?.kind ?? "noodle"), [route, setRoute] = useState(editing?.route ?? ""), [stop, setStop] = useState(editing?.stop ? String(editing.stop) : ""), [visitedOn, setVisitedOn] = useState(editing?.visitedOn ?? "");
  const [nickname, setNickname] = useState(""), [photos, setPhotos] = useState<Photo[]>(() => editing ? editing.photos.map((key, index) => ({ key: `old-${key}`, url: photoUrl(editing, key, index), old: index })) : []);
  const [query, setQuery] = useState(""), [places, setPlaces] = useState<AtlasPlace[]>([]), [highlight, setHighlight] = useState(0);
  const [busy, setBusy] = useState<"photo" | "locate" | "send" | null>(null), [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const limit = owner ? OWNER_PHOTOS : GUEST_PHOTOS;

  useEffect(() => { loadPlaces().then(setPlaces).catch(() => {}); try { const saved = localStorage.getItem(NAME_KEY); if (saved) queueMicrotask(() => setNickname(saved)); } catch { /* private mode */ } }, []);
  useEffect(() => () => { for (const photo of photos) if ("file" in photo) URL.revokeObjectURL(photo.url); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- revoke what is left on close
  // Naming a route suggests the next stop on it.
  useEffect(() => { if (!editing && owner && route.trim()) queueMicrotask(() => setStop(String((routes.find(item => item.name === route.trim())?.size ?? 0) + 1))); }, [route]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the route changes

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const curated = searchPlaces(query, 3).map(place => ({ key: place.id, name: locale === "en" ? place.en : place.zh, detail: locale === "en" ? place.country : `${place.en} · ${place.country}`, latitude: place.lat, longitude: place.lon }));
    const more = searchAtlas(places, query, 8).filter(place => !curated.some(entry => Math.abs(entry.latitude - place.lat) < .15 && Math.abs(entry.longitude - place.lon) < .15))
      .map(place => ({ key: place.key, name: placeName(place, locale), detail: locale === "en" ? place.regionEn : place.region, latitude: place.lat, longitude: place.lon }));
    return [...curated, ...more].slice(0, 7);
  }, [query, places, locale]);
  function pick(result: (typeof results)[number]) { onDraft(result.latitude, result.longitude, result.name); setQuery(""); setHighlight(0); }

  function locate() {
    if (!navigator.geolocation) { setError(t("这个浏览器不能读取位置，请在地图上点选。", "This browser can’t share a location. Tap the map instead.")); return; }
    setBusy("locate"); setError("");
    navigator.geolocation.getCurrentPosition(position => { setBusy(null); onDraft(position.coords.latitude, position.coords.longitude); },
      failure => { setBusy(null); setError(failure.code === failure.PERMISSION_DENIED ? t("没有得到位置权限，可以搜索城市或在地图上点选。", "Location permission was declined. Search for the town or tap the map.") : t("暂时读不到位置，请在地图上点选。", "Couldn’t get a location. Tap the map instead.")); },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  async function addPhotos(list: FileList | null) {
    const chosen = Array.from(list ?? []).slice(0, Math.max(0, limit - photos.length)); if (!chosen.length) return;
    setBusy("photo"); setError("");
    try {
      const ready: Photo[] = [];
      for (const item of chosen) { const prepared = await preparePhoto(item); ready.push({ key: crypto.randomUUID(), url: URL.createObjectURL(prepared), file: prepared }); }
      setPhotos(current => [...current, ...ready].slice(0, limit));
    } catch (failure) { setError((failure as Error).message); } finally { setBusy(null); }
  }
  function removePhoto(key: string) { setPhotos(current => { const gone = current.find(photo => photo.key === key); if (gone && "file" in gone) URL.revokeObjectURL(gone.url); return current.filter(photo => photo.key !== key); }); }

  /** The small cover for maps and lists, made only when the first photo changed. */
  async function cover(): Promise<File | null> {
    const first = photos[0]; if (!first) return null;
    if ("file" in first) return thumbnailPhoto(first.file);
    if (first.old === 0) return null;
    try { const response = await fetch(first.url); return response.ok ? thumbnailPhoto(await response.blob()) : null; } catch { return null; }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    if (!draft) { setError(t("先在地图上放下这家店的位置。", "Put the place on the map first.")); return; }
    if (!owner && !nickname.trim()) { setError(t("留一个昵称吧。", "Leave a nickname.")); return; }
    const fresh = photos.flatMap(photo => "file" in photo ? [photo.file] : []);
    if (fresh.reduce((sum, item) => sum + item.size, 0) > BODY_BUDGET) { setError(t("照片加起来太大了，请少选一两张。", "The photos are too large together; leave one or two out.")); return; }
    setBusy("send"); setError("");
    try {
      const form = new FormData(event.currentTarget);
      form.set("spot", JSON.stringify({ name, dish, note, address, place: draft.place, latitude: draft.latitude, longitude: draft.longitude, kind, route, stop, visitedOn }));
      if (!owner) { form.set("name", nickname.trim()); try { localStorage.setItem(NAME_KEY, nickname.trim()); } catch { /* private mode */ } }
      for (const item of fresh) form.append("photo", item);
      const thumb = await cover().catch(() => null); if (thumb) form.set("thumb", thumb);
      if (editing) form.set("keep", JSON.stringify(photos.flatMap(photo => "old" in photo ? [photo.old] : [])));
      const response = await fetch(editing ? `/api/food/${editing.id}` : "/api/food", { method: editing ? "PATCH" : "POST", body: form, cache: "no-store" });
      const data = await response.json().catch(() => ({})) as { spot?: FoodSpot; error?: string };
      if (!response.ok || !data.spot) throw new Error(data.error ?? t("没有放上去，请稍后再试。", "That didn’t go through. Please try again."));
      onDone(data.spot, !editing);
    } catch (failure) { setError((failure as Error).message); } finally { setBusy(null); }
  }

  return <form className="food-form" onSubmit={send}>
    <div className="food-form-top"><h3>{editing ? t("改一改这家店", "Edit this place") : t("放一家店到星球上", "Add a place to eat")}</h3><button type="button" className="text-link" onClick={onCancel} aria-label={t("关闭", "Close")}>×</button></div>
    <input className="sr-only" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" defaultValue="" />

    <fieldset className="food-where">
      <legend>{t("在哪里", "Where")}</legend>
      <div className="location-search">
        <label className="search-field"><span className="sr-only">{t("搜索城市或区县", "Search a town")}</span>
          <input type="search" value={query} placeholder={t("搜城市或区县，如：台北、成都、京都", "Search a town: Taipei, Chengdu, Kyoto…")} role="combobox" aria-expanded={results.length > 0} aria-controls="food-place-results" aria-autocomplete="list"
            onChange={event => { setQuery(event.target.value); setHighlight(0); }}
            onKeyDown={event => { if (!results.length) return; if (event.key === "ArrowDown") { event.preventDefault(); setHighlight(value => (value + 1) % results.length); } if (event.key === "ArrowUp") { event.preventDefault(); setHighlight(value => (value - 1 + results.length) % results.length); } if (event.key === "Enter") { event.preventDefault(); pick(results[highlight]); } if (event.key === "Escape") setQuery(""); }} /></label>
        {results.length > 0 && <ul id="food-place-results" className="location-results" role="listbox">{results.map((result, index) => <li key={result.key} role="option" aria-selected={index === highlight}><button type="button" onMouseEnter={() => setHighlight(index)} onClick={() => pick(result)}><strong>{result.name}</strong><span>{result.detail}</span></button></li>)}</ul>}
      </div>
      <button type="button" className="food-locate" onClick={locate} disabled={busy === "locate"}>{busy === "locate" ? t("正在定位…", "Locating…") : t("📍 我就在这家店", "📍 I’m here now")}</button>
      <p className={`food-where-status${draft ? " is-set" : ""}`}>{draft ? <>{t("图钉在", "Pinned near")} <strong>{draft.place || t("地图上", "the map")}</strong><small>{draft.latitude.toFixed(4)}, {draft.longitude.toFixed(4)}</small></> : t("搜一下城市，再在地图上点准店的位置", "Find the town, then tap the exact spot on the map")}</p>
    </fieldset>

    <label className="food-field"><span>{t("店名", "Name")}</span><input required maxLength={60} value={name} onChange={event => setName(event.target.value)} placeholder={t("比如：永康牛肉面", "e.g. Yong Kang Beef Noodles")} /></label>
    <fieldset className="food-kinds"><legend>{t("吃什么", "What kind")}</legend>
      {FOOD_KINDS.map(item => <label key={item.id} className={kind === item.id ? "is-on" : undefined}><input type="radio" name="kind" value={item.id} checked={kind === item.id} onChange={() => setKind(item.id)} /><span aria-hidden="true">{item.mark}</span>{t(item.zh, item.en)}</label>)}
    </fieldset>
    <label className="food-field"><span>{t("推荐菜", "Order this")}</span><input maxLength={80} value={dish} onChange={event => setDish(event.target.value)} placeholder={t("必点的那一道", "The one dish not to miss")} /></label>
    <label className="food-field"><span>{t("一句话", "A line about it")}</span><textarea rows={3} maxLength={owner ? 600 : 300} value={note} onChange={event => setNote(event.target.value)} placeholder={t("味道、排队、老板、那天的天气…", "The taste, the queue, the owner, that day’s weather…")} /></label>
    <label className="food-field"><span>{t("地址", "Address")}<small>{t("选填", "optional")}</small></span><input maxLength={160} value={address} onChange={event => setAddress(event.target.value)} placeholder={t("街道门牌，方便别人找到", "Street and number, to help others find it")} /></label>

    {owner && <div className="food-route-fields">
      <label className="food-field"><span>{t("线路", "Route")}</span><input list="food-route-names" maxLength={40} value={route} onChange={event => setRoute(event.target.value)} placeholder={t("如：台北一日吃", "e.g. A day in Taipei")} /><datalist id="food-route-names">{routes.map(item => <option key={item.name} value={item.name} />)}</datalist></label>
      <label className="food-field is-short"><span>{t("第几站", "Stop")}</span><input type="number" min={1} max={999} inputMode="numeric" value={stop} onChange={event => setStop(event.target.value)} /></label>
      <label className="food-field is-short"><span>{t("哪天", "Date")}</span><input type="date" value={visitedOn} onChange={event => setVisitedOn(event.target.value)} /></label>
    </div>}

    <div className="food-photos">
      {photos.map((photo, index) => <figure key={photo.key}>
        <Image unoptimized src={photo.url} alt={t(`第 ${index + 1} 张照片`, `Photo ${index + 1}`)} width={160} height={160} />
        {index === 0 && <figcaption>{t("封面", "Cover")}</figcaption>}
        <button type="button" className="window-x" aria-label={t("移除这张照片", "Remove this photo")} onClick={() => removePhoto(photo.key)}>×</button>
      </figure>)}
      {photos.length < limit && <button type="button" className="food-photo-add" onClick={() => file.current?.click()} disabled={busy === "photo"} aria-label={t(`添加照片，最多 ${limit} 张`, `Add photos, up to ${limit}`)}>{busy === "photo" ? "…" : "＋"}<small>{t("照片", "Photos")}<br />{photos.length} / {limit}</small></button>}
      <input ref={file} className="sr-only" type="file" multiple accept=".jpg,.jpeg,.png,.webp" tabIndex={-1} aria-hidden="true" onChange={event => { const list = event.target.files; addPhotos(list).finally(() => { if (file.current) file.current.value = ""; }); }} />
    </div>

    {!owner && <label className="food-field"><span>{t("署名", "Your name")}</span><input required maxLength={40} value={nickname} onChange={event => setNickname(event.target.value)} placeholder={t("你的昵称", "A nickname")} autoComplete="nickname" /></label>}
    {error && <p className="auth-error" role="alert">{error}</p>}
    <div className="food-form-actions">
      <button type="button" className="outline-button" onClick={onCancel} disabled={busy === "send"}>{t("取消", "Cancel")}</button>
      <button className="solid-button" disabled={busy !== null || !name.trim() || !draft}>{busy === "send" ? t("正在放上去…", "Adding…") : editing ? t("保存", "Save") : t("放到星球上", "Put it on the planet")}</button>
    </div>
  </form>;
}
