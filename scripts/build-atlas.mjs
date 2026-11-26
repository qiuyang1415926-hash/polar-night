#!/usr/bin/env node
/**
 * Builds the memory map's detail layers into public/atlas/ from public-domain and open data:
 *   - Natural Earth 1:50m land, land boundaries (China's point of view) and US state lines,
 *     plus 1:10m populated places for the rest of the world;
 *   - DataV (Aliyun) China boundaries: provinces, prefecture-level cities, counties and districts;
 *   - US Census 2023 gazetteer of places with the 2023 population estimates (incorporated places).
 *
 * Usage: node scripts/build-atlas.mjs <raw-dir>
 * The raw directory holds the downloads listed in docs/atlas-data.md.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const raw = process.argv[2];
if (!raw) { console.error("usage: node scripts/build-atlas.mjs <raw-dir>"); process.exit(1); }
const out = new URL("../public/atlas/", import.meta.url);
mkdirSync(out, { recursive: true });
const json = file => JSON.parse(readFileSync(join(raw, file), "utf8"));

// Same equirectangular projection as src/lib/locations.ts: 1000 × 500 units.
const px = lon => (lon + 180) / 360 * 1000, py = lat => (90 - lat) / 180 * 500;
const r2 = n => Math.round(n * 100) / 100;

/** Douglas–Peucker in projected units. */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); const [ax, ay] = points[a], [bx, by] = points[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    let max = 0, index = -1;
    // A closed ring starts and ends on the same point: measure from that point instead.
    for (let i = a + 1; i < b; i++) { const d = len ? Math.abs((points[i][0] - ax) * dy - (points[i][1] - ay) * dx) / len : Math.hypot(points[i][0] - ax, points[i][1] - ay); if (d > max) { max = d; index = i; } }
    if (max > tolerance) { keep[index] = 1; stack.push([a, index], [index, b]); }
  }
  return points.filter((_, i) => keep[i]);
}
/** One ring or line as SVG path data; rings that collapse below `minSpan` are dropped. */
function pathOf(coords, tolerance, closed, minSpan = 0) {
  let points = coords.map(([lon, lat]) => [px(lon), py(lat)]);
  if (minSpan) { const xs = points.map(p => p[0]), ys = points.map(p => p[1]); if (Math.max(...xs) - Math.min(...xs) < minSpan && Math.max(...ys) - Math.min(...ys) < minSpan) return ""; }
  points = simplify(points, tolerance).map(([x, y]) => [r2(x), r2(y)]);
  points = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
  if (points.length < (closed ? 3 : 2)) return "";
  // Relative coordinates after the first point keep the files small.
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) d += `l${r2(points[i][0] - points[i - 1][0])} ${r2(points[i][1] - points[i - 1][1])}`;
  return closed ? d + "z" : d;
}
const rings = geometry => geometry.type === "Polygon" ? geometry.coordinates : geometry.type === "MultiPolygon" ? geometry.coordinates.flat() : [];
const lines = geometry => geometry.type === "LineString" ? [geometry.coordinates] : geometry.type === "MultiLineString" ? geometry.coordinates : [];

// ---- China (DataV) ----
const country = json("cn/100000_full.json");
const provinces = country.features.filter(f => f.properties.level === "province");
const provinceFiles = Object.fromEntries(readdirSync(join(raw, "cn")).filter(f => f !== "100000_full.json").map(f => [f.split("_")[0], json(join("cn", f))]));
const cityFiles = Object.fromEntries(readdirSync(join(raw, "cnc")).map(f => [f.split("_")[0], json(join("cnc", f))]));

