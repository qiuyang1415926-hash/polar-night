import type { ActivityItem } from "./site-content";
/** What the night-sky index needs of each published item: small enough to send to the browser. */
export type SkyItem = { id: string; title: string; kind: string; date: string | null; url: string; external?: boolean; note: string };
export const toSkyItems = (items: ActivityItem[]): SkyItem[] => items.filter(item => item.kind !== "页面" && item.title).map(item => ({
  id: item.id, title: item.title, kind: item.kind === "视频" ? "照片" : item.kind, date: item.date, url: item.url, external: item.external,
  note: item.description.replace(/[#*_>`[\]()!-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 110),
}));
/** Constellations sit where they would on a star chart: one region of sky per kind of thing. */
export const constellations: Record<string, { x: number; y: number }> = {
  文章: { x: 260, y: 190 }, 照片: { x: 720, y: 180 }, 随记: { x: 470, y: 360 }, 资料: { x: 170, y: 430 }, 趣味: { x: 820, y: 420 }, 相册: { x: 610, y: 480 }, 音乐: { x: 900, y: 110 }, 书单: { x: 430, y: 95 },
};
const hash = (text: string) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
export type PlacedStar = SkyItem & { x: number; y: number; size: number; order: number };
/** Each kind spirals out from its centre in time order, so consecutive pieces sit side by side. */
export function placeStars(items: SkyItem[]): PlacedStar[] {
  const groups = new Map<string, SkyItem[]>();
  for (const item of items) groups.set(item.kind, [...(groups.get(item.kind) ?? []), item]);
  return [...groups].flatMap(([kind, list]) => {
    const centre = constellations[kind] ?? { x: 500, y: 300 }, sorted = [...list].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.id.localeCompare(b.id));
    const step = Math.min(15, 120 / Math.max(1, sorted.length)), turn = hash(kind) * Math.PI * 2;
    return sorted.map((item, order) => {
      const angle = turn + order * .95, radius = 16 + order * step + hash(item.id) * 10;
      const recent = (sorted.length - order) <= 3;
      return { ...item, order, x: Math.min(975, Math.max(25, centre.x + Math.cos(angle) * radius * 1.35)), y: Math.min(535, Math.max(25, centre.y + Math.sin(angle) * radius)), size: 2.2 + hash(item.id + "s") * 1.4 + (recent ? 1.2 : 0) };
    });
  });
}
export const pickRandom = <T,>(items: T[], value = Math.random()) => items[Math.floor(value * items.length) % Math.max(1, items.length)];
