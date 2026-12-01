// Turns a Markdown lecture (docs/*.md) into one self-contained HTML page: rounded type, light and
// dark themes, Mermaid diagrams, a section index on wide screens. Upload the result in Studio → 资料.
// Usage: node scripts/lecture-html.mjs docs/computer-intro.md docs/computer-intro.html
import { readFileSync, writeFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const [input, output] = process.argv.slice(2);
if (!input || !output) { console.error("usage: node scripts/lecture-html.mjs <in.md> <out.html>"); process.exit(1); }
const source = readFileSync(input, "utf8");
const title = /^# (.+)$/m.exec(source)?.[1].trim() ?? "讲义";

// GitHub's heading anchors, so the Markdown's own table of contents keeps working.
const text = node => typeof node === "string" ? node : Array.isArray(node) ? node.map(text).join("") : node?.props ? text(node.props.children) : "";
const slug = value => value.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/ /g, "-");
const heading = tag => ({ children }) => h(tag, { id: slug(text(children)) }, children);

const components = {
  h2: heading("h2"), h3: heading("h3"), h4: heading("h4"),
  table: ({ children }) => h("div", { className: "scroll" }, h("table", null, children)),
  a: ({ href = "", children }) => h("a", href.startsWith("#") ? { href } : { href, target: "_blank", rel: "noopener noreferrer" }, children),
  pre: ({ children }) => {
    const code = Array.isArray(children) ? children[0] : children;
    const language = /language-(\S+)/.exec(code?.props?.className ?? "")?.[1] ?? "";
    const body = text(code?.props?.children).replace(/\n$/, "");
    if (language === "mermaid") return h("figure", { className: "diagram" }, h("pre", { className: "mermaid" }, body));
    return h("div", { className: "code" }, language && h("span", { className: "lang" }, language), h("button", { type: "button", className: "copy" }, "复制"), h("pre", null, h("code", null, body)));
  },
};

