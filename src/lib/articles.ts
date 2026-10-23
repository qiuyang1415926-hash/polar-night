import fs from "node:fs";
import path from "node:path";

export type Article = {
  addedAt?: string | null;
  slug: string;
  title: string;
  category: string;
  section?: "writing" | "elaina";
  date: string;
  readingTime: string;
  excerpt: string;
  body: string;
  example: boolean;
};

const directory = path.join(process.cwd(), "content/articles");
function readArticle(filename: string): Article | null {
  const raw = fs.readFileSync(path.join(directory, filename), "utf8");
  const match = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${filename}: 缺少文章头部，请参考 docs/content-guide.md。`);
  const meta = Object.fromEntries(match[1].split("\n").filter(Boolean).map(line => {
    const index = line.indexOf(":");
    if (index < 1) throw new Error(`${filename}: 文章头部应为“字段: 内容”。`);
    return [line.slice(0,index).trim(), line.slice(index+1).trim()];
  }));
  if (!["true", "false"].includes(meta.draft) || !["true", "false"].includes(meta.example)) throw new Error(`${filename}: draft 与 example 只能填写 true 或 false。`);
  if (meta.draft === "true") return null;
  for (const key of ["title", "category", "date", "excerpt"]) if (!meta[key]) throw new Error(`${filename}: 缺少 ${key}。`);
  const slug = filename.slice(0,-3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${filename}: 文件名请使用英文小写、数字和短横线。`);
  if (!/^\d{4}\.\d{2}\.\d{2}$/.test(meta.date)) throw new Error(`${filename}: 日期格式应为 YYYY.MM.DD。`);
  const body = match[2].trim();
  if (!body) throw new Error(`${filename}: 正文不能为空。`);
  const chineseCharacters = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latinWords = (body.match(/[A-Za-zÀ-ÿ]+/g) ?? []).length;
  return { slug, title:meta.title, category:meta.category, date:meta.date, excerpt:meta.excerpt, body, example:meta.example === "true", readingTime:`${Math.max(1,Math.ceil(chineseCharacters/300+latinWords/200))} 分钟` };
}
export const articles: Article[] = fs.readdirSync(directory).filter(file=>file.endsWith(".md")).map(readArticle).filter((article): article is Article => article !== null).sort((a,b)=>b.date.localeCompare(a.date));
