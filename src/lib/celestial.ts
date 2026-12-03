/**
 * The bodies that turn behind the home title. The Sun and the Earth are live: the Sun as NASA's Solar
 * Dynamics Observatory saw it minutes ago, the Earth as DSCOVR/EPIC photographed it from a million and a
 * half kilometres away on its latest day. Each has a copy on this site, shown first, so the cover never
 * waits on NASA; the live picture takes over once it has arrived and decoded.
 */
export type Body = {
  id: string; name: string; nameZh: string; local: string; credit: string;
  /** "sun" turns slowly; "drift" floats; "wide" is Saturn with its rings. */
  motion: "sun" | "drift" | "wide"; glow: string;
  live?: "sdo-171" | "sdo-304" | "epic";
  author: string; license: string; licenseUrl: string; source: string;
};

export const bodies: Body[] = [
  { id: "sun-171", name: "The Sun", nameZh: "太阳", local: "/images/cosmos/sun-171.jpg", credit: "NASA SDO · AIA 171", motion: "sun", glow: "255 196 64", live: "sdo-171", author: "NASA/SDO and the AIA science team", license: "Public domain", licenseUrl: "https://sdo.gsfc.nasa.gov/data/rules.php", source: "https://sdo.gsfc.nasa.gov/data/" },
  { id: "earth", name: "Earth", nameZh: "地球", local: "/images/cosmos/earth.jpg", credit: "NASA DSCOVR · EPIC", motion: "drift", glow: "120 170 255", live: "epic", author: "NASA EPIC team", license: "Public domain", licenseUrl: "https://epic.gsfc.nasa.gov/about", source: "https://epic.gsfc.nasa.gov/" },
  { id: "sun-304", name: "The Sun", nameZh: "太阳", local: "/images/cosmos/sun-304.jpg", credit: "NASA SDO · AIA 304", motion: "sun", glow: "255 110 60", live: "sdo-304", author: "NASA/SDO and the AIA science team", license: "Public domain", licenseUrl: "https://sdo.gsfc.nasa.gov/data/rules.php", source: "https://sdo.gsfc.nasa.gov/data/" },
  { id: "moon", name: "The Moon", nameZh: "月球", local: "/images/cosmos/moon.jpg", credit: "Gregory H. Revera", motion: "drift", glow: "220 225 235", author: "Gregory H. Revera", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg" },
  { id: "saturn", name: "Saturn", nameZh: "土星", local: "/images/cosmos/saturn.jpg", credit: "NASA/JPL/Space Science Institute · Cassini", motion: "wide", glow: "235 205 150", author: "NASA/JPL/Space Science Institute", license: "Public domain", licenseUrl: "https://www.jpl.nasa.gov/jpl-image-use-policy", source: "https://commons.wikimedia.org/wiki/File:Saturn_during_Equinox.jpg" },
];

/** The newest SDO frame: NASA refreshes these every few minutes; the 10-minute stamp lets browsers cache between refreshes. */
export function sdoUrl(channel: "0171" | "0304", large: boolean, now = Date.now()) {
  return `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_${large ? 2048 : 1024}_${channel}.jpg?t=${Math.floor(now / 600000)}`;
}

/** EPIC's newest natural-colour picture of the whole Earth, from its public API. */
export async function epicUrl(signal?: AbortSignal) {
  const response = await fetch("https://epic.gsfc.nasa.gov/api/natural", { signal });
  if (!response.ok) throw new Error("EPIC unavailable");
  const list = await response.json() as { image: string; date: string }[];
  const latest = list.at(-1);
  if (!latest || !/^epic_[a-z0-9_]+$/i.test(latest.image)) throw new Error("EPIC returned nothing usable");
  const [day] = latest.date.split(" "), [year, month, date] = day.split("-");
  if (!year || !month || !date) throw new Error("EPIC date unreadable");
  return { url: `https://epic.gsfc.nasa.gov/archive/natural/${year}/${month}/${date}/jpg/${latest.image}.jpg`, taken: latest.date };
}
