"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { layoutLabels, loadCities, loadCounties, loadPlaces, loadWorld, type AtlasLayers, type AtlasPlace, type View } from "@/lib/atlas-data";

/** Below these view widths (of 1000 units for the whole world) the finer layers load and show. */
export const CITY_ZOOM = 320, COUNTY_ZOOM = 70;
const fade = (w: number, from: number, to: number) => Math.min(1, Math.max(0, (from - w) / (from - to)));

/** Loads each detail layer the first time the view comes close enough to need it. */
export function useAtlasDetail(w: number) {
  const [layers, setLayers] = useState<AtlasLayers>({});
  const [places, setPlaces] = useState<AtlasPlace[]>([]);
  const needCities = w < CITY_ZOOM, needCounties = w < COUNTY_ZOOM;
  useEffect(() => { loadWorld().then(world => setLayers(current => ({ ...current, world }))).catch(() => {}); loadPlaces().then(setPlaces).catch(() => {}); }, []);
  useEffect(() => { if (needCities) loadCities().then(cities => setLayers(current => ({ ...current, cities }))).catch(() => {}); }, [needCities]);
  useEffect(() => { if (needCounties) loadCounties().then(counties => setLayers(current => ({ ...current, counties }))).catch(() => {}); }, [needCounties]);
  return { layers, places };
}

/** Land, borders and China's city and county outlines, drawn inside the map's <svg>. */
export function AtlasPaths({ layers, w }: { layers: AtlasLayers; w: number }) {
  const { world, cities, counties } = layers;
  const land = fade(w, 700, 260);
  if (!world) return null;
  return <g className="atlas-detail" style={{ "--land": land } as CSSProperties}>
    <path d={world.land} className="atlas-land" />
    <path d={world.countries} className="atlas-border is-country" vectorEffect="non-scaling-stroke" />
    <path d={world.china} className="atlas-border is-country is-province" vectorEffect="non-scaling-stroke" />
    <path d={world.nineDash} className="atlas-border is-dash" vectorEffect="non-scaling-stroke" />
    {w < 600 && <path d={world.states} className="atlas-border is-state" vectorEffect="non-scaling-stroke" style={{ opacity: fade(w, 600, 400) }} />}
    {cities && w < CITY_ZOOM && <path d={cities} className="atlas-border is-city" vectorEffect="non-scaling-stroke" style={{ opacity: fade(w, CITY_ZOOM, CITY_ZOOM * .6) }} />}
    {counties && w < COUNTY_ZOOM && <path d={counties} className="atlas-border is-county" vectorEffect="non-scaling-stroke" style={{ opacity: fade(w, COUNTY_ZOOM, COUNTY_ZOOM * .6) }} />}
  </g>;
}

/** Place names that fit in the view without overlapping; positioned over the <svg> in percent. */
export function AtlasLabels({ places, view, width, locale, ratio = .5 }: { places: AtlasPlace[]; view: View; width: number; locale: string; ratio?: number }) {
  const labels = useMemo(() => layoutLabels(places, view, width, locale, 70, ratio), [places, view, width, locale, ratio]);
  return <>{labels.map(({ place, x, y, name }) => <span key={place.key} className={`atlas-label${place.weight >= 6 ? " is-major" : ""}`} aria-hidden="true"
    style={{ left: `${(x - view.x) / view.w * 100}%`, top: `${(y - view.y) / (view.w * ratio) * 100}%` }}>{name}</span>)}</>;
}

/** How visible the 2° dot grid stays: it gives way to the drawn land as the view closes in. */
export const dotOpacity = (w: number) => 1 - fade(w, 520, 200);
