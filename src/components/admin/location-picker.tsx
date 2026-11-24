"use client";
import { useMemo, useState } from "react";
import { projectLocation } from "@/lib/locations";
import { worldDots } from "@/lib/world-dots";
import { formatCoordinates, nearestPlace, searchPlaces, type GazetteerPlace } from "@/lib/gazetteer";

const W = 1000, H = 500;
const round = (value: number) => Math.round(value * 10000) / 10000;
const dotPath = worldDots.map(dot => `M${dot.x.toFixed(1)} ${dot.y.toFixed(1)}h0`).join("");

/**
 * Choose where a photo was taken: search a place by name, or click the dotted atlas (zoomed in
 * on the current point for a finer click). Nothing leaves the browser and no GPS is read.
 */
export function LocationPicker({ latitude, longitude, label, onChange }: { latitude: number | null; longitude: number | null; label: string; onChange: (latitude: number, longitude: number, label?: string) => void }) {
  const [query, setQuery] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const placed = latitude !== null && longitude !== null && !(latitude === 0 && longitude === 0);
  const point = placed ? projectLocation(latitude!, longitude!) : null;
  const results = useMemo(() => searchPlaces(query), [query]);
  const near = placed ? nearestPlace(latitude!, longitude!, 120) : null;
  // Zoomed in, the view is a quarter of the world's width centred on the point.
  const view = zoomed && point ? { w: W / 4, x: Math.min(W - W / 4, Math.max(0, point.x - W / 8)), y: Math.min(H - H / 4, Math.max(0, point.y - H / 8)) } : { w: W, x: 0, y: 0 };
  function pick(place: GazetteerPlace) { onChange(place.lat, place.lon, place.zh); setQuery(""); setHighlight(0); setZoomed(true); }
  return <div className="location-picker">
    <div className="location-search">
      <label className="search-field"><span className="sr-only">搜索地点</span><input type="search" value={query} placeholder="搜索城市或名胜，如：京都、Reykjavík、敦煌…" role="combobox" aria-expanded={results.length > 0} aria-controls="location-results" aria-autocomplete="list"
        onChange={event => { setQuery(event.target.value); setHighlight(0); }}
        onKeyDown={event => { if (!results.length) return; if (event.key === "ArrowDown") { event.preventDefault(); setHighlight(value => (value + 1) % results.length); } if (event.key === "ArrowUp") { event.preventDefault(); setHighlight(value => (value - 1 + results.length) % results.length); } if (event.key === "Enter") { event.preventDefault(); pick(results[highlight]); } if (event.key === "Escape") setQuery(""); }} /></label>
      {results.length > 0 && <ul id="location-results" className="location-results" role="listbox">{results.map((place, index) => <li key={place.id} role="option" aria-selected={index === highlight}><button type="button" onMouseEnter={() => setHighlight(index)} onClick={() => pick(place)}><strong>{place.zh}</strong><span>{place.en}{place.country ? ` · ${place.country}` : ""}</span><small>{place.note}</small></button></li>)}</ul>}
      {query.trim() && !results.length && <p className="quiet-note">内置地名中没有找到，可以直接在地图上点选，再写下地点名称。</p>}
    </div>
    <div className="location-map">
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.w / 2}`} role="img" aria-label="点击世界点阵地图选取地点" onClick={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = view.x + (event.clientX - rect.left) / rect.width * view.w, y = view.y + (event.clientY - rect.top) / rect.height * view.w / 2;
        onChange(round(90 - y / H * 180), round(x / W * 360 - 180));
      }}>
        <rect width={W} height={H} className="location-sea" />
        {[-60, -30, 0, 30, 60].map(lat => <line key={lat} x1="0" x2={W} y1={(90 - lat) / 180 * H} y2={(90 - lat) / 180 * H} className="location-grid" vectorEffect="non-scaling-stroke" />)}
        {[-120, -60, 0, 60, 120].map(lon => <line key={lon} y1="0" y2={H} x1={(lon + 180) / 360 * W} x2={(lon + 180) / 360 * W} className="location-grid" vectorEffect="non-scaling-stroke" />)}
        <path d={dotPath} className="location-dots" strokeWidth={3.3 * Math.sqrt(view.w / W)} />
        {point && <g className="location-point" transform={`translate(${point.x} ${point.y}) scale(${view.w / W})`}><circle r="16" className="location-halo" /><circle r="6" /></g>}
      </svg>
      <div className="location-map-bar">
        <span>{placed ? formatCoordinates(latitude!, longitude!) : "尚未选择地点"}</span>
        {point && <button type="button" className="text-link" onClick={() => setZoomed(value => !value)}>{zoomed ? "看全图" : "放大这一带"}</button>}
      </div>
    </div>
    {near && near.zh !== label && <p className="location-near">靠近<strong>{near.zh}</strong>{near.km >= 1 ? `（约 ${Math.round(near.km)} km）` : ""}<button type="button" className="text-link" onClick={() => onChange(latitude!, longitude!, near.zh)}>用作地点名称</button></p>}
    <small>搜索或点选大致位置，也可以在下方填写精确经纬度。不读取照片中的 GPS 信息。</small>
  </div>;
}
