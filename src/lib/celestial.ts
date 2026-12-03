import type { PlanetId } from "./planets";

/**
 * The solar-system bodies on the mailbox's postcard stamps, in the cool tones of the polar night.
 * Each picture is kept on this site, cut out on a transparent sky and graded to one cool tone.
 */
export type Body = {
  id: "earth" | "moon" | PlanetId; name: string; nameZh: string; credit: string;
  /** The picture, cut out on a transparent sky. */ src: string;
  /** Picture width over height: Saturn's rings make it wide. */ aspect: number;
  /** How large it is drawn, so bodies whose photos are cropped tight do not look bigger than the rest. */ scale?: number;
  glow: string; author: string; license: string; licenseUrl: string; source: string;
};

export const bodies: Body[] = [
  { id: "earth", name: "Earth", nameZh: "地球", src: "/images/cosmos/earth-640.webp", credit: "Apollo 17", aspect: 1, glow: "120 170 255", author: "NASA / Apollo 17 crew", license: "Public domain", licenseUrl: "https://www.nasa.gov/nasa-brand-center/images-and-media/", source: "https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg" },
  { id: "moon", name: "The Moon", nameZh: "月球", src: "/images/cosmos/moon-640.webp", credit: "Gregory H. Revera", aspect: 1.05, glow: "210 220 240", author: "Gregory H. Revera", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg" },
  { id: "neptune", name: "Neptune", nameZh: "海王星", src: "/images/cosmos/neptune-640.webp", credit: "Voyager 2", aspect: 1, scale: .94, glow: "110 150 255", author: "NASA / JPL / Voyager-ISS", license: "Public domain", licenseUrl: "https://www.jpl.nasa.gov/jpl-image-use-policy", source: "https://commons.wikimedia.org/wiki/File:Neptune_-_Voyager_2_(29347980845)_flatten_crop.jpg" },
  { id: "saturn", name: "Saturn", nameZh: "土星", src: "/images/cosmos/saturn-640.webp", credit: "Cassini", aspect: 2.07, glow: "190 200 225", author: "NASA / JPL / Space Science Institute", license: "Public domain", licenseUrl: "https://www.jpl.nasa.gov/jpl-image-use-policy", source: "https://commons.wikimedia.org/wiki/File:Saturn_during_Equinox.jpg" },
  { id: "uranus", name: "Uranus", nameZh: "天王星", src: "/images/cosmos/uranus-640.webp", credit: "Voyager 2", aspect: 1, glow: "150 225 230", author: "NASA / JPL", license: "Public domain", licenseUrl: "https://www.jpl.nasa.gov/jpl-image-use-policy", source: "https://commons.wikimedia.org/wiki/File:Uranus_as_seen_by_NASA%27s_Voyager_2_(remastered)_-_JPEG_converted.jpg" },
  { id: "jupiter", name: "Jupiter", nameZh: "木星", src: "/images/cosmos/jupiter-640.webp", credit: "Hubble", aspect: 1.04, scale: .86, glow: "195 200 230", author: "NASA, ESA and A. Simon (NASA Goddard)", license: "Public domain", licenseUrl: "https://www.nasa.gov/nasa-brand-center/images-and-media/", source: "https://commons.wikimedia.org/wiki/File:Jupiter,_image_taken_by_NASA%27s_Hubble_Space_Telescope,_June_2019_-_Edited.jpg" },
];
