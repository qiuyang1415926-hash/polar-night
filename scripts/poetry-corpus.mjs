// 把网站上已公开的文章导出成 poetry/data/corpus.txt，给 C 程序当语料。
// 用法：npm run poetry:corpus
// 只读取 status=published 的文章（与 /writing 页面相同的筛选），用 .env.local 里的公开 key，受 RLS 限制。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** 去掉 Markdown 记号、网址和空白，只留下纯文字；每个段落一行。 */
export function cleanArticle(body) {
  return body
    .replace(/```[\s\S]*?```/g, "")             // 代码块
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, "") // 公式
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")        // 图片
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")     // 链接只留文字
    .replace(/<[^>]+>/g, "")                     // HTML 标签
    .replace(/https?:\/\/\S+/g, "")              // 裸网址
    .split("\n")
    .map(line => line.replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/, "").replace(/[*_`~]/g, "").replace(/[\s　]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(fs.readFileSync(file, "utf8").split("\n").filter(line => /^\s*[A-Z_]+=/.test(line)).map(line => {
    const at = line.indexOf("=");
    return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^["']|["']$/g, "")];
  }));
}

async function main() {
  const env = { ...readEnv(".env.local"), ...process.env };
  const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw Error("找不到 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY（.env.local）");
  const response = await fetch(`${url}/rest/v1/site_posts?select=title,category,body&status=eq.published&order=published_on.asc`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!response.ok) throw Error(`读取文章失败：HTTP ${response.status}`);
  // "cms:" 开头的是网站自己的栏目数据、示例文章和私人笔记，不算文章。
  const articles = (await response.json()).filter(post => !post.category.startsWith("cms:"));
  const text = articles.map(post => cleanArticle(post.body)).filter(Boolean).join("\n") + "\n";
  const out = path.join("poetry", "data", "corpus.txt");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  console.log(`已导出 ${articles.length} 篇公开文章，${[...text].length} 个字符 → ${out}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exit(1); });
