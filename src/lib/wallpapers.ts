/**
 * The home cover's wallpapers: the Milky Way, the aurora and Istanbul at blue hour, taking turns.
 * Each is kept on this site as WebP at two widths (`<id>-1280.webp`, `<id>-2400.webp`), all graded the
 * same way (a little less colour, a little cooler) so the scenes sit together in the polar-night palette.
 */
export type Scene = "milkyway" | "aurora" | "istanbul";
export type Wallpaper = {
  id: string; scene: Scene; place: string; placeZh: string;
  /** Where the picture's interest lies, kept in view when the screen crops it. */ focus: string;
  /** A 40 px, softened copy shown from the very first paint, until the photo itself is decoded. */ blur: string;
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
  { id: "milkyway-arkhyz", blur: "data:image/webp;base64,UklGRnoAAABXRUJQVlA4IG4AAABwBQCdASooABsAPrlKnkunJCMhtUwA4BcJZwAAegTXsimzIWzPfFmtDDcwcUk1WgDWngksAP7o2YhESWWlnPfvpPD2VmJh2rkJ0p1T5D76KsudzS5RPxbIeVbV1sEFK6D77PhhgO8Au8wQAAAAAA==", pan: [-3, 1.5], scene: "milkyway", place: "Arkhyz, Russia", placeZh: "俄罗斯，阿尔希兹", focus: "50% 30%", author: "Alexander Kurilov", license: "CC BY 4.0", licenseUrl: BY4, source: commons("Milky_Way_over_the_valley_of_Marukha_River,_Arkhyz,_Russi%D0%B0.jpg") },
  { id: "aurora-lofoten", blur: "data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAACQBgCdASooABsAPrFOm0unJSKhurzIAOAWCUAVJPrAkJ2XeH3oC8YMDpMGF/ju2iMx3YwM9W2xZOQa2dgAAP7d+wgrlu7OS/5iTFNZWiJIcrd+ySpRT5nIaIvjw8sD24/IRBRCCWVdKlIIaifjpPXG25iXOWQx3KZ72RFbbS1ToZ4LP7cEEwhjaTXcx5aq2HRm7B8PWJv6JtBv7BgAAA==", pan: [2.5, 1], scene: "aurora", place: "Lofoten, Norway", placeZh: "挪威，罗弗敦群岛", focus: "60% 40%", author: "Johannes Groll", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", source: commons("Lofoten,_Norway_(Unsplash).jpg") },
  { id: "istanbul-suleymaniye", blur: "data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAAAwBgCdASooABUAPslKoUunpCMhtVv4APAZCWIAnTLKc+RIok4QzSBREWWFna2E4FSxd0lHsdDMzxsuAP7Kzo8Oiie7G00U5toBzOaNvzABpUGOH6YPeEX0+oakilCYdkJMv8TAxepO8cvsLPCaDu6QL2agNuvxIMMlhaPego82CyLamOa7mJwAAAA=", pan: [-2.5, -1], scene: "istanbul", place: "Süleymaniye Mosque", placeZh: "苏莱曼尼耶清真寺", focus: "58% 45%", author: "Jorge Franganillo", license: "CC BY 4.0", licenseUrl: BY4, source: commons("Istanbul_at_blue_hour_(55101500612).jpg") },
  { id: "milkyway-perseids", blur: "data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAADwBQCdASooABsAPtFepk4oJSOiMBVYAQAaCWcAzFgLN0kGFoVdsCjqAHXL9QHRIzyDySIlh23VwAD+6Nmc+ZUz6OBMKYKlVsZA1ui6JD981uWgC9ZUPvGlncC7J3GA+O9T/bPKiTL+rtNYRYzmLAAA", pan: [2, -1.5], scene: "milkyway", place: "Perseids night", placeZh: "英仙座流星雨之夜", focus: "55% 40%", author: "Giles Laurent", license: "CC BY-SA 4.0", licenseUrl: BYSA4, source: commons("018_Human_looking_at_the_stars_during_Perseids_with_the_Milky_Way_in_the_background_Photo_by_Giles_Laurent.jpg") },
  { id: "aurora-myvatn", blur: "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAADQBACdASooABsAPtFgqE4oJaQiKqgBABoJQBYj+07SBDeH1cBfGNmJbx9gw1szwAD+7rbyMOXdMfUh0B5nwiMsrybPyq7iwoaISY8EIvqv08A/9i9zQksHaVG8F+MgVBs86F9oQgroOxK8YLhIjOTsoT4yc6Kb3rsW4+fE9iSPSAAA", pan: [-2, 1.5], scene: "aurora", place: "Mývatn, Iceland", placeZh: "冰岛，米湖", focus: "55% 30%", author: "Giles Laurent", license: "CC BY-SA 4.0", licenseUrl: BYSA4, source: commons("039_Northern_lights_over_M%C3%BDvatn_(Iceland)_Photo_by_Giles_Laurent.jpg") },
  { id: "istanbul-golden-horn", blur: "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAACQBQCdASooABgAPtFco0woJaMiMBqoAQAaCUAVJOhYRfMd6OGj/OG2jRwsBrQKlk5SsLPXAAD+yxCrf82zYuFDViIS7LVfzFJLGiYcT9X8nymfSDCeUbgTkcBqcZ8zDXZXem48fGJjG0bc5NJCN/Fb0c0MeEb7wbM/Lnm36dicM4LcAAA=", pan: [3, -1], scene: "istanbul", place: "The Golden Horn", placeZh: "金角湾", focus: "50% 55%", author: "Jorge Franganillo", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/", source: commons("Istanbul_blue_hour.jpg") },
];

export const wallpaperSrc = (item: Wallpaper, width: 1280 | 2400 = 1280) => `/images/wallpapers/${item.id}-${width}.webp`;
export const wallpaperSrcSet = (item: Wallpaper) => `${wallpaperSrc(item, 1280)} 1280w, ${wallpaperSrc(item, 2400)} 2400w`;
