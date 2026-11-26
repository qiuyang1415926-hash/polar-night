"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { projectLocation } from "@/lib/locations";
import { worldDots } from "@/lib/world-dots";
import { formatCoordinates, searchPlaces } from "@/lib/gazetteer";
import { nearestAtlas, placeName, searchAtlas, type View } from "@/lib/atlas-data";
import { AtlasLabels, AtlasPaths, dotOpacity, useAtlasDetail } from "@/components/media/atlas-detail";

const W = 1000, H = 500, MIN_W = 4, PLACE_W = 24;
const round = (value: number) => Math.round(value * 10000) / 10000;
const dotPath = worldDots.map(dot => `M${dot.x.toFixed(1)} ${dot.y.toFixed(1)}h0`).join("");
const clampView = (view: View): View => { const w = Math.min(W, Math.max(MIN_W, view.w)); return { w, x: Math.min(W - w, Math.max(0, view.x)), y: Math.min(H - w / 2, Math.max(0, view.y)) }; };
const around = (latitude: number, longitude: number, w: number) => { const point = projectLocation(latitude, longitude); return clampView({ w, x: point.x - w / 2, y: point.y - w / 4 }); };

type Result = { key: string; name: string; detail: string; note?: string; latitude: number; longitude: number };

/**
 * Choose where a photo was taken: search any city or county by name, or click the map (zoom in
 * for a finer click). The coordinates and the place name fill in by themselves; nothing leaves
 * the browser and no GPS is read.
 */
