/**
 * Where the planets are: JPL's approximate Keplerian elements (Standish, valid 1800–2050),
 * good to well under a degree, which is plenty for "look south-west after dusk".
 */
const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const norm = (deg: number) => ((deg % 360) + 360) % 360;

type Elements = [a: number, e: number, i: number, L: number, peri: number, node: number];
const ELEMENTS: Record<string, { base: Elements; rate: Elements }> = {
  mercury: { base: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593], rate: [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081] },
  venus: { base: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255], rate: [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418] },
  earth: { base: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0], rate: [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0] },
  mars: { base: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891], rate: [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343] },
  jupiter: { base: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], rate: [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106] },
  saturn: { base: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], rate: [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794] },
  uranus: { base: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503], rate: [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589] },
  neptune: { base: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], rate: [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.01262724] },
};

export const planets = [
  { id: "mercury", zh: "水星", en: "Mercury", color: "#b9b1a6", naked: true },
  { id: "venus", zh: "金星", en: "Venus", color: "#f3e3b5", naked: true },
  { id: "mars", zh: "火星", en: "Mars", color: "#e2734f", naked: true },
  { id: "jupiter", zh: "木星", en: "Jupiter", color: "#e9c99a", naked: true },
  { id: "saturn", zh: "土星", en: "Saturn", color: "#e6d28c", naked: true },
  { id: "uranus", zh: "天王星", en: "Uranus", color: "#9fe0e4", naked: false },
  { id: "neptune", zh: "海王星", en: "Neptune", color: "#7d9cf0", naked: false },
] as const;
export type PlanetId = (typeof planets)[number]["id"];

export const julian = (date: Date) => date.getTime() / 86400000 + 2440587.5;

/** Heliocentric ecliptic position in AU (J2000 ecliptic). */
export function heliocentric(id: PlanetId | "earth", date: Date) {
  const T = (julian(date) - 2451545) / 36525, { base, rate } = ELEMENTS[id];
  const [a, e, i, L, peri, node] = base.map((value, k) => value + rate[k] * T);
  const M = norm(L - peri) * RAD, w = (peri - node) * RAD, O = node * RAD, I = i * RAD;
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const [cw, sw, cO, sO, cI, sI] = [Math.cos(w), Math.sin(w), Math.cos(O), Math.sin(O), Math.cos(I), Math.sin(I)];
  return {
    x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    z: sw * sI * xp + cw * sI * yp,
  };
}

const OBLIQUITY = 23.43928 * RAD;
/** Right ascension and declination (degrees) of a geocentric ecliptic vector. */
function equatorial({ x, y, z }: { x: number; y: number; z: number }) {
  const ye = y * Math.cos(OBLIQUITY) - z * Math.sin(OBLIQUITY), ze = y * Math.sin(OBLIQUITY) + z * Math.cos(OBLIQUITY);
  const r = Math.hypot(x, ye, ze);
  return { ra: norm(Math.atan2(ye, x) * DEG), dec: Math.asin(ze / r) * DEG, distance: r };
}

/** Altitude and azimuth (degrees, azimuth from north through east) for an observer. */
export function horizontal(ra: number, dec: number, date: Date, latitude: number, longitude: number) {
  const gmst = norm(280.46061837 + 360.98564736629 * (julian(date) - 2451545));
  const H = (gmst + longitude - ra) * RAD, phi = latitude * RAD, d = dec * RAD;
  const altitude = Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H)) * DEG;
  const azimuth = norm(Math.atan2(-Math.sin(H) * Math.cos(d), Math.sin(d) * Math.cos(phi) - Math.cos(d) * Math.sin(phi) * Math.cos(H)) * DEG);
  return { altitude, azimuth };
}

export type SkyBody = { id: PlanetId | "sun"; ra: number; dec: number; distance: number; altitude: number; azimuth: number; elongation: number; longitude: number };

