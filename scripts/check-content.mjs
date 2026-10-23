import fs from "node:fs";
import path from "node:path";
const problems=[];
const media=JSON.parse(fs.readFileSync('content/media.json','utf8'));
for(const type of ['photos','videos']) {
 if(!Array.isArray(media[type])) {problems.push(`${type} 必须是列表`);continue;}
 const seen=new Set();
 for(const item of media[type]) {
  if(!item.title || !item.src) problems.push(`${type} 中的条目缺少标题或路径`);
  if(type==='photos' && !item.alt) problems.push(`${item.title}: 图片缺少 alt 描述`);
  if(seen.has(item.src)) problems.push(`重复媒体路径：${item.src}`);
  seen.add(item.src);
  for(const field of ['src','poster','captions']) if(item[field]) {
   const src=item[field];
   if(!src.startsWith('/') || src.startsWith('//') || src.includes('..')) problems.push(`${item.title}: ${field} 请使用 /uploads/ 开头的本地路径`);
   else if(!fs.existsSync(path.join('public',src))) problems.push(`${item.title}: 找不到 public${src}`);
  }
  if(type==='videos' && item.src && !item.src.toLowerCase().endsWith('.mp4')) problems.push(`${item.title}: 视频请使用 MP4 文件`);
  if(item.source && !/^https:\/\//.test(item.source)) problems.push(`${item.title}: 来源链接应以 https:// 开头`);
 }
}
for(const file of fs.readdirSync('content/articles').filter(name=>name.endsWith('.md'))) {
 const raw=fs.readFileSync(path.join('content/articles',file),'utf8').replace(/\r\n/g,'\n');
 const match=raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
 if(!match) {problems.push(`${file}: 缺少文章头部`);continue;}
 for(const field of ['title','category','date','excerpt','draft','example']) if(!new RegExp(`^${field}: .+`,'m').test(match[1])) problems.push(`${file}: 缺少 ${field}`);
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(file)) problems.push(`${file}: 文件名应使用英文小写、数字与短横线`);
 if(!match[2].trim()) problems.push(`${file}: 正文为空`);
}
if(problems.length) { console.error(problems.join('\n'));process.exit(1); }
console.log(`内容检查通过：${media.photos.length} 张图片，${media.videos.length} 段视频，${fs.readdirSync('content/articles').filter(f=>f.endsWith('.md')).length} 篇文章。`);
