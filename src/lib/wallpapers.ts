/**
 * The home cover's wallpapers: the Milky Way, the aurora and Istanbul at blue hour, taking turns.
 * Each is kept on this site as WebP at two widths (`<id>-1280.webp`, `<id>-2400.webp`), all graded the
 * same way (a little less colour, a little cooler) so the scenes sit together in the polar-night palette.
 */
export type Scene = "milkyway" | "aurora" | "istanbul";
export type Wallpaper = {
  id: string; scene: Scene; place: string; placeZh: string;
  /** Where the picture's interest lies, kept in view when the screen crops it. */ focus: string;
  /** The slow camera move while it is on show, as a drift in % of its size: [x, y]. */ pan: [number, number];
  author: string; license: string; licenseUrl: string; source: string;
};

export const sceneNames: Record<Scene, { en: string; zh: string }> = {
  milkyway: { en: "Milky Way", zh: "银河" },
  aurora: { en: "Aurora", zh: "极光" },
  istanbul: { en: "Istanbul, blue hour", zh: "伊斯坦布尔的蓝调" },
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const BY4 = "https://creativecommons.org/licenses/by/4.0/", BYSA4 = "https://creativecommons.org/licenses/by-sa/4.0/";

/** In showing order: one scene after another, then round again with the second of each. */
export const wallpapers: Wallpaper[] = [
  { id: "milkyway-arkhyz", pan: [-3, 1.5], scene: "milkyway", place: "Arkhyz, Russia", placeZh: "俄罗斯，阿尔希兹", focus: "50% 30%", author: "Alexander Kurilov", license: "CC BY 4.0", licenseUrl: BY4, source: commons("Milky_Way_over_the_valley_of_Marukha_River,_Arkhyz,_Russi%D0%B0.jpg") },
  { id: "aurora-lofoten", pan: [2.5, 1], scene: "aurora", place: "Lofoten, Norway", placeZh: "挪威，罗弗敦群岛", focus: "60% 40%", author: "Johannes Groll", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", source: commons("Lofoten,_Norway_(Unsplash).jpg") },
  { id: "istanbul-suleymaniye", pan: [-2.5, -1], scene: "istanbul", place: "Süleymaniye Mosque", placeZh: "苏莱曼尼耶清真寺", focus: "58% 45%", author: "Jorge Franganillo", license: "CC BY 4.0", licenseUrl: BY4, source: commons("Istanbul_at_blue_hour_(55101500612).jpg") },
  { id: "milkyway-perseids", pan: [2, -1.5], scene: "milkyway", place: "Perseids night", placeZh: "英仙座流星雨之夜", focus: "55% 40%", author: "Giles Laurent", license: "CC BY-SA 4.0", licenseUrl: BYSA4, source: commons("018_Human_looking_at_the_stars_during_Perseids_with_the_Milky_Way_in_the_background_Photo_by_Giles_Laurent.jpg") },
  { id: "aurora-myvatn", pan: [-2, 1.5], scene: "aurora", place: "Mývatn, Iceland", placeZh: "冰岛，米湖", focus: "55% 30%", author: "Giles Laurent", license: "CC BY-SA 4.0", licenseUrl: BYSA4, source: commons("039_Northern_lights_over_M%C3%BDvatn_(Iceland)_Photo_by_Giles_Laurent.jpg") },
  { id: "istanbul-golden-horn", pan: [3, -1], scene: "istanbul", place: "The Golden Horn", placeZh: "金角湾", focus: "50% 55%", author: "Jorge Franganillo", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/", source: commons("Istanbul_blue_hour.jpg") },
];

export const wallpaperSrc = (item: Wallpaper, width: 1280 | 2400 = 1280) => `/images/wallpapers/${item.id}-${width}.webp`;
export const wallpaperSrcSet = (item: Wallpaper) => `${wallpaperSrc(item, 1280)} 1280w, ${wallpaperSrc(item, 2400)} 2400w`;
