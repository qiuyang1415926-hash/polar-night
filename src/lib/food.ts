/**
 * 美食星球 (Food planet): places to eat, on the same dotted atlas as the memory map. The blogger's spots
 * can belong to a route (a day of eating, in order); visitors add their own spots under a nickname.
 * Self-contained (no imports) so the Node tests can load it directly.
 */

export const FOOD_KINDS = [
  { id: "noodle", mark: "🍜", zh: "面", en: "Noodles" },
  { id: "rice", mark: "🍚", zh: "饭", en: "Rice" },
  { id: "snack", mark: "🥟", zh: "小吃", en: "Snacks" },
  { id: "hotpot", mark: "🍲", zh: "火锅", en: "Hot pot" },
  { id: "grill", mark: "🍢", zh: "烧烤", en: "Grill" },
  { id: "seafood", mark: "🦐", zh: "海鲜", en: "Seafood" },
  { id: "sushi", mark: "🍣", zh: "日料", en: "Japanese" },
  { id: "sweet", mark: "🍰", zh: "甜点", en: "Sweets" },
  { id: "drink", mark: "🧋", zh: "饮品", en: "Drinks" },
  { id: "coffee", mark: "☕", zh: "咖啡", en: "Coffee" },
  { id: "bakery", mark: "🥐", zh: "面包", en: "Bakery" },
  { id: "other", mark: "🍽️", zh: "其他", en: "Other" },
] as const;
export type FoodKind = (typeof FOOD_KINDS)[number]["id"];
export const isFoodKind = (value: unknown): value is FoodKind => FOOD_KINDS.some(kind => kind.id === value);
export const kindMark = (kind: string) => FOOD_KINDS.find(item => item.id === kind)?.mark ?? "🍽️";

/** Most photos one spot may carry: the blogger's, and a visitor's. */
export const OWNER_PHOTOS = 6, GUEST_PHOTOS = 2;

/** A spot as the page sees it. Photos are short version keys, never storage paths. */
export type FoodSpot = {
  id: string; name: string; dish: string; note: string; address: string; place: string;
  latitude: number; longitude: number; kind: FoodKind;
  route: string; stop: number | null; visitedOn: string | null;
  photos: string[]; thumb: string | null;
  owner: boolean; by: string; status: "visible" | "hidden"; createdAt: string; marks: number;
};
/** Where a spot's photo is served; `v` changes whenever the file does, so caches never show an old one. */
export const photoUrl = (spot: Pick<FoodSpot, "id">, key: string, index: number | "thumb") => `/api/food/${spot.id}/photo/${index}?v=${key}`;
export const coverUrl = (spot: FoodSpot) => spot.thumb ? photoUrl(spot, spot.thumb, "thumb") : spot.photos[0] ? photoUrl(spot, spot.photos[0], 0) : null;
/** The version key for a storage path: the first part of its random file name. */
export const photoKey = (path: string) => (path.split("/").at(-1) ?? "").slice(0, 8);

export type FoodInput = {
  name: string; dish: string; note: string; address: string; place: string;
  latitude: number; longitude: number; kind: FoodKind;
  route: string; stop: number | null; visitedOn: string | null;
};
const control = /[\u0000-\u001f\u007f]/;
function line(value: unknown, max: number, label: string, required = false) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new Error(`${label}格式不正确。`);
  const text = value.trim();
  if (required && !text) throw new Error(`请填写${label}。`);
  if (text.length > max) throw new Error(`${label}请控制在 ${max} 字以内。`);
  if (control.test(text)) throw new Error(`${label}里有无法识别的字符。`);
  return text;
}
/**
 * Checks a spot before it is stored. Visitors get the shorter note and no route, stop or date: those
 * belong to the blogger's own routes.
 */
export function foodInput(raw: unknown, owner: boolean): FoodInput {
  if (!raw || typeof raw !== "object") throw new Error("提交内容格式不正确。");
  const data = raw as Record<string, unknown>;
  const latitude = Number(data.latitude), longitude = Number(data.longitude);
  if (data.latitude === "" || data.longitude === "" || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || (latitude === 0 && longitude === 0)) throw new Error("请在地图上放下这家店的位置。");
  const noteLimit = owner ? 600 : 300;
  const note = typeof data.note === "string" ? data.note.replace(/\r\n?/g, "\n").trim() : data.note == null ? "" : null;
  if (note === null) throw new Error("一句话格式不正确。");
  if (note.length > noteLimit) throw new Error(`一句话请控制在 ${noteLimit} 字以内。`);
  if (/[\u0000-\u0009\u000b-\u001f\u007f]/.test(note)) throw new Error("一句话里有无法识别的字符。");
  const kind = data.kind === undefined || data.kind === "" ? "other" : data.kind;
  if (!isFoodKind(kind)) throw new Error("没有这种类型。");
  let route = "", stop: number | null = null, visitedOn: string | null = null;
  if (owner) {
    route = line(data.route, 40, "线路名");
    if (data.stop !== undefined && data.stop !== null && data.stop !== "") {
      stop = Number(data.stop);
      if (!Number.isInteger(stop) || stop < 1 || stop > 999) throw new Error("第几站请填 1–999 的整数。");
    }
    if (data.visitedOn !== undefined && data.visitedOn !== null && data.visitedOn !== "") {
      if (typeof data.visitedOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.visitedOn) || Number.isNaN(Date.parse(`${data.visitedOn}T00:00:00Z`)) || new Date(`${data.visitedOn}T00:00:00Z`).toISOString().slice(0, 10) !== data.visitedOn) throw new Error("日期格式不正确。");
      visitedOn = data.visitedOn;
    }
  }
  return {
    name: line(data.name, 60, "店名", true), dish: line(data.dish, 80, "推荐菜"), note,
    address: line(data.address, 160, "地址"), place: line(data.place, 60, "地点"),
    latitude: Math.round(latitude * 1e6) / 1e6, longitude: Math.round(longitude * 1e6) / 1e6, kind, route, stop, visitedOn,
  };
}

