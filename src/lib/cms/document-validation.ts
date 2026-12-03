import {resourceFilePath} from "./resource-file";
import {experimentSection,ideasSection} from "../research";
import { validDate } from "../site-content";
import { isMediaReference } from "../media-library";
import { type ContentKind, type DocumentBody, type ContentData, type ReadingType, readingTypes, boardFormats, type BoardFormat } from "./documents";
import { InputError,articleExcerpt } from "./validation";
import { linkName } from "../links";
export function safeExternalUrl(value:string){
 try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password;}catch{return false;}
}
export function safeMediaUrl(value:string,kind:"image"|"video"){
 if(kind==="image"&&/^\/api\/media\/[0-9a-f-]{36}$/i.test(value))return true;
 if(new RegExp(`^/images/[a-zA-Z0-9_-]+\\.${kind==="image"?"(?:jpg|jpeg|png|webp)":"(?:mp4|webm)"}$`,"i").test(value))return true;
 if(!safeExternalUrl(value))return false;
 const path=new URL(value).pathname;
 return (kind==="image"?/\.(jpg|jpeg|png|webp)$/i:/\.(mp4|webm)$/i).test(path);
}
export function validateDocument(kind:ContentKind,input:unknown):DocumentBody {
 if(!input||typeof input!=="object"||Array.isArray(input))throw new InputError("内容格式不正确。");
 const raw=input as Record<string,unknown>;
 if(!raw.data||typeof raw.data!=="object"||Array.isArray(raw.data))throw new InputError("请填写内容。");
 const data=raw.data as Record<string,unknown>;
 const field=(key:string,label:string,max:number,required=true)=>{
  if(typeof data[key]!=="string"||String(data[key]).length>max||(required&&!String(data[key]).trim()))throw new InputError(`${label}${required?"未填写或":""}超过长度限制。`);
  return String(data[key]).trim();
 };
 if(!Number.isInteger(raw.order)||Number(raw.order)<0||Number(raw.order)>100000)throw new InputError("排序须为 0–100000 的整数。");
 let result:ContentData;
 if(kind==="home"){
  const heroImage=field("heroImage","首页图片",2000,false);if(heroImage&&!safeMediaUrl(heroImage,"image"))throw new InputError("首页图片请使用照片库或 HTTPS 图片直链。");
  result={title:field("title","首页大标题",180),intro:field("intro","首页英文介绍",1500),heroImage,heroAlt:field("heroAlt","首页图片描述",500,false),heroCaption:field("heroCaption","首页图片附注",500,false),spaceTitle:field("spaceTitle","空间介绍标题",180),spaceBody:field("spaceBody","极夜与极光介绍",10000),quote:field("quote","页尾引言",1000),quoteBy:field("quoteBy","引言署名",180,false)};
  // English reading of the home page is optional; older saved documents simply lack these keys.
  const english=(key:string,label:string,max:number)=>data[key]===undefined?"":field(key,label,max,false);
  result={...result,altTitles:english("altTitles","更多标语",2000),altTitlesEn:english("altTitlesEn","英文版 · 更多标语",2000)};
  result={...result,titleEn:english("titleEn","英文版 · 首页大标题",180),heroAltEn:english("heroAltEn","英文版 · 图片画面描述",500),spaceTitleEn:english("spaceTitleEn","英文版 · 介绍标题",180),spaceBodyEn:english("spaceBodyEn","英文版 · 介绍正文",10000),quoteEn:english("quoteEn","英文版 · 页尾引言",1000),quoteByEn:english("quoteByEn","英文版 · 引言署名",180)};
  const moments=english("momentPhotos","光影片刻照片",4000),momentLines=moments.split(/\n/).map(line=>line.trim()).filter(Boolean);
  if(momentLines.length>12||momentLines.some(url=>!safeMediaUrl(url,"image")))throw new InputError("光影片刻照片最多 12 张，每行一个照片库或 HTTPS 图片地址。");
  result={...result,momentPhotos:moments};
  result={...result,guideTitle:english("guideTitle","食用指南 · 标题",60),guide:english("guide","食用指南 · 内容",2000),guideTitleEn:english("guideTitleEn","英文版 · 食用指南标题",80),guideEn:english("guideEn","英文版 · 食用指南内容",2000)};
 }else if(kind==="research"){
  if(!["code","game","note","life","section"].includes(String(data.mode)))throw new InputError("请选择栏目、笔记、内置生命游戏、代码或 HTML 小游戏。");
  const mode=data.mode as "code"|"game"|"note"|"life"|"section";
  const optional=(key:string,label:string,max:number)=>data[key]===undefined?"":field(key,label,max,false);
  const link=optional("link","相关链接",2000);if(link&&!safeExternalUrl(link))throw new InputError("相关链接须为 HTTPS。");
  const section=mode==="section"?"":data.section===undefined?(mode==="note"?ideasSection:experimentSection):field("section","所属栏目",120);
  if(section&&!/^cms-research-(?:default-[12]|[0-9a-f-]{36})$/i.test(section))throw new InputError("请从已有趣味栏目中选择所属栏目。");
  result={title:field("title","标题",180),description:field("description","介绍或正文",5000,mode!=="section"),mode,section,language:optional("language","代码语言",60),code:["code","game"].includes(mode)?field("code","代码",80000):"",link:mode==="section"?"":link};
 }else if(kind==="music"){
  const src=field("src","音乐地址",2000,false),objectPath=field("objectPath","音乐文件",160,false),cover=field("cover","音乐封面",2000,false);
  if(src&&(!safeExternalUrl(src)||!new URL(src).pathname.match(/\.(mp3|wav|ogg|m4a)$/i)))throw new InputError("音乐直链须为 HTTPS 的 MP3、WAV、OGG 或 M4A 地址。");
  if(objectPath&&!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(mp3|wav|ogg|m4a)$/i.test(objectPath))throw new InputError("音乐文件路径不正确。");
  if(!src&&!objectPath)throw new InputError("请上传音乐或填写可播放的音乐直链。");
  if(src&&objectPath)throw new InputError("上传文件与外部直链请选择一种。");
  if(cover&&!safeMediaUrl(cover,"image"))throw new InputError("请使用已发布照片地址或图片直链作为封面。");
  result={title:field("title","音乐名称",180),artist:field("artist","音乐人",180,false),description:field("description","音乐手记",5000,false),src,objectPath,cover};
 }else if(kind==="reading"){
  const type=(readingTypes as string[]).includes(String(data.type))?data.type as ReadingType:"book";
  const status=["done","ongoing","plan"].includes(String(data.status))?String(data.status):"done";
  const date=data.date===undefined?"":field("date","读完日期",10,false);if(date&&!validDate(date))throw new InputError("请填写有效的日期。");
  const link=data.link===undefined?"":field("link","链接",2000,false);if(link&&!safeExternalUrl(link))throw new InputError("链接须为 HTTPS。");
  const cover=data.cover===undefined?"":field("cover","封面",2000,false);if(cover&&!safeMediaUrl(cover,"image"))throw new InputError("封面请使用已发布照片地址或 HTTPS 图片直链。");
  const rating=["1","2","3","4","5"].includes(String(data.rating))?String(data.rating):"";
  result={title:field("title","书名或篇名",180),author:data.author===undefined?"":field("author","作者",180,false),type,date,link,cover,rating,note:data.note===undefined?"":field("note","推荐语",3000,false),quote:data.quote===undefined?"":field("quote","台词 / 金句",300,false),status};
 }else if(kind==="board"){
  if(!(boardFormats as readonly string[]).includes(String(data.format)))throw new InputError("请选择展品形式：诗歌、散文、文章、摘句、图片或安排。");
  const format=data.format as BoardFormat;
  const date=field("date","展出日期",10);if(!validDate(date))throw new InputError("请填写有效的展出日期。");
  const optional=(key:string,label:string,max:number)=>data[key]===undefined?"":field(key,label,max,false);
  const image=optional("image","图片",2000);if(image&&!safeMediaUrl(image,"image"))throw new InputError("图片请使用照片库或 HTTPS 图片直链。");
  if(format==="picture"&&!image)throw new InputError("图片展品请先选择一张图片。");
  const link=optional("link","原文链接",2000);if(link&&!safeExternalUrl(link))throw new InputError("原文链接须为 HTTPS。");
  const objectPath=optional("objectPath","附件",160);if(objectPath&&!resourceFilePath.test(objectPath))throw new InputError("附件路径不正确。");
  const body=field("body","正文",40000,format!=="picture"&&!objectPath);
  const title=optional("title","标题",180)||(format==="plan"?"最近想做的事":"")||Array.from(body.split("\n")[0]).slice(0,40).join("")||"无题";
  result={format,date,title,body,author:optional("author","作者",180),source:optional("source","出处",300),translation:optional("translation","译文",40000),words:optional("words","生词注释",4000),note:optional("note","博主按语",3000),image,link,...(objectPath?{objectPath}:{})};
 }else if(kind==="link"){
  const url=field("url","网址",2000);if(!safeExternalUrl(url))throw new InputError("网址请填写完整的 HTTPS 地址。");
  const optional=(key:string,label:string,max:number)=>data[key]===undefined?"":field(key,label,max,false);
  result={title:optional("title","名称",180)||linkName(url),url,tag:optional("tag","标签",60),note:optional("note","介绍",5000)};
 }else if(kind==="journal"){
  const date=field("date","随记日期",10);if(!validDate(date))throw new InputError("请填写有效的随记日期。");
  result={title:field("title","随记标题",180),date,body:field("body","随记内容",10000)};
 }else if(kind==="topic"){
  if(!["writing","resource"].includes(String(data.scope)))throw new InputError("请选择写作或资料栏目。");
  result={title:field("title","主题名称",60),description:field("description","主题介绍",1000,false),scope:data.scope as "writing"|"resource"};
 }else if(kind==="album"){
  if(!Array.isArray(data.items)||data.items.length>500||data.items.some(item=>typeof item!=="string"||!isMediaReference(item)))throw new InputError("相册最多收录 500 项，请从影像库选择照片或视频。");
  if(new Set(data.items).size!==data.items.length)throw new InputError("同一相册不能重复加入同一项影像。");
  const cover=field("cover","相册封面",120,false);
  if(cover&&!data.items.includes(cover))throw new InputError("封面必须是本相册中的影像。");
  result={title:field("title","相册名称",180),description:field("description","相册说明",5000,false),cover,items:data.items as string[]};
 }else if(kind==="resource"){
  const url=field("url","资源网址",2000,false);if(url&&!safeExternalUrl(url))throw new InputError("资源网址请填写完整的 HTTPS 地址。");
  const body=data.body===undefined?"":field("body","资料正文",100000,false),title=field("title","资源名称",180);
  const objectPath=data.objectPath===undefined?"":field("objectPath","资料文件",160,false);
  if(objectPath&&!resourceFilePath.test(objectPath))throw new InputError("资料文件路径不正确。");
  if(!url&&!body&&!objectPath)throw new InputError("请上传文件、填写资源网址或资料正文，至少选择一种。");
  const description=data.description===undefined?"":field("description","资源介绍",1000,false);
  result={title,description:description||articleExcerpt(body,title),category:field("category","资源分类",60),label:data.label===undefined?"":field("label","语言或标签",100,false),url,...(objectPath?{objectPath}:{}),...(body?{body}:{})};
 }else if(kind==="video"){
  const src=field("src","视频地址",2000);if(!safeMediaUrl(src,"video")&&!safeExternalUrl(src))throw new InputError("请填写 HTTPS 视频网址，或 /images/ 下的 MP4 / WebM 路径。");
  const poster=field("poster","封面地址",2000,false);if(poster&&!safeMediaUrl(poster,"image"))throw new InputError("封面请使用已发布照片地址或 HTTPS 图片直链。");
  const source=field("source","来源网址",2000,false);if(source&&!safeExternalUrl(source))throw new InputError("来源网址须为 HTTPS。");
  result={title:field("title","视频标题",180),description:field("description","视频介绍",2000),src,poster,source,sourceLabel:field("sourceLabel","来源名称",180,false),example:data.example===true};
 }else{
  const avatar=field("avatar","头像地址",2000,false);if(avatar&&!safeMediaUrl(avatar,"image"))throw new InputError("头像请使用已发布照片地址或 HTTPS 图片直链。");
  const website=field("website","个人链接",2000,false);if(website&&!safeExternalUrl(website))throw new InputError("个人链接须为 HTTPS。");
  const extra:Record<string,string>={};for(const key of ["heroImage","heroAlt","heroCaption","photoGallery"]){extra[key]=typeof data[key]==="string"?field(key,key,key==="photoGallery"?20000:2000,false):"";}
  if(extra.heroImage&&!safeMediaUrl(extra.heroImage,"image"))throw new InputError("首页图片请使用照片库或 HTTPS 图片直链。");
  const gallery=extra.photoGallery.split(/\n/).map(line=>line.trim()).filter(Boolean);if(gallery.length>20||gallery.some(url=>!safeMediaUrl(url,"image")))throw new InputError("关于照片最多 20 张，每行一个照片地址。");
  result={...extra,personalName:typeof data.personalName==="string"?field("personalName","名字或昵称",100,false):"",displayName:field("displayName","展示名称",100),englishName:field("englishName","英文名称",100,false),identity:field("identity","一句话身份",180),bio:field("bio","自我介绍",10000),interests:field("interests","兴趣关键词",300,false),quote:field("quote","空间寄语",500,false),avatar,website,story:typeof data.story==="string"?field("story","更多关于我",20000,false):"",timeline:typeof data.timeline==="string"?field("timeline","时间线",5000,false):"",contacts:typeof data.contacts==="string"?field("contacts","联系方式",3000,false):"",now:typeof data.now==="string"?field("now","最近在做",3000,false):"",facts:typeof data.facts==="string"?field("facts","关于我的小事",5000,false):"",...career(data,field)};
 }
 const document:DocumentBody={version:1,kind,data:result,order:Number(raw.order)};
 if(JSON.stringify(document).length>100000)throw new InputError("内容过大，请精简代码或文字后保存。");
 return document;
}
export function parseDocument(kind:ContentKind,body:string):DocumentBody|null{
 try{const raw=JSON.parse(body);if(raw.version!==1||raw.kind!==kind)return null;return validateDocument(kind,raw);}catch{return null;}
}

/** The About page's career fields: plain text, each optional. The CV must be a site path or HTTPS. */
function career(data:Record<string,unknown>,field:(key:string,label:string,max:number,required?:boolean)=>string){
 const text=(key:string,label:string,max:number)=>typeof data[key]==="string"?field(key,label,max,false):"";
 const cv=text("cv","简历链接",2000);
 if(cv&&!/^\/[^/]/.test(cv)&&!/^https:\/\//i.test(cv))throw new InputError("简历链接请使用站内地址（/api/resources/…）或 HTTPS。");
 return {headline:text("headline","首页一句话",200),location:text("location","所在城市",100),education:text("education","教育经历",5000),experience:text("experience","经历",8000),projects:text("projects","作品",8000),skills:text("skills","技能",3000),awards:text("awards","荣誉",3000),cv};
}
