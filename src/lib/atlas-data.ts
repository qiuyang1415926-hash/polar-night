/**
 * The memory map's detail layers, built by scripts/build-atlas.mjs into public/atlas/ and fetched
 * only when needed: world borders with the map, China's city and county outlines once zoomed in,
 * and ~29,000 named places (every Chinese prefecture and county, every incorporated US place,
 * and the world's larger towns) for labels and for finding a place by name.
 */
// Self-contained (no imports) so the Node tests can load it directly. Same projection as
// projectLocation in ./locations and the same great-circle distance as ./gazetteer.
const projectLocation = (latitude: number, longitude: number) => ({ x: (longitude + 180) / 360 * 1000, y: (90 - latitude) / 180 * 500 });
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = Math.PI / 180, a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** [zh, en, lat, lon, weight, region, regionEn?]; weight ≈ log10 population; a two-letter region is a US state. */
type RawPlace = [string | null, string | null, number, number, number, string, string?];
export type AtlasPlace = { zh: string | null; en: string | null; lat: number; lon: number; weight: number; region: string; regionEn: string; x: number; y: number; key: string; names: string[] };
export type AtlasLayers = { world?: { land: string; countries: string; china: string; states: string; nineDash: string }; cities?: string; counties?: string };

const cache = new Map<string, Promise<unknown>>();
function load<T>(name: string): Promise<T> {
  if (!cache.has(name)) cache.set(name, fetch(`/atlas/${name}.json`).then(response => { if (!response.ok) throw new Error(name); return response.json(); }).catch(error => { cache.delete(name); throw error; }));
  return cache.get(name) as Promise<T>;
}
export const loadWorld = () => load<NonNullable<AtlasLayers["world"]>>("world");
export const loadCities = () => load<{ cities: string }>("cn-cities").then(data => data.cities);
export const loadCounties = () => load<{ counties: string }>("cn-counties").then(data => data.counties);

/** Folds case and accents, so "reykjavik" finds Reykjavík. */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

let places: Promise<AtlasPlace[]> | null = null;
export function loadPlaces(): Promise<AtlasPlace[]> {
  places ??= load<RawPlace[]>("places").then(list => list.map(([zh, en, lat, lon, weight, region, regionEn], index) => {
    const state = /^[A-Z]{2}$/.test(region);
    return { zh, en, lat, lon, weight, region: state ? `美国 · ${region}` : region, regionEn: state ? `${region}, USA` : regionEn ?? region, ...projectLocation(lat, lon), key: String(index), names: [zh, en].filter((name): name is string => Boolean(name)).map(fold) };
  })).catch(error => { places = null; throw error; });
  return places;
}

export const placeName = (place: AtlasPlace, locale: string) => (locale === "en" ? place.en ?? place.zh : place.zh ?? place.en) ?? "";
/** Places whose Chinese or English name starts with (then contains) the query, larger places first. */
export function searchAtlas(list: AtlasPlace[], query: string, limit = 8): AtlasPlace[] {
  const q = fold(query.trim()); if (!q) return [];
  const exact: AtlasPlace[] = [], prefix: AtlasPlace[] = [], inside: AtlasPlace[] = [];
  for (const place of list) {
    const names = place.names;
    // The Chinese names carry 市/县/区 suffixes, so "婺源" should count as exact for "婺源县".
    if (names.some(name => name === q || core(name) === q)) exact.push(place);
    else if (names.some(name => name.startsWith(q))) prefix.push(place);
    else if (inside.length < limit && q.length > 1 && names.some(name => name.includes(q))) inside.push(place);
    if (exact.length >= limit) break;
  }
  return [...exact, ...prefix, ...inside].slice(0, limit); // the list is already sorted by weight
}
const core = (name: string) => name.replace(/(市|县|区|自治县|自治州|旗)$/, "");
/**
 * The place a written name refers to: an exact name ("杭州", "Seattle"), or else the longest
 * Chinese place name inside it ("安徽省巢湖市" → 巢湖, "青川县蒿溪" → 青川县). Null when nothing fits.
 */
export function placeFromLabel(list: AtlasPlace[], label: string): AtlasPlace | null {
  const text = fold(label.trim()); if (!text) return null;
  const exact = list.find(place => place.names.some(name => name === text || core(name) === text)); if (exact) return exact;
  let best: AtlasPlace | null = null, length = 0;
  for (const place of list) for (const name of place.names) {
    if (!/[\u3400-\u9fff]/.test(name)) continue;
    const hit = text.includes(name) ? name.length : core(name).length >= 2 && text.includes(core(name)) ? core(name).length : 0;
    if (hit > length) { best = place; length = hit; } // the list is sorted by weight, so ties keep the larger place
  }
  return best;
}
/** The named place nearest a point, preferring larger places when several are close. */
export function nearestAtlas(list: AtlasPlace[], latitude: number, longitude: number, withinKm = 40): (AtlasPlace & { km: number }) | null {
  let best: (AtlasPlace & { km: number }) | null = null, bestScore = Infinity;
  for (const place of list) {
    if (Math.abs(place.lat - latitude) > 1 || Math.abs(place.lon - longitude) > 1.5) continue;
    const km = distanceKm(latitude, longitude, place.lat, place.lon); if (km > withinKm) continue;
    const score = km / (1 + Math.max(0, place.weight - 3));
    if (score < bestScore) { bestScore = score; best = { ...place, km }; }
  }
  return best;
}

export type View = { x: number; y: number; w: number };
/**
 * Labels for the places in view that fit without overlapping, larger places first. The smallest
 * place allowed in rises with the view's width, so the world view names only great cities and
 * a close view names every county or town.
 */
export function layoutLabels(list: AtlasPlace[], view: View, pixelWidth: number, locale: string, max = 70, ratio = .5) {
  const minWeight = 3 + 1.6 * Math.log10(Math.max(1, view.w / 6)), scale = pixelWidth / view.w, h = view.w * ratio;
  const boxes: [number, number, number, number][] = [], out: { place: AtlasPlace; x: number; y: number; name: string }[] = [];
  for (const place of list) {
    if (place.weight < minWeight) break; // sorted by weight
    if (place.x < view.x || place.x > view.x + view.w || place.y < view.y || place.y > view.y + h) continue;
    const name = placeName(place, locale); if (!name) continue;
    const sx = (place.x - view.x) * scale, sy = (place.y - view.y) * scale;
    const width = [...name].reduce((sum, char) => sum + (char.charCodeAt(0) > 0x2e80 ? 11 : 6.2), 10), box: [number, number, number, number] = [sx - width / 2, sy - 4, sx + width / 2, sy + 24];
    if (boxes.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
    boxes.push(box); out.push({ place, x: place.x, y: place.y, name });
    if (out.length >= max) break;
  }
  return out;
}
