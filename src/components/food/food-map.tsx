"use client";
import Image from "next/image";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { AtlasLabels, AtlasPaths, dotOpacity, useAtlasDetail } from "@/components/media/atlas-detail";
import { H, W, useAtlasView } from "@/components/media/use-atlas-view";
import { coverUrl, fitView, formatKm, kindMark, project, scaleBar, smoothPath, type FoodRoute, type FoodSpot } from "@/lib/food";
import { translator } from "@/lib/i18n";
import { worldDots } from "@/lib/world-dots";

/** About 700 m across: close enough to tell one end of a street from the other. */
export const FOOD_MIN_W = .02;
/** How close the map comes to a chosen spot (about 1.8 km across), around a lone spot, and the narrowest view that frames several. */
const CLOSE_W = .05, SPOT_W = .14, FIT_MIN_W = .1;
const dotPath = worldDots.map(dot => `M${dot.x.toFixed(1)} ${dot.y.toFixed(1)}h0`).join("");
type Pin = { id: string; x: number; y: number; spots: FoodSpot[] };
export type Draft = { latitude: number; longitude: number } | null;
/** A request to move the map: frame these spots, or go close to one. `n` makes each request new. */
export type MapAim = { n: number; spots: FoodSpot[]; close?: boolean };
const routeColor = (hue: number) => ({ "--h": hue } as CSSProperties);

/** Faint lines of latitude and longitude at a round spacing for the zoom, so a close view still has a sense of place. */
function graticule(view: { x: number; y: number; w: number }, ratio: number) {
  const step = 10 ** Math.floor(Math.log10(view.w / 3)), h = view.w * ratio, lines: string[] = [];
  for (let x = Math.ceil(view.x / step) * step; x < view.x + view.w; x += step) lines.push(`M${x} ${view.y}V${view.y + h}`);
  for (let y = Math.ceil(view.y / step) * step; y < view.y + h; y += step) lines.push(`M${view.x} ${y}H${view.x + view.w}`);
  return lines.join("");
}

/**
 * The food planet's map: the site's dotted atlas, zoomable down to a street. Each route is a smooth
 * line through its stops in order; spots close together gather into one bubble until the map comes
 * closer. While a spot is being placed, a tap on the map puts the new pin there.
 */
