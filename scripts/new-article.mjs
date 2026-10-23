import fs from "node:fs";
import path from "node:path";
const [slug,title] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || /[\r\n]/.test(title)) {
  console.error('用法：npm run new:article -- my-first-note "我的第一篇随笔"');
  process.exit(1);
}
const date = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai"}).format(new Date()).replaceAll("-", ".");
const filename=path.join("content/articles",`${slug}.md`);
const template=`---\ntitle: ${title}\ncategory: 生活随笔\ndate: ${date}\nexcerpt: 在这里写一两句文章摘要。\nexample: false\ndraft: true\n---\n\n在这里开始写作，每个自然段之间留一个空行。\n\n## 一个小标题\n\n写完后把顶部 draft: true 改成 draft: false，保存并重启 npm run dev 即可预览。\n`;
try { fs.writeFileSync(filename,template,{flag:"wx"}); console.log(`已创建草稿：${filename}\n请编辑后将 draft 改为 false。已有文件不会被覆盖。`); }
catch(error) { console.error(error.code === "EEXIST" ? "同名文章已存在，请换一个英文文件名。" : "无法创建文章，请检查目录权限。");process.exit(1); }