// The H1 becomes the cover; the rest is the article.
// The opening quote under the title is the cover's lead, so it is taken out of the article.
const opening = /^# .+\n+((?:> .*\n)+)/m.exec(source);
const lead = opening ? opening[1].split("\n").filter(Boolean).map(line => line.replace(/^>\s*/, "")) : [];
const body = renderToStaticMarkup(h(Markdown, { remarkPlugins: [remarkGfm], components }, source.replace(/^# .+\n+(?:> .*\n)*/m, "")));
const escape = value => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const [main, sub] = title.split("——");

const layers = ["硬件", "操作系统", "编程语言", "网页与框架", "前后端", "网络", "云与部署", "人工智能"];
const strata = layers.map((name, i) => {
  const y = 250 - i * 27, w = 300 - i * 22, x = 170 - w / 2;
  return `<rect x="${x}" y="${y}" width="${w}" height="22" rx="11" class="s${i % 4}"/><text x="170" y="${y + 15.5}">${name}</text>`;
}).join("");

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<style>
/* VOICE: a calm, patient lecture; sparse words, nothing shouts.
   IDEA: the site's polar night: every layer of a computer stacked like strata under a night sky.
   PICTURE: a stack of rounded layers, hardware at the base, AI on top, an aurora behind.
   COLOUR and TYPE: the site's own: white / #191b1d, ink #202020 / #e9e7e2, one aurora teal; rounded face throughout.
   LAYOUT: cover band, then one reading column; a section index beside it on wide screens. */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#191b1d);--panel:light-dark(#f6f6f4,#24272a);--ink:light-dark(#202020,#e9e7e2);--muted:light-dark(#6c6c6c,#aaa9a4);--line:light-dark(#e2e2df,#3d4143);--accent:light-dark(#1f7a6a,#8fd3c1);--night:#101418;--round:"PolarRounded","Yuanti SC","Hiragino Maru Gothic ProN","Arial Rounded MT Bold","PingFang SC","Microsoft YaHei",sans-serif;--mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:24px}
body{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.85 var(--round);overflow-x:clip;-webkit-font-smoothing:antialiased}
.cover{background:radial-gradient(120% 90% at 80% 0%,#1d3a3a 0%,transparent 55%),radial-gradient(90% 70% at 10% 10%,#1b2436 0%,transparent 60%),var(--night);color:#eef1ee;padding:clamp(36px,6vw,80px) max(5vw,18px);display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:center}
.cover h1{font-size:clamp(32px,5vw,50px);line-height:1.1;margin:0 0 .3em;font-weight:600;text-wrap:balance}
.cover h1 small{display:block;font-size:.5em;font-weight:400;color:#b9c7c2;margin-top:.5em}
.cover p{color:#c7cfcc;margin:0;max-width:34em}
.cover svg{width:100%;height:auto;max-height:340px}
.cover svg text{font:600 12.5px var(--round);text-anchor:middle;fill:#0f1416}
.s0{fill:#e9e7e2}.s1{fill:#cfe7df}.s2{fill:#a9d9cb}.s3{fill:#8fd3c1}
.aurora{fill:none;stroke:#8fd3c1;stroke-width:2;opacity:.5;stroke-linecap:round}
.stars circle{fill:#fff}
.wrap{display:grid;grid-template-columns:minmax(0,760px);justify-content:center;gap:56px;padding:clamp(28px,4vw,56px) max(5vw,18px) 96px}
nav.index{display:none}
@media(min-width:1180px){.wrap{grid-template-columns:200px minmax(0,760px)}nav.index{display:block;position:sticky;top:24px;align-self:start;max-height:calc(100vh - 48px);overflow:auto;font-size:13.5px;line-height:1.5}nav.index a{display:block;padding:5px 10px;border-radius:10px;color:var(--muted);text-decoration:none}nav.index a:hover{color:var(--ink)}nav.index a.on{color:var(--ink);background:var(--panel)}}
article h2{font-size:28px;line-height:1.25;margin:2.4em 0 .7em;padding-top:1.2em;border-top:1px solid var(--line);font-weight:600}
article h2:first-of-type{margin-top:0;border:0;padding:0}
article h3{font-size:20px;margin:1.9em 0 .5em;font-weight:600}
article p,article li{max-width:42em}
article a{color:var(--accent);text-underline-offset:3px}
article strong{font-weight:600;color:var(--ink);background:linear-gradient(transparent 62%,color-mix(in srgb,var(--accent) 22%,transparent) 0)}
blockquote{margin:1.4em 0;padding:14px 20px;border-radius:16px;background:var(--panel);color:var(--muted)}
blockquote p{margin:.3em 0}
hr{display:none}
.scroll{overflow-x:auto;margin:1.2em 0;border:1px solid var(--line);border-radius:16px}
table{border-collapse:collapse;width:100%;font-size:14.5px;line-height:1.6}
th,td{padding:9px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}
th{background:var(--panel);font-weight:600;white-space:nowrap}
tr:last-child td{border-bottom:0}
code{font-family:var(--mono);font-size:.88em;background:var(--panel);padding:.1em .4em;border-radius:6px;overflow-wrap:anywhere}
.code{position:relative;margin:1.2em 0;background:var(--panel);border-radius:16px}
.code pre{margin:0;padding:18px 20px;overflow-x:auto;font-size:13.5px;line-height:1.65}
.code pre code{background:none;padding:0;overflow-wrap:normal;font-size:inherit}
.code .lang{position:absolute;top:8px;left:20px;font-size:12px;color:var(--muted)}
.code:has(.lang) pre{padding-top:32px}
.copy{position:absolute;top:6px;right:8px;font:13px var(--round);color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:999px;padding:4px 12px;min-height:30px;cursor:pointer}
.copy:hover,.copy:focus-visible{color:var(--ink);outline:none;border-color:var(--muted)}
.diagram{margin:1.4em 0;padding:18px;border:1px solid var(--line);border-radius:18px;overflow-x:auto;text-align:center}
.diagram pre.mermaid{margin:0;font-family:var(--round);color:var(--muted);white-space:pre;text-align:left;font-size:13px}
.diagram pre.mermaid[data-processed]{text-align:center;white-space:normal}
.diagram svg{max-width:100%;height:auto}
footer{color:var(--muted);font-size:13.5px;text-align:center;padding:0 18px 48px}
@media(max-width:700px){.diagram svg{min-width:520px}.cover{grid-template-columns:1fr}.cover svg{max-height:240px}article h2{font-size:24px}body{font-size:16px}table{font-size:13.5px}th,td{padding:8px 10px}}
@media(prefers-reduced-motion:no-preference){.aurora{animation:drift 9s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(14px);opacity:.25}}}
</style>
</head>
<body>
<header class="cover">
  <div><h1>${escape(main)}${sub ? `<small>${escape(sub)}</small>` : ""}</h1>${lead.map(line => `<p>${escape(line)}</p>`).join("")}</div>
  <svg viewBox="0 0 340 290" role="img" aria-label="从硬件到人工智能的八层">
    <g class="stars">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 340}" cy="${(i * 53) % 120}" r="${i % 3 ? 0.8 : 1.4}" opacity="${0.3 + (i % 5) / 8}"/>`).join("")}</g>
    <path class="aurora" d="M10 40 C 90 0, 160 80, 330 22"/><path class="aurora" d="M0 70 C 120 30, 210 100, 340 52" style="animation-delay:-4s"/>
    ${strata}
  </svg>
</header>
<div class="wrap">
  <nav class="index" aria-label="章节"></nav>
  <article>${body}</article>
</div>
<footer>星球的极夜 · 讲义</footer>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js"></script>
<script>
{
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  if (window.mermaid) {
    mermaid.initialize({ startOnLoad: false, theme: dark ? "dark" : "neutral", fontFamily: getComputedStyle(document.body).fontFamily, securityLevel: "strict", flowchart: { htmlLabels: true, curve: "basis" } });
    mermaid.run({ querySelector: "pre.mermaid" }).catch(() => {});
  }
  for (const button of document.querySelectorAll(".copy")) button.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(button.parentElement.querySelector("code").textContent); button.textContent = "已复制"; }
    catch { button.textContent = "请手动选择"; }
    setTimeout(() => { button.textContent = "复制"; }, 1600);
  });
  const nav = document.querySelector("nav.index");
  const sections = [...document.querySelectorAll("article h2")].filter(h => h.id !== "目录");
  nav.innerHTML = sections.map(h => '<a href="#' + encodeURIComponent(h.id) + '"></a>').join("");
  nav.querySelectorAll("a").forEach((a, i) => { a.textContent = sections[i].textContent; });
  const links = [...nav.querySelectorAll("a")];
  const spy = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) links.forEach((a, i) => a.classList.toggle("on", sections[i] === entry.target));
  }, { rootMargin: "0px 0px -75% 0px" });
  sections.forEach(s => spy.observe(s));
}
</script>
</body>
</html>
`;
writeFileSync(output, html);
console.log(`${output}: ${(html.length / 1024).toFixed(0)} KB`);