export function FoodMap({ spots, routes, numbered, active, aim, placing, draft, onSelect, onPlace }: {
  spots: FoodSpot[]; routes: FoodRoute[]; numbered: boolean; active: string | null; aim: MapAim;
  placing: boolean; draft: Draft; onSelect: (id: string | null) => void; onPlace: (latitude: number, longitude: number) => void;
}) {
  const locale = useLocale(), t = translator(locale);
  const atlas = useAtlasView({ minW: FOOD_MIN_W, onTap: placing ? onPlace : undefined }), { view, width, ratio, box } = atlas;
  const detail = useAtlasDetail(view.w);
  const [motion, setMotion] = useState(false);
  useEffect(() => { const query = matchMedia("(prefers-reduced-motion: no-preference)"); const sync = () => setMotion(query.matches); sync(); query.addEventListener("change", sync); return () => query.removeEventListener("change", sync); }, []);

  // Each new aim flies the map: a whole route or selection framed, or one spot up close.
  useEffect(() => {
    const points = aim.spots.map(spot => project(spot.latitude, spot.longitude));
    if (aim.close && points.length === 1) atlas.flyTo(atlas.around(points[0].x, points[0].y, Math.min(CLOSE_W, Math.max(FOOD_MIN_W, view.w))), 900);
    else atlas.flyTo(points.length ? fitView(points, atlas.currentRatio(), points.length === 1 ? SPOT_W * 2 : FIT_MIN_W) : { x: 0, y: 0, w: W }, aim.n ? 900 : 1);
  }, [aim]); // eslint-disable-line react-hooks/exhaustive-deps -- only a new aim moves the map
  // A place chosen from the search or from "I'm here" brings the map to it.
  useEffect(() => {
    if (!draft) return;
    const point = project(draft.latitude, draft.longitude);
    const inside = point.x > view.x && point.x < view.x + view.w && point.y > view.y && point.y < view.y + view.w * ratio;
    if (!inside || view.w > 4) atlas.flyTo(atlas.around(point.x, point.y, Math.min(view.w, 1.2)), 800);
  }, [draft?.latitude, draft?.longitude]); // eslint-disable-line react-hooks/exhaustive-deps -- follow the draft pin, not every pan

  // Spots closer than a pin's width at this zoom share one bubble; a route's numbered stops may sit closer before they merge.
  const scale = width / view.w;
  const pins = useMemo(() => {
    const radius = (numbered ? 15 : 26) / scale, list: Pin[] = [];
    for (const spot of spots) {
      const point = project(spot.latitude, spot.longitude);
      const near = list.find(pin => Math.hypot(pin.x - point.x, pin.y - point.y) < radius);
      if (near) { near.spots.push(spot); const n = near.spots.length; near.x += (point.x - near.x) / n; near.y += (point.y - near.y) / n; }
      else list.push({ id: spot.id, x: point.x, y: point.y, spots: [spot] });
    }
    return list;
  }, [spots, scale, numbered]);
  const lines = useMemo(() => routes.filter(route => route.spots.length > 1).map(route => ({ route, d: smoothPath(route.spots.map(spot => project(spot.latitude, spot.longitude))) })), [routes]);
  const stopOf = useMemo(() => { const map = new Map<string, { n: number; hue: number }>(); for (const route of routes) route.spots.forEach((spot, index) => map.set(spot.id, { n: index + 1, hue: route.hue })); return map; }, [routes]);
  const hueOf = (spot: FoodSpot) => stopOf.get(spot.id)?.hue;
  const zoomed = view.w < W - 1, close = view.w < 30;
  const centre = { latitude: 90 - (view.y + view.w * ratio / 2) / H * 180 };
  const bar = close ? scaleBar(view.w, width, centre.latitude) : null;
  const draftPoint = draft ? project(draft.latitude, draft.longitude) : null;

  function openPin(pin: Pin) {
    if (pin.spots.length === 1) { onSelect(active === pin.spots[0].id ? null : pin.spots[0].id); return; }
    // A bubble opens by flying in until its spots part; at the closest zoom it picks the first.
    if (view.w <= FOOD_MIN_W * 1.05) { onSelect(pin.spots[0].id); return; }
    const points = pin.spots.map(spot => project(spot.latitude, spot.longitude));
    atlas.flyTo(fitView(points, ratio, FOOD_MIN_W, view.w * .6), 800);
  }

  return <div className="food-map">
    <div ref={box} className={`atlas-stage food-stage${zoomed ? " is-zoomed" : ""}${placing ? " is-placing" : ""}`} data-lenis-prevent {...atlas.handlers}>
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.w * ratio}`} role="img" aria-label={t("美食地图：每家店的位置与吃过的线路", "Food map: where each place is and the routes between them")} preserveAspectRatio="xMidYMid meet">
        <rect x={-W} y={-H} width={W * 3} height={H * 3} className="atlas-sea" />
        {!close && [-60, -30, 0, 30, 60].map(lat => <line key={lat} x1="0" x2={W} y1={(90 - lat) / 180 * H} y2={(90 - lat) / 180 * H} className={lat === 0 ? "atlas-equator" : "atlas-grid"} vectorEffect="non-scaling-stroke" />)}
        {close && <path d={graticule(view, ratio)} className="food-graticule" vectorEffect="non-scaling-stroke" />}
        <AtlasPaths layers={detail.layers} w={view.w} />
        <path d={dotPath} className="atlas-dots" strokeWidth={3.3 * Math.sqrt(view.w / W)} style={{ opacity: dotOpacity(view.w) }} />
        {lines.map(({ route, d }) => <g key={route.name} style={routeColor(route.hue)} className="food-route">
          <path d={d} className="food-route-glow" vectorEffect="non-scaling-stroke" />
          <path d={d} className="food-route-line" vectorEffect="non-scaling-stroke" />
          {/* A small traveller walks each route in order, so its direction reads at a glance. */}
          {motion && numbered && <circle r={3.2 / scale} className="food-route-walker"><animateMotion dur={`${Math.min(14, 4 + route.spots.length * 1.4)}s`} repeatCount="indefinite" path={d} rotate="auto" /></circle>}
        </g>)}
      </svg>
      <AtlasLabels places={detail.places} view={view} width={width} locale={locale} ratio={ratio} />
      {pins.map((pin, index) => {
        const first = pin.spots[0], many = pin.spots.length > 1, stop = !many ? stopOf.get(first.id) : undefined, hue = hueOf(first), cover = coverUrl(first);
        const label = many ? t(`${pin.spots.length} 家店：${pin.spots.map(spot => spot.name).join("、")}`, `${pin.spots.length} places: ${pin.spots.map(spot => spot.name).join(", ")}`) : `${first.name}${first.dish ? ` · ${first.dish}` : ""}`;
        return <button key={pin.id} type="button" aria-label={label}
          className={`food-pin${many ? " is-cluster" : ""}${!first.owner && !many ? " is-guest" : ""}${!many && active === first.id ? " is-active" : ""}${!many && first.status === "hidden" ? " is-hidden" : ""}${hue !== undefined ? " is-route" : ""}`}
          style={{ ...atlas.position(pin.x, pin.y), ...(hue !== undefined ? routeColor(hue) : {}), "--i": index } as CSSProperties}
          onClick={() => openPin(pin)}>
          <span className="food-pin-face" aria-hidden="true">{many ? <>{[...new Set(pin.spots.map(spot => kindMark(spot.kind)))].slice(0, 3).map(mark => <i key={mark}>{mark}</i>)}<b>{pin.spots.length}</b></> : kindMark(first.kind)}</span>
          {numbered && stop && <span className="food-pin-stop" aria-hidden="true">{stop.n}</span>}
          {!many && <span className="atlas-card food-card-peek" aria-hidden="true">
            {cover && <span className="atlas-card-images"><Image unoptimized src={cover} alt="" width={120} height={90} /></span>}
            <strong>{first.name}</strong><small>{[first.dish, first.place].filter(Boolean).join(" · ") || (first.owner ? "" : first.by)}</small>
          </span>}
        </button>;
      })}
      {draftPoint && <span className="food-draft-pin" style={atlas.position(draftPoint.x, draftPoint.y)} aria-hidden="true"><span>📍</span></span>}
      {placing && <p className="food-stage-hint" aria-live="polite">{draft ? t("可以继续点地图，把图钉挪到店门口", "Tap again to move the pin to the door") : t("点一下地图，把图钉放在店的位置", "Tap the map where the place is")}</p>}
      {bar && <span className="food-scale" aria-hidden="true"><i style={{ width: bar.pixels }} />{formatKm(bar.km, locale)}</span>}
      <div className="food-zoom">
        <button type="button" aria-label={t("缩小地图", "Zoom out")} disabled={!zoomed} onClick={() => atlas.zoomCenter(2)}>−</button>
        <button type="button" aria-label={t("放大地图", "Zoom in")} disabled={view.w <= FOOD_MIN_W * 1.05} onClick={() => atlas.zoomCenter(1 / 2)}>＋</button>
      </div>
    </div>
  </div>;
}
