/**
 * Bilingual helpers shared by server and client components.
 *
 * Copy stays next to the markup that uses it: `t("中文", "English")`.
 * The site's Chinese text is the source; English is the parallel reading.
 * Content written in the studio (articles, photos, notes) is shown as authored.
 */
export type Locale = "zh" | "en";
export type Translate = (zh: string, en: string) => string;

/** Chosen with the 中 / EN switch. A session cookie: each new visit opens in English until 中 is clicked.
 * (Renamed from "site-lang", whose year-long choices no longer apply.) */
export const LOCALE_COOKIE = "lang-choice";

export const isLocale = (value: unknown): value is Locale => value === "zh" || value === "en";
export const translator = (locale: Locale): Translate => (zh, en) => (locale === "en" ? en : zh);
export const htmlLang = (locale: Locale) => (locale === "en" ? "en" : "zh-CN");

export const siteName = { zh: "星球的极夜", en: "A Planet's Polar Night" } as const;
export const wordmark = { zh: "星球的极夜", en: "Polar Night" } as const;

/** A first visit opens in English; the 中 / EN switch remembers any other choice in a cookie. */
export function preferredLocale(): Locale {
  return "en";
}

/** The browser's own first choice, kept for anything that wants to suggest Chinese. */
export function browserLocale(acceptLanguage: string | null | undefined): Locale {
  const tags = (acceptLanguage ?? "")
    .split(",")
    .map(part => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map(param => param.trim()).find(param => param.startsWith("q="));
      return { tag, q: q ? Number(q.slice(2)) : 1 };
    })
    .filter(item => item.tag && item.tag !== "*" && Number.isFinite(item.q) && item.q > 0)
    .sort((a, b) => b.q - a.q);
  // No header (crawlers, scripts) keeps the original Chinese site.
  if (!tags.length) return "zh";
  return tags[0].tag.startsWith("zh") ? "zh" : "en";
}

const kinds: Record<string, string> = {
  文章: "Writing", 照片: "Photo", 视频: "Film", 资料: "Resource", 随记: "Journal",
  相册: "Album", 音乐: "Music", 页面: "Page", 趣味: "Curiosity", 书单: "Reading",
};
/** Activity/search kinds are stored as Chinese labels. */
export const kindLabel = (kind: string, locale: Locale) => (locale === "en" ? kinds[kind] ?? kind : kind);

/** "3 分钟" → "3 min read" in English, "3 分钟阅读" in Chinese. */
export function readingLabel(readingTime: string, locale: Locale) {
  if (locale === "zh") return `${readingTime}阅读`;
  const minutes = readingTime.match(/\d+/)?.[0];
  return minutes ? `${minutes} min read` : readingTime;
}

export function formatDay(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "zh-CN", {
    year: "numeric", month: locale === "en" ? "short" : "2-digit", day: "2-digit", timeZone: "Asia/Shanghai",
  }).format(new Date(value));
}
