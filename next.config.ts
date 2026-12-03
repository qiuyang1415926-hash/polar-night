import type { NextConfig } from "next";

/*
 * Pages live under app/[lang] and are built once per language, so Vercel keeps them at its edge,
 * close to the visitor, instead of rendering each visit on the server across the ocean. Addresses
 * stay as they were (/writing, never /zh/writing): these rewrites, which run at the edge, pick the copy.
 * Order: the language cookie set by the 中 / EN switch (it lasts for the browser session only, so every
 * new visit opens in English); otherwise English, whatever the browser's language.
 * (/zh/... and /en/... links are handled earlier by src/proxy.ts: it sets the cookie and redirects.)
 */
const LANGUAGE_COOKIE = "lang-choice";
// Everything except Next's own files, API and auth handlers, /random, and files with an extension.
const PAGE = "/:path((?!(?:_next|api|auth|random|zh|en)(?:/|$))(?!.*\\.[a-zA-Z0-9]{2,5}$).*)";
type Has = { type: "cookie" | "header"; key: string; value: string }[];
const choices: [Has, "zh" | "en"][] = [
  [[{ type: "cookie", key: LANGUAGE_COOKIE, value: "en" }], "en"],
  [[{ type: "cookie", key: LANGUAGE_COOKIE, value: "zh" }], "zh"],
  [[], "en"],
];

// Use Webpack for compatibility with local environments that restrict
// Turbopack's compiler sockets. App Router behavior is unchanged.
// staleTimes.dynamic: a page visited in the last 30 s opens from the client cache, so hopping
// between modules and back is instant. Published content is cached on the server anyway.
const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
  experimental: { staleTimes: { dynamic: 30 } },
  async headers() {
    // HTML resources run in a sandbox (an opaque origin), so loading the rounded font is a cross-origin request.
    return [{ source: "/fonts/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }];
  },
  async redirects() {
    // The board used to take its day as ?date=; each day now has its own cacheable address.
    // The work page became the guide.
    return [{ source: "/work", destination: "/guide", permanent: true }, { source: "/board", has: [{ type: "query", key: "date", value: "(?<day>\\d{4}-\\d{2}-\\d{2})" }], destination: "/board/:day", permanent: true }];
  },
  async rewrites() {
    const rules = (source: string, to: (lang: string) => string) =>
      choices.map(([has, lang]) => ({ source, destination: to(lang), ...(has.length ? { has } : {}) }));
    return { beforeFiles: [...rules("/", lang => `/${lang}`), ...rules(PAGE, lang => `/${lang}/:path`)], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
