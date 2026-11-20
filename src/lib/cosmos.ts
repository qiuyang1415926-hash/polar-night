/** "Your place in the cosmos": motions, light travel time and stars matched to a lifetime. */

/** Speeds in km/s. Rotation is for Shanghai's latitude (≈31°N). Values are textbook approximations. */
export const motions = [
  { id: "spin", zh: "随地球自转", en: "Earth's spin", kms: 0.398, note: { zh: "在上海的纬度上，地面向东转动的速度。", en: "How fast the ground moves east at Shanghai's latitude." } },
  { id: "orbit", zh: "随地球绕太阳公转", en: "Earth around the Sun", kms: 29.78, note: { zh: "一年走完约 9.4 亿公里的轨道。", en: "About 940 million km of orbit a year." } },
  { id: "galaxy", zh: "随太阳系绕银河系中心", en: "The Sun around the Milky Way", kms: 230, note: { zh: "绕一圈约需 2.3 亿年，上一次在这里时，恐龙刚刚出现。", en: "One lap takes ~230 million years; last time around, dinosaurs were just appearing." } },
  { id: "cmb", zh: "随银河系穿行宇宙", en: "The Milky Way through the cosmos", kms: 600, note: { zh: "相对宇宙微波背景辐射，朝长蛇座方向。", en: "Relative to the cosmic microwave background, toward Hydra." } },
] as const;

export type Star = { id: string; zh: string; en: string; constellation: { zh: string; en: string }; ly: number; event?: { zh: string; en: string } };
/** Distances in light years (approximate; Betelgeuse and Deneb are uncertain by ±15%). */
export const stars: Star[] = [
  { id: "alpha-centauri", zh: "南门二", en: "Alpha Centauri", constellation: { zh: "半人马座", en: "Centaurus" }, ly: 4.37 },
  { id: "barnard", zh: "巴纳德星", en: "Barnard's Star", constellation: { zh: "蛇夫座", en: "Ophiuchus" }, ly: 5.96 },
  { id: "sirius", zh: "天狼星", en: "Sirius", constellation: { zh: "大犬座", en: "Canis Major" }, ly: 8.6, event: { zh: "不久之前——你今晚看到的天狼星，几乎就是近十年里的它。", en: "Only recently — the Sirius you see tonight is almost the Sirius of this decade." } },
  { id: "procyon", zh: "南河三", en: "Procyon", constellation: { zh: "小犬座", en: "Canis Minor" }, ly: 11.5 },
  { id: "altair", zh: "牛郎星（河鼓二）", en: "Altair", constellation: { zh: "天鹰座", en: "Aquila" }, ly: 16.7, event: { zh: "七夕的牛郎，它的光走了十几年才到你眼里。", en: "The cowherd of Qixi; his light took over a decade to reach you." } },
  { id: "fomalhaut", zh: "北落师门", en: "Fomalhaut", constellation: { zh: "南鱼座", en: "Piscis Austrinus" }, ly: 25.1 },
  { id: "vega", zh: "织女星", en: "Vega", constellation: { zh: "天琴座", en: "Lyra" }, ly: 25.0, event: { zh: "织女的光，大约出发于本世纪初。", en: "Vega's light set out around the turn of this century." } },
  { id: "pollux", zh: "北河三", en: "Pollux", constellation: { zh: "双子座", en: "Gemini" }, ly: 33.8 },
  { id: "arcturus", zh: "大角星", en: "Arcturus", constellation: { zh: "牧夫座", en: "Boötes" }, ly: 36.7, event: { zh: "大约在互联网走进千家万户之前出发。", en: "It left about when the internet was reaching homes." } },
  { id: "capella", zh: "五车二", en: "Capella", constellation: { zh: "御夫座", en: "Auriga" }, ly: 42.9 },
  { id: "castor", zh: "北河二", en: "Castor", constellation: { zh: "双子座", en: "Gemini" }, ly: 51 },
  { id: "aldebaran", zh: "毕宿五", en: "Aldebaran", constellation: { zh: "金牛座", en: "Taurus" }, ly: 65, event: { zh: "出发时，人类第一次进入太空（1961 年）前后。", en: "It left around when humans first reached space (1961)." } },
  { id: "regulus", zh: "轩辕十四", en: "Regulus", constellation: { zh: "狮子座", en: "Leo" }, ly: 79 },
  { id: "spica", zh: "角宿一", en: "Spica", constellation: { zh: "室女座", en: "Virgo" }, ly: 250, event: { zh: "出发于约 18 世纪七十年代，乾隆年间，《四库全书》正在编纂。", en: "It left around the 1770s, while the Siku Quanshu was being compiled in Qing China." } },
  { id: "polaris", zh: "北极星（勾陈一）", en: "Polaris", constellation: { zh: "小熊座", en: "Ursa Minor" }, ly: 433, event: { zh: "出发于约 16 世纪末，明朝万历年间，利玛窦刚刚来到中国。", en: "It left in the late 1500s, in Ming China's Wanli era, as Matteo Ricci arrived." } },
  { id: "betelgeuse", zh: "参宿四", en: "Betelgeuse", constellation: { zh: "猎户座", en: "Orion" }, ly: 548, event: { zh: "出发于约 15 世纪末，郑和的船队早已远航归来，哥伦布即将出发。", en: "It left in the late 1400s: Zheng He's fleets had long returned; Columbus was about to sail." } },
  { id: "deneb", zh: "天津四", en: "Deneb", constellation: { zh: "天鹅座", en: "Cygnus" }, ly: 2600, event: { zh: "出发于约公元前 6 世纪，春秋时期，孔子尚未出生。", en: "It left around the 6th century BCE, before Confucius was born." } },
  { id: "andromeda", zh: "仙女座星系", en: "Andromeda Galaxy", constellation: { zh: "仙女座", en: "Andromeda" }, ly: 2_500_000, event: { zh: "这束光出发时，人属才刚刚出现在非洲。它是肉眼能看到的最远的东西。", en: "When this light left, the genus Homo had only just appeared in Africa. It is the farthest thing visible to the naked eye." } },
];

/** The year a star's light set out, as seen from `year`. Negative values are BCE. */
export const departure = (star: Star, year: number) => Math.round(year - star.ly);
export function formatYear(value: number, locale: "zh" | "en") {
  if (Math.abs(value) > 100000) return locale === "en" ? `${(Math.abs(value) / 1e6).toFixed(1)} million years ago` : `约 ${(Math.abs(value) / 1e4).toFixed(0)} 万年前`;
  if (value <= 0) return locale === "en" ? `${1 - value} BCE` : `公元前 ${1 - value} 年`;
  return locale === "en" ? `${value}` : `${value} 年`;
}

/** A life measured in orbits: what a birthday means at cosmic scale. */
export function lifeInSpace(birth: Date, now: Date) {
  const days = (now.getTime() - birth.getTime()) / 86400000, years = days / 365.256;
  const near = [...stars].filter(star => star.ly < 100).sort((a, b) => Math.abs(a.ly - years) - Math.abs(b.ly - years));
  return { days: Math.floor(days), years, laps: years, orbitKm: days * 86400 * 29.78, galaxyKm: days * 86400 * 230, star: near[0], beyond: stars.filter(star => star.ly <= years).length };
}