export function LocationPicker({ latitude, longitude, label, onChange }: { latitude: number | null; longitude: number | null; label: string; onChange: (latitude: number, longitude: number, label?: string) => void }) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const placed = latitude !== null && longitude !== null && !(latitude === 0 && longitude === 0);
  const [view, setView] = useState<View>(() => placed ? around(latitude!, longitude!, PLACE_W * 2) : { x: 0, y: 0, w: W });
  const [width, setWidth] = useState(800);
  const stage = useRef<HTMLDivElement>(null), autoLabel = useRef<string | null>(null);
  const { layers, places } = useAtlasDetail(view.w);
  const point = placed ? projectLocation(latitude!, longitude!) : null;

  useEffect(() => {
    const node = stage.current; if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth)); observer.observe(node);
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      setView(current => zoomAt(current, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height, Math.exp(event.deltaY * .003)));
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => { observer.disconnect(); node.removeEventListener("wheel", wheel); };
  }, []);

  // Curated places (with their older names, like 长安) first, then every city, county and town.
  const results = useMemo<Result[]>(() => {
    if (!query.trim()) return [];
    const curated = searchPlaces(query, 4).map(place => ({ key: place.id, name: place.zh, detail: `${place.en} · ${place.country}`, note: place.note, latitude: place.lat, longitude: place.lon }));
    const more = searchAtlas(places, query, 10)
      .filter(place => !curated.some(entry => Math.abs(entry.latitude - place.lat) < .15 && Math.abs(entry.longitude - place.lon) < .15))
      .map(place => ({ key: place.key, name: placeName(place, "zh"), detail: [place.zh && place.en, place.region].filter(Boolean).join(" · "), latitude: place.lat, longitude: place.lon }));
    return [...curated, ...more].slice(0, 9);
  }, [query, places]);
  const near = placed && places.length ? nearestAtlas(places, latitude!, longitude!, 60) : null;
  const nearName = near ? placeName(near, "zh") : "";

  /** Sets the name too, unless the name was typed by hand. */
  function place(nextLatitude: number, nextLongitude: number, name?: string) {
    const ownName = label && label !== autoLabel.current;
    if (name && !ownName) autoLabel.current = name;
    onChange(round(nextLatitude), round(nextLongitude), name && !ownName ? name : undefined);
  }
  function pick(result: Result) {
    // Choosing a place by name always names it, even over a name typed by hand.
    autoLabel.current = result.name; onChange(round(result.latitude), round(result.longitude), result.name);
    setQuery(""); setHighlight(0); setView(around(result.latitude, result.longitude, PLACE_W));
  }
  const zoomBy = (factor: number) => setView(current => zoomAt(current, .5, .5, factor));

  return <div className="location-picker">
    <div className="location-search">
      <label className="search-field"><span className="sr-only">搜索地点</span><input type="search" value={query} placeholder="搜索任意城市或区县，如：婺源、Seattle、京都…" role="combobox" aria-expanded={results.length > 0} aria-controls="location-results" aria-autocomplete="list"
        onChange={event => { setQuery(event.target.value); setHighlight(0); }}
        onKeyDown={event => { if (!results.length) return; if (event.key === "ArrowDown") { event.preventDefault(); setHighlight(value => (value + 1) % results.length); } if (event.key === "ArrowUp") { event.preventDefault(); setHighlight(value => (value - 1 + results.length) % results.length); } if (event.key === "Enter") { event.preventDefault(); pick(results[highlight]); } if (event.key === "Escape") setQuery(""); }} /></label>
      {results.length > 0 && <ul id="location-results" className="location-results" role="listbox">{results.map((result, index) => <li key={result.key} role="option" aria-selected={index === highlight}><button type="button" onMouseEnter={() => setHighlight(index)} onClick={() => pick(result)}><strong>{result.name}</strong><span>{result.detail}</span>{result.note && <small>{result.note}</small>}</button></li>)}</ul>}
      {query.trim() && !results.length && <p className="quiet-note">{places.length ? "没有找到这个地名，可以直接在地图上点选。" : "正在载入地名…"}</p>}
    </div>
    <div className="location-map">
      <div ref={stage} className="location-stage">
        <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.w / 2}`} role="img" aria-label="点击地图选取地点" onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = view.x + (event.clientX - rect.left) / rect.width * view.w, y = view.y + (event.clientY - rect.top) / rect.height * view.w / 2;
          const lat = 90 - y / H * 180, lon = x / W * 360 - 180, hit = places.length ? nearestAtlas(places, lat, lon, 60) : null;
          place(lat, lon, hit ? placeName(hit, "zh") : undefined);
        }} onDoubleClick={event => { const rect = event.currentTarget.getBoundingClientRect(); setView(current => zoomAt(current, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height, .5)); }}>
          <rect width={W} height={H} className="location-sea" />
          {[-60, -30, 0, 30, 60].map(lat => <line key={lat} x1="0" x2={W} y1={(90 - lat) / 180 * H} y2={(90 - lat) / 180 * H} className="location-grid" vectorEffect="non-scaling-stroke" />)}
          <AtlasPaths layers={layers} w={view.w} />
          <path d={dotPath} className="location-dots" strokeWidth={3.3 * Math.sqrt(view.w / W)} style={{ opacity: dotOpacity(view.w) }} />
          {point && <g className="location-point" transform={`translate(${point.x} ${point.y}) scale(${view.w / W})`}><circle r="16" className="location-halo" /><circle r="6" /></g>}
        </svg>
        <AtlasLabels places={places} view={view} width={width} locale="zh" />
      </div>
      <div className="location-map-bar">
        <span>{placed ? <>{formatCoordinates(latitude!, longitude!)}{nearName && <> · 靠近 {nearName}</>}</> : "尚未选择地点"}</span>
        <span className="location-zoom">
          <button type="button" aria-label="缩小" disabled={view.w >= W} onClick={() => zoomBy(2)}>−</button>
          <button type="button" aria-label="放大" disabled={view.w <= MIN_W} onClick={() => zoomBy(.5)}>＋</button>
          {point && <button type="button" onClick={() => setView(around(latitude!, longitude!, PLACE_W))}>回到这里</button>}
          <button type="button" disabled={view.w >= W} onClick={() => setView({ x: 0, y: 0, w: W })}>全图</button>
        </span>
      </div>
    </div>
    {near && nearName !== label && <p className="location-near">靠近<strong>{nearName}</strong>{near.km >= 1 ? `（约 ${Math.round(near.km)} km）` : ""}<button type="button" className="text-link" onClick={() => { autoLabel.current = nearName; onChange(latitude!, longitude!, nearName); }}>用作地点名称</button></p>}
    <small>搜索或在地图上点选，经纬度和地点名称会自动填好；放大地图可以点得更准（双击或 ⌘/Ctrl + 滚轮放大）。不读取照片中的 GPS 信息。</small>
  </div>;
}

/** Zoom by `factor` about a point given as fractions of the map's width and height. */
function zoomAt(current: View, fx: number, fy: number, factor: number): View {
  const w = Math.min(W, Math.max(MIN_W, current.w * factor)), px = current.x + fx * current.w, py = current.y + fy * current.w / 2;
  return clampView({ w, x: px - fx * w, y: py - fy * w / 2 });
}