/** The sun and every planet as seen from a place on Earth at a moment. */
export function skyAt(date: Date, latitude: number, longitude: number) {
  const earth = heliocentric("earth", date);
  const sunVector = { x: -earth.x, y: -earth.y, z: -earth.z }, sunEq = equatorial(sunVector);
  const sunLon = norm(Math.atan2(sunVector.y, sunVector.x) * DEG);
  const sun: SkyBody = { id: "sun", ...sunEq, ...horizontal(sunEq.ra, sunEq.dec, date, latitude, longitude), elongation: 0, longitude: sunLon };
  const bodies = planets.map(({ id }): SkyBody => {
    const p = heliocentric(id, date), g = { x: p.x - earth.x, y: p.y - earth.y, z: p.z - earth.z }, eq = equatorial(g);
    const lon = norm(Math.atan2(g.y, g.x) * DEG);
    const cos = (g.x * sunVector.x + g.y * sunVector.y + g.z * sunVector.z) / (Math.hypot(g.x, g.y, g.z) * Math.hypot(sunVector.x, sunVector.y, sunVector.z));
    return { id, ...eq, ...horizontal(eq.ra, eq.dec, date, latitude, longitude), elongation: Math.acos(Math.max(-1, Math.min(1, cos))) * DEG, longitude: lon };
  });
  return { sun, bodies };
}

/** Eight compass points. */
export function compass(azimuth: number, locale: "zh" | "en") {
  const index = Math.round(norm(azimuth) / 45) % 8;
  return (locale === "en" ? ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"] : ["北", "东北", "东", "东南", "南", "西南", "西", "西北"])[index];
}

/** Twilight from the sun's altitude. */
export function skyState(sunAltitude: number): "day" | "twilight" | "night" {
  return sunAltitude > -0.83 ? "day" : sunAltitude > -12 ? "twilight" : "night";
}

/** Light travel time from the Sun, for the "ride a photon" journey. Distances in km. */
export const AU = 149_597_870.7, C = 299_792.458;
export const photonStops = [
  { id: "mercury", zh: "水星轨道", en: "Mercury's orbit", km: 0.387 * AU },
  { id: "venus", zh: "金星轨道", en: "Venus's orbit", km: 0.723 * AU },
  { id: "earth", zh: "地球——你在这里", en: "Earth — you are here", km: 1 * AU },
  { id: "mars", zh: "火星轨道", en: "Mars's orbit", km: 1.524 * AU },
  { id: "belt", zh: "小行星带", en: "The asteroid belt", km: 2.7 * AU },
  { id: "jupiter", zh: "木星轨道", en: "Jupiter's orbit", km: 5.203 * AU },
  { id: "saturn", zh: "土星轨道", en: "Saturn's orbit", km: 9.537 * AU },
  { id: "uranus", zh: "天王星轨道", en: "Uranus's orbit", km: 19.19 * AU },
  { id: "neptune", zh: "海王星轨道", en: "Neptune's orbit", km: 30.07 * AU },
  { id: "pluto", zh: "冥王星（平均距离）", en: "Pluto (on average)", km: 39.48 * AU },
  { id: "voyager", zh: "旅行者 1 号（2026 年底）", en: "Voyager 1 (late 2026)", km: 170 * AU },
  { id: "oort", zh: "奥尔特云内缘", en: "Inner edge of the Oort cloud", km: 2000 * AU },
  { id: "proxima", zh: "比邻星", en: "Proxima Centauri", km: 4.2465 * 9.4607e12 },
] as const;

export const SHANGHAI = { latitude: 31.23, longitude: 121.47 };
/** Whether a planet can be picked out by eye: up, in a dark enough sky, and clear of the Sun's glare. */
export function visibility(body: SkyBody, sunAltitude: number, naked: boolean): "visible" | "below" | "daylight" | "glare" | "faint" {
  if (body.altitude < 3) return "below";
  if (body.elongation < (body.id === "venus" ? 8 : 14)) return "glare";
  if (sunAltitude > (body.id === "venus" ? -3 : -6)) return "daylight";
  return naked ? "visible" : "faint";
}
/** The naked-eye planets up over Shanghai this evening (21:00, or now if that has passed). */
export function shanghaiEvening(now: Date) {
  const local = new Date(now.getTime() + 8 * 3600000);
  let at = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 13));
  if (at < now) at = now;
  const { sun, bodies } = skyAt(at, SHANGHAI.latitude, SHANGHAI.longitude);
  return { at, planets: bodies.filter(body => visibility(body, sun.altitude, planets.find(p => p.id === body.id)!.naked) === "visible") };
}
