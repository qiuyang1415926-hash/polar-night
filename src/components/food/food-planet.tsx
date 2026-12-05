"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { useOwner } from "@/components/use-owner";
import { loadPlaces, nearestAtlas, placeName, type AtlasPlace } from "@/lib/atlas-data";
import { foodRoutes, type FoodSpot } from "@/lib/food";
import { translator } from "@/lib/i18n";
import { FoodForm, type DraftPlace } from "./food-form";
import { FoodMap, type MapAim } from "./food-map";
import { RouteStrip, SpotCard, SpotDetail, useMarked } from "./food-spot";

type Filter = "all" | "guests" | `route:${string}`;
type Load = { state: "loading" } | { state: "ready" } | { state: "error"; message: string; unready: boolean };

/**
 * 美食星球 (Food planet): every place to eat on one map. The blogger's routes are lines through their stops
 * in order; anyone can add a place of their own with a photo, and say 想吃 to any of them.
 */
export function FoodPlanet({ initialSpot = null }: { initialSpot?: string | null }) {
  const locale = useLocale(), t = translator(locale);
  const owner = useOwner();
  const [spots, setSpots] = useState<FoodSpot[]>([]), [load, setLoad] = useState<Load>({ state: "loading" });
  const [filter, setFilter] = useState<Filter>("all"), [active, setActive] = useState<string | null>(initialSpot);
  const [form, setForm] = useState<{ editing: FoodSpot | null } | null>(null), [draft, setDraft] = useState<DraftPlace | null>(null);
  const [aim, setAim] = useState<MapAim>({ n: 0, spots: [] }), [notice, setNotice] = useState("");
  const [marked, mark] = useMarked();
  const places = useRef<AtlasPlace[]>([]), framed = useRef(false), mapRef = useRef<HTMLDivElement>(null), formRef = useRef<HTMLDivElement>(null);
  useEffect(() => { loadPlaces().then(list => { places.current = list; }).catch(() => {}); }, []);

  // Visitors get the cached list; the signed-in blogger also sees what they have hidden.
  useEffect(() => {
    let alive = true;
    fetch(owner ? "/api/food?all=1" : "/api/food", { cache: "no-store" }).then(async response => {
      const data = await response.json().catch(() => ({})) as { spots?: FoodSpot[]; error?: string };
      if (!alive) return;
      if (!response.ok || !data.spots) { setLoad({ state: "error", message: data.error ?? "", unready: response.status === 503 }); return; }
      setSpots(data.spots); setLoad({ state: "ready" });
      // The first time, frame everything (or the shared spot up close).
      if (!framed.current) {
        framed.current = true;
        const shared = data.spots.find(spot => spot.id === initialSpot);
        setAim({ n: 0, spots: shared ? [shared] : data.spots.filter(spot => spot.status === "visible"), close: Boolean(shared) });
      }
    }).catch(() => { if (alive) setLoad({ state: "error", message: "", unready: false }); });
    return () => { alive = false; };
  }, [owner]); // eslint-disable-line react-hooks/exhaustive-deps -- initialSpot only matters on the first load

  const routes = useMemo(() => foodRoutes(spots), [spots]);
  const guests = spots.filter(spot => !spot.owner), loose = spots.filter(spot => spot.owner && !spot.route);
  const route = filter.startsWith("route:") ? routes.find(item => `route:${item.name}` === filter) ?? null : null;
  const shown = filter === "guests" ? guests : route ? route.spots : spots;
  const lines = filter === "guests" ? [] : route ? [route] : routes;
  const selected = spots.find(spot => spot.id === active) ?? null;
  const stopOf = (spot: FoodSpot) => { const home = routes.find(item => item.name === spot.route && spot.owner); const index = home?.spots.findIndex(item => item.id === spot.id) ?? -1; return home && index >= 0 ? { n: index + 1, hue: home.hue } : null; };
  const selectedStop = selected ? stopOf(selected) : null;
  const visible = spots.filter(spot => spot.status === "visible");

  function choose(next: Filter) {
    setFilter(next); setActive(null);
    const list = next === "guests" ? guests : next.startsWith("route:") ? routes.find(item => `route:${item.name}` === next)?.spots ?? [] : spots;
    setAim(current => ({ n: current.n + 1, spots: list.filter(spot => spot.status === "visible" || owner) }));
  }
  function open(spot: FoodSpot, fromList = false) {
    setActive(spot.id);
    if (fromList) { setAim(current => ({ n: current.n + 1, spots: [spot], close: true })); mapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }
  }
  /** The name of the town nearest a point, for a pin placed by tapping or by "I'm here". */
  const townAt = (latitude: number, longitude: number) => { const hit = places.current.length ? nearestAtlas(places.current, latitude, longitude, 60) : null; return hit ? placeName(hit, locale) : ""; };
  function place(latitude: number, longitude: number, name?: string) { setDraft({ latitude, longitude, place: name ?? townAt(latitude, longitude) }); }
  function startAdding() {
    setForm({ editing: null }); setDraft(null); setActive(null); setNotice("");
    setTimeout(() => (matchMedia("(max-width: 900px)").matches ? formRef.current : mapRef.current)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }
  function edit(spot: FoodSpot) { setForm({ editing: spot }); setDraft({ latitude: spot.latitude, longitude: spot.longitude, place: spot.place }); setNotice(""); }
  function done(spot: FoodSpot, created: boolean) {
    setSpots(current => current.some(item => item.id === spot.id) ? current.map(item => item.id === spot.id ? { ...spot, marks: item.marks } : item) : [...current, spot]);
    setForm(null); setDraft(null); setActive(spot.id);
    if (created && filter !== "all" && !(filter === "guests" && !spot.owner) && !(route && spot.route === route.name)) setFilter("all");
    setAim(current => ({ n: current.n + 1, spots: [spot], close: true }));
    setNotice(created ? t("放上星球了，谢谢你的推荐 ✨", "It’s on the planet now. Thank you ✨") : t("改好了。", "Saved."));
  }
  async function setStatus(spot: FoodSpot, status: "visible" | "hidden") {
    setNotice("");
    try {
      const response = await fetch(`/api/food/${spot.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }), cache: "no-store" });
      const data = await response.json() as { spot?: FoodSpot; error?: string };
      if (!response.ok || !data.spot) throw new Error(data.error);
      setSpots(current => current.map(item => item.id === spot.id ? { ...data.spot!, marks: item.marks } : item));
    } catch (failure) { setNotice((failure as Error).message || t("没有改成，请稍后再试。", "That didn’t work. Try again later.")); }
  }
  async function remove(spot: FoodSpot) {
    if (!confirm(t(`把「${spot.name}」连同照片一起删掉？删掉后不能恢复。`, `Delete “${spot.name}” and its photos? This can’t be undone.`))) return;
    try {
      const response = await fetch(`/api/food/${spot.id}`, { method: "DELETE", cache: "no-store" });
      if (!response.ok) throw new Error(((await response.json().catch(() => ({}))) as { error?: string }).error);
      setSpots(current => current.filter(item => item.id !== spot.id)); setActive(null);
    } catch (failure) { setNotice((failure as Error).message || t("没有删掉，请稍后再试。", "Couldn’t delete it. Try again later.")); }
  }
  const markSpot = (spot: FoodSpot) => (on: boolean, total: number) => { mark(spot.id, on); setSpots(current => current.map(item => item.id === spot.id ? { ...item, marks: total } : item)); };

  const counts = t(`${visible.length} 家店${routes.length ? ` · ${routes.length} 条线路` : ""}`, `${visible.length} place${visible.length === 1 ? "" : "s"}${routes.length ? ` · ${routes.length} route${routes.length === 1 ? "" : "s"}` : ""}`);
  return <section className="food-planet atlas" aria-labelledby="food-planet-title">
    <div className="section-heading atlas-heading food-heading">
      <div><h2 id="food-planet-title">{t("美食星球", "Food planet")}</h2><p className="atlas-sub">{load.state === "ready" ? counts : " "}</p></div>
      <button type="button" className="solid-button food-add" onClick={startAdding} aria-expanded={Boolean(form && !form.editing)}>{t("＋ 放一家店", "＋ Add a place")}</button>
    </div>

    {(routes.length > 0 || guests.length > 0) && <div className="food-filters" role="group" aria-label={t("看哪些店", "Which places")}>
      <button type="button" aria-pressed={filter === "all"} onClick={() => choose("all")}>{t("全部", "All")}</button>
      {routes.map(item => <button type="button" key={item.name} aria-pressed={filter === `route:${item.name}`} onClick={() => choose(`route:${item.name}`)} style={{ "--h": item.hue } as CSSProperties}><span className="food-route-dot" aria-hidden="true" />{item.name}</button>)}
      {guests.length > 0 && <button type="button" aria-pressed={filter === "guests"} onClick={() => choose("guests")}>{t("旅人推荐", "From visitors")} <small>{guests.filter(spot => spot.status === "visible").length}</small></button>}
    </div>}

    <div className={`food-layout${form ? " has-form" : ""}`}>
      <div ref={mapRef}>
        <FoodMap spots={shown} routes={lines} numbered={Boolean(route)} active={active} aim={aim} placing={Boolean(form)} draft={form ? draft : null}
          onSelect={id => { setActive(id); }} onPlace={(latitude, longitude) => place(latitude, longitude)} />
      </div>
      {form && <div ref={formRef}><FoodForm key={form.editing?.id ?? "new"} owner={owner} editing={form.editing} routes={routes.map(item => ({ name: item.name, size: item.spots.length }))} draft={draft}
        onDraft={place} onDone={done} onCancel={() => { setForm(null); setDraft(null); }} /></div>}
    </div>

    {notice && <p className="food-notice" role="status">{notice}</p>}
    {load.state === "loading" && <p className="quiet-note food-empty">{t("正在降落到美食星球…", "Landing on the food planet…")}</p>}
    {load.state === "error" && <p className="quiet-note food-empty">{load.unready ? owner && load.message ? load.message : t("美食星球还在准备中，过几天再来看看。", "The food planet is still being set up. Come back soon.") : t("暂时连不上美食星球，请稍后再来。", "The food planet can’t be reached right now. Please come back later.")}</p>}
    {load.state === "ready" && !spots.length && !form && <p className="quiet-note food-empty">{t("星球上还没有店。你吃过的哪一家，值得第一个放上来？", "No places yet. Which one you’ve loved deserves to be first?")}</p>}

    {selected && <SpotDetail key={selected.id} spot={selected} stop={selectedStop?.n} hue={selectedStop?.hue} owner={owner} marked={marked.has(selected.id)} onMark={markSpot(selected)}
      onClose={() => setActive(null)} onEdit={() => edit(selected)} onStatus={status => setStatus(selected, status)} onDelete={() => remove(selected)} />}

    {load.state === "ready" && spots.length > 0 && <div className="food-lists">
      {route ? <RouteStrip route={route} active={active} onOpen={spot => open(spot, true)} /> : filter === "all" && routes.map(item => <RouteStrip key={item.name} route={item} active={active} onOpen={spot => open(spot, true)} onPick={() => choose(`route:${item.name}`)} />)}
      {filter === "all" && loose.length > 0 && <section className="food-group"><h3>{routes.length ? t("其他吃过的", "More I’ve eaten") : t("吃过的", "Where I’ve eaten")}</h3><div className="food-grid">{[...loose].reverse().map(spot => <SpotCard key={spot.id} spot={spot} active={active === spot.id} onOpen={() => open(spot, true)} />)}</div></section>}
      {(filter === "all" || filter === "guests") && guests.length > 0 && <section className="food-group"><h3>{t("旅人推荐", "From visitors")}</h3><div className="food-grid">{[...guests].reverse().map(spot => <SpotCard key={spot.id} spot={spot} active={active === spot.id} onOpen={() => open(spot, true)} />)}</div></section>}
    </div>}
  </section>;
}