/** Point in any of a set of rings (even–odd), for telling which Natural Earth lines lie along China. */
const chinaRings = provinces.flatMap(f => rings(f.geometry));
const chinaBox = chinaRings.flat().reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [180, 90, -180, -90]);
function inChina(lon, lat, pad = 0.15) {
  if (lon < chinaBox[0] - pad || lon > chinaBox[2] + pad || lat < chinaBox[1] - pad || lat > chinaBox[3] + pad) return false;
  for (const [dx, dy] of [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]]) {
    const x = lon + dx, y = lat + dy; let inside = false;
    for (const ring of chinaRings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

const geo = {};
const join_ = parts => parts.filter(Boolean).join("");
geo.land = join_(json("ne_50m_land.geojson").features.flatMap(f => rings(f.geometry).map(ring => pathOf(ring, 0.03, true, 0.15))));
// Land borders as China recognises them; the stretches along China itself come from DataV below.
geo.countries = join_(json("ne_50m_admin_0_boundary_lines_land.geojson").features
  .filter(f => !/unrecognized/i.test(f.properties.FCLASS_CN ?? ""))
  .flatMap(f => lines(f.geometry).filter(line => line.filter(([lon, lat]) => inChina(lon, lat)).length / line.length < 0.2).map(line => pathOf(line, 0.03, false))));
geo.china = join_(provinces.flatMap(f => rings(f.geometry).map(ring => pathOf(ring, 0.02, true, 0.05))));
geo.states = join_(json("ne_50m_admin_1_states_provinces_lines.geojson").features
  .filter(f => (f.properties.ADM0_NAME ?? f.properties.adm0_name) !== "China")
  .flatMap(f => lines(f.geometry).map(line => pathOf(line, 0.02, false))));
geo.cities = join_(Object.values(provinceFiles).flatMap(file => file.features.filter(f => f.geometry).flatMap(f => rings(f.geometry).map(ring => pathOf(ring, 0.02, true, 0.04)))));
geo.counties = join_(Object.values(cityFiles).flatMap(file => file.features.filter(f => f.geometry).flatMap(f => rings(f.geometry).map(ring => pathOf(ring, 0.016, true, 0.03)))));
const dash = feature => feature.properties.adchar === "JD";
geo.nineDash = join_(country.features.filter(dash).flatMap(f => [...rings(f.geometry), ...lines(f.geometry)].map(line => pathOf(line, 0.02, false))));

// ---- Places ----
// Each place: [zh, en, lat, lon, importance, region, regionEn?]; a two-letter region is a US state. Importance (≈ log10 of population) decides
// which labels win when they would overlap, and from which zoom a label may appear.
const places = [];
const short = name => name.length > 2 ? name.replace(/(市|地区|特别行政区)$/, "") : name;
const r4 = n => Math.round(n * 1000) / 1000;
const capitals = new Set();
for (const p of provinces) {
  const cap = provinceFiles[p.properties.adcode]?.features.find(f => f.properties.level === "city" || f.properties.level === "district");
  if (cap) capitals.add(cap.properties.adcode);
}
const municipalities = new Set([110000, 120000, 310000, 500000, 810000, 820000]);
for (const p of provinces) {
  const { adcode, name, center } = p.properties;
  if (municipalities.has(adcode)) places.push([short(name), null, r4(center[1]), r4(center[0]), 7.2, "中国"]);
  else if (adcode === 710000) places.push(["台北", "Taipei", 25.033, 121.5654, 6.8, "中国台湾"]);
}
for (const [code, file] of Object.entries(provinceFiles)) {
  const province = provinces.find(p => String(p.properties.adcode) === code).properties.name;
  for (const f of file.features) {
    const { adcode, name, center, level } = f.properties; if (!center) continue;
    const municipal = municipalities.has(Number(code));
    places.push([municipal ? name : short(name), null, r4(center[1]), r4(center[0]), municipal ? 4.6 : capitals.has(adcode) ? 6.6 : level === "city" ? 6 : 4.6, short(province)]);
  }
}
for (const file of Object.values(cityFiles)) for (const f of file.features) {
  const { name, center, parent } = f.properties; if (!center) continue;
  let city = ""; for (const pf of Object.values(provinceFiles)) { const hit = pf.features.find(x => x.properties.adcode === parent?.adcode); if (hit) { city = short(hit.properties.name); break; } }
  // Districts sit inside their city and rarely need a label; county-level cities and counties do.
  places.push([name, null, r4(center[1]), r4(center[0]), /区$/.test(name) ? 3.6 : /市$/.test(name) ? 4.4 : 4.1, city]);
}
// Natural Earth populated places: English names everywhere, Chinese names for most of them.
const countryZh = Object.fromEntries(json("ne_50m_admin_0_countries.geojson").features.map(f => [f.properties.ADM0_A3, f.properties.NAME_ZH]));
const ne = json("ne_10m_populated_places.geojson").features.map(f => f.properties);
const neUS = ne.filter(p => p.ADM0_A3 === "USA");
const zhName = p => p.NAME_ZH ? p.NAME_ZH.replace(/市$/, "") : null;
for (const p of ne) {
  // China and the US come from fuller sources; Taipei is already listed with the provinces.
  if (["CHN", "HKG", "MAC", "USA"].includes(p.ADM0_A3) || (p.ADM0_A3 === "TWN" && p.NAME === "Taipei")) continue;
  const taiwan = p.ADM0_A3 === "TWN", capital = /^Admin-0 capital/.test(p.FEATURECLA);
  places.push([zhName(p), p.NAME, r4(p.LATITUDE), r4(p.LONGITUDE), Math.log10(Math.max(1000, p.POP_MAX || 1000)) + (capital ? .4 : 0), taiwan ? "中国台湾" : countryZh[p.ADM0_A3] ?? p.ADM0NAME, taiwan ? "Taiwan, China" : p.ADM0NAME]);
}
// US Census: every incorporated place, with its 2023 population.
const pop = new Map();
for (const line of readFileSync(join(raw, "pop.csv"), "latin1").split(/\r?\n/).slice(1)) {
  const c = line.split(","); if (c[0] === "162") pop.set(c[1] + c[3], Number(c[14]));
}
const suffix = / (city|town|village|borough|municipality|city and borough|consolidated government \(balance\)|metropolitan government \(balance\)|unified government \(balance\)|urban county|corporation|plantation|\(balance\))$/i;
for (const line of readFileSync(join(raw, "2023_Gaz_place_national.txt"), "latin1").split(/\r?\n/).slice(1)) {
  const c = line.split("\t").map(s => s.trim()); if (c.length < 12 || c[5] !== "A") continue;
  let name = c[3]; for (let i = 0; i < 3; i++) name = name.replace(suffix, "");
  const lat = Number(c[10]), lon = Number(c[11]), people = pop.get(c[1]) ?? 300;
  const match = neUS.find(p => p.NAME_ZH && Math.abs(p.LATITUDE - lat) < .25 && Math.abs(p.LONGITUDE - lon) < .3 && name.startsWith(p.NAME.split(" ")[0]));
  places.push([match ? zhName(match) : null, name, r4(lat), r4(lon), Math.log10(Math.max(100, people)) + (people > 400000 ? .3 : 0), c[0]]);
}
places.sort((a, b) => b[4] - a[4]);
for (const p of places) p[4] = Math.round(p[4] * 100) / 100;

// The world layer loads with the map; China's city and county outlines only once zoomed in.
const { cities, counties, ...world } = geo;
const files = { "world.json": world, "cn-cities.json": { cities }, "cn-counties.json": { counties }, "places.json": places };
for (const [name, data] of Object.entries(files)) { const text = JSON.stringify(data); writeFileSync(new URL(name, out), text); console.log(name, (text.length / 1024).toFixed(0) + " KB"); }
console.log(places.length, "places");