/** Stops in the order they were eaten: by stop number, then date, then when they were added. */
export function orderStops<T extends Pick<FoodSpot, "stop" | "visitedOn" | "createdAt">>(spots: T[]): T[] {
  return [...spots].sort((a, b) => (a.stop ?? 1e9) - (b.stop ?? 1e9) || (a.visitedOn ?? "9999").localeCompare(b.visitedOn ?? "9999") || a.createdAt.localeCompare(b.createdAt));
}
export type FoodRoute = { name: string; spots: FoodSpot[]; km: number; hue: number; first: string | null; last: string | null };
/** Soft hues for routes, chosen to stay apart from each other and readable in light, dark and blue. */
export const ROUTE_HUES = [18, 145, 265, 330, 48, 195];
/** The blogger's routes, each in order, the most recently eaten first. */
export function foodRoutes(spots: FoodSpot[]): FoodRoute[] {
  const groups = new Map<string, FoodSpot[]>();
  for (const spot of spots) if (spot.owner && spot.route) groups.set(spot.route, [...(groups.get(spot.route) ?? []), spot]);
  const latest = (list: FoodSpot[]) => list.reduce((max, spot) => { const day = spot.visitedOn ?? spot.createdAt; return day > max ? day : max; }, "");
  return [...groups].sort(([a, x], [b, y]) => latest(y).localeCompare(latest(x)) || a.localeCompare(b)).map(([name, list], index) => {
    const ordered = orderStops(list), dates = ordered.map(spot => spot.visitedOn).filter((day): day is string => Boolean(day)).sort();
    return { name, spots: ordered, km: pathKm(ordered), first: dates[0] ?? null, last: dates.at(-1) ?? null, hue: ROUTE_HUES[index % ROUTE_HUES.length] };
  });
}

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = Math.PI / 180, a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}
export const pathKm = (spots: Pick<FoodSpot, "latitude" | "longitude">[]) => spots.slice(1).reduce((sum, spot, index) => sum + distanceKm(spots[index].latitude, spots[index].longitude, spot.latitude, spot.longitude), 0);
/** "350 m", "1.4 km", "27 km", "1,240 km". */
export function formatKm(km: number, locale: string) {
  if (km < 1) return `${Math.max(10, Math.round(km * 100) * 10)} m`;
  return `${(km < 10 ? Math.round(km * 10) / 10 : Math.round(km)).toLocaleString(locale === "en" ? "en-GB" : "zh-CN")} km`;
}

/** Same projection as projectLocation in ./locations: the world is 1000 × 500 map units. */
export const project = (latitude: number, longitude: number) => ({ x: (longitude + 180) / 360 * 1000, y: (90 - latitude) / 180 * 500 });
/**
 * A smooth line through the points in order (a Catmull-Rom spline drawn as cubic Béziers), so a route
 * reads as one walk rather than a zigzag. Two points make a gentle arc instead of a straight rule.
 */
export function smoothPath(points: { x: number; y: number }[], tension = .5) {
  if (points.length < 2) return "";
  const f = (n: number) => Number(n.toFixed(4));
  if (points.length === 2) {
    const [a, b] = points, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, bend = .18;
    return `M${f(a.x)} ${f(a.y)}Q${f(mx - (b.y - a.y) * bend)} ${f(my + (b.x - a.x) * bend)} ${f(b.x)} ${f(b.y)}`;
  }
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)], k = tension / 3;
    d += `C${f(p1.x + (p2.x - p0.x) * k)} ${f(p1.y + (p2.y - p0.y) * k)} ${f(p2.x - (p3.x - p1.x) * k)} ${f(p2.y - (p3.y - p1.y) * k)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** The view (in map units) that shows every point with a margin, no closer than `minW` across. */
export function fitView(points: { x: number; y: number }[], ratio = .5, minW = .6, maxW = 1000) {
  if (!points.length) return { x: 0, y: 0, w: maxW };
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.min(maxW, Math.max(minW, (x1 - x0) * 1.5, (y1 - y0) * 1.5 / ratio));
  return { w, x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w * ratio / 2 };
}

/** A short scale bar for the current zoom: a round distance and how many pixels it spans. */
export function scaleBar(viewW: number, pixelWidth: number, latitude: number, target = 90) {
  const kmPerPixel = viewW / pixelWidth * .36 * 111.32 * Math.max(.05, Math.cos(latitude * Math.PI / 180));
  const want = kmPerPixel * target, power = 10 ** Math.floor(Math.log10(want));
  const nice = [1, 2, 5, 10].map(n => n * power).reduce((best, n) => Math.abs(n - want) < Math.abs(best - want) ? n : best);
  return { km: nice, pixels: nice / kmPerPixel };
}

/** Links that open the spot in a maps app: Google searches the name with its address or town (so it finds the shop itself), else the coordinates. */
export function mapLinks(spot: Pick<FoodSpot, "name" | "address" | "place" | "latitude" | "longitude">) {
  const query = [spot.name, spot.address || spot.place].filter(Boolean).join(" "), ll = `${spot.latitude},${spot.longitude}`;
  return {
    amap: `https://uri.amap.com/marker?position=${spot.longitude},${spot.latitude}&name=${encodeURIComponent(spot.name)}&coordinate=wgs84&callnative=1`,
    apple: `https://maps.apple.com/?q=${encodeURIComponent(spot.name)}&ll=${ll}`,
    google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address || spot.place ? query : ll)}`,
  };
}
