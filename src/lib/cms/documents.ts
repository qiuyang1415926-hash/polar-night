import {defaultResearch} from "../research";
import {examplePhotoCategory} from './example-photos';
import {exampleArticleCategory} from './example-articles';
import {defaultHome,type HomeContent} from "../home";
import type { MusicTrack,DailyNote,Topic } from "../site-content";
import type { Album } from "../media-library";
import { defaultResources, type Resource } from "../resources";
import type { Video } from "../media";
export const contentKinds = ["resource", "video", "profile", "album", "music", "journal", "topic", "research", "home", "reading", "board", "link"] as const;
export type ContentKind = typeof contentKinds[number];
export const contentLabels: Record<ContentKind,string> = {resource:"资料",video:"视频",home:"首页",profile:"了解 · 个人介绍",album:"相册集",music:"音乐",journal:"每日随记",topic:"分类与模块",research:"趣味",reading:"书单 · 推荐",board:"展板",link:"链接 · 网站与项目"};
/** Something read (or watched) recently, with a few words on why it is worth it. */
export type ReadingType="book"|"article"|"paper"|"film"|"anime"|"manga";
/** Anime and manga appear in elaina's space; everything else on the home page and /reading. */
export const readingTypes:ReadingType[]=["book","article","paper","film","anime","manga"];
export const isStory=(type:string)=>type==="anime"||type==="manga";
/** The Board: a daily exhibition of short pieces, read in full on /board without clicking in. */
export const boardFormats=["poem","prose","article","quote","picture","plan"] as const;
export type BoardFormat=typeof boardFormats[number];
export type BoardPiece={title:string;date:string;format:BoardFormat;author:string;source:string;body:string;translation:string;words:string;note:string;image:string;link:string;objectPath?:string;fileUrl?:string};
/** A website or a GitHub project on the 资料 page, with the author's own write-up beside it. */
export type LinkCard={title:string;url:string;tag:string;note:string};
export type Reading={title:string;author:string;type:ReadingType;date:string;link:string;cover:string;rating:string;note:string;quote?:string;status?:string};
export type Profile = { personalName?:string; heroImage?:string; heroAlt?:string; heroCaption?:string; photoGallery?:string; displayName:string; englishName:string; identity:string; bio:string; interests:string; quote:string; avatar:string; website:string;
 /** Longer Markdown with images, shown below the bio. */ story?:string;
 /** One milestone per line: "2024 · 进入大学". */ timeline?:string;
 /** One way to reach you per line: "Email | hi@example.com", "GitHub | https://github.com/you", "WeChat | your-id". */ contacts?:string;
 /** What you are up to, one per line: "Reading · 《三体》". */ now?:string;
 /** Small things about you, one per line, shown as sticky notes. */ facts?:string;
 /** Career page fields (all optional, English recommended). One line, shown under your name on the home page. */ headline?:string;
 /** "Hefei, China". */ location?:string;
 /** One per line: "2022 – 2026 · University of Science and Technology of China · B.S. in Physics". */ education?:string;
 /** One per line: "2025 · Lab or company · Role · what you did". */ experience?:string;
 /** Selected work, one per line: "Title | one-line description | link | tag". Empty shows the built-in list. */ projects?:string;
 /** One group per line: "Languages · Python, C, TypeScript". */ skills?:string;
 /** One per line: "2024 · Award or honour". */ awards?:string;
 /** A link to your CV / résumé PDF (an uploaded resource or HTTPS). */ cv?:string };
export type ResearchWork={title:string;description:string;mode:"code"|"game"|"note"|"life"|"section";language:string;code:string;link:string;section?:string};
export type ContentData = Resource | Video | Profile | Album | MusicTrack | DailyNote | Topic | ResearchWork | HomeContent | Reading | BoardPiece | LinkCard;
export type DocumentBody = { version:1; kind:ContentKind; data:ContentData; order:number };
export type ContentEntry = { id:string; title:string; status:"draft"|"published"|"archived"; updated_at:string; slug?:string; created_at?:string; document:DocumentBody };
export const defaultProfile: Profile = {personalName:"",displayName:"星球的极夜",englishName:"A PERSONAL SPACE",identity:"在文字、影像与好奇心之间。",bio:"你好，欢迎来到我的数字空间。\n\n在这里，写下思考，收藏光影，学习语言，也探索科学与日常之间那些有趣的联系。",interests:"文学、摄影、语言与科学",quote:"保持好奇，缓慢生长。",avatar:"",website:""};
export function isContentKind(value:string):value is ContentKind {return contentKinds.some(kind=>kind===value);}
export function contentCategory(kind:ContentKind){return `cms:${kind}`;}
/** Private notes from the studio's Personal module: always drafts, never listed as articles. */
export const personalCategory="cms:personal";
export function isManagedCategory(category:string){return category===personalCategory||category===exampleArticleCategory||category===examplePhotoCategory||contentKinds.some(kind=>contentCategory(kind)===category);}
export function manifestSlug(kind:ContentKind){return `cms-${kind}-index`;}
export function isManagedSlug(slug:string){return slug.startsWith("cms-");}
export function defaultDocuments(kind:ContentKind, videos:Video[]):{slug:string;document:DocumentBody}[] {
 const data:ContentData[]=["music","journal","topic","reading","board","link"].includes(kind)?[]:kind==="research"?defaultResearch:kind==="home"?[defaultHome]:kind==="album"?[{title:"光影练习",description:"一本用于展示浏览方式的示例相册。山川、林间与花的片刻，也让照片与短片在同一页相遇。",cover:"photo:local-mountain",items:["photo:local-mountain","photo:local-forest","photo:local-dawn","video:cms-video-default-1"]}]:kind==="resource"?defaultResources:kind==="video"?videos.map(video=>({...video,poster:video.poster??"",source:video.source??"",sourceLabel:video.sourceLabel??""})):[defaultProfile];
 return data.map((item,i)=>({slug:kind==="profile"?"cms-profile-identity":`cms-${kind}-default-${i+1}`,document:{version:1,kind,data:item,order:i}}));
}
export function documentTitle(data:ContentData){return "displayName" in data?data.displayName:data.title;}

export function managedCategoryFilter(){return `(${[...contentKinds.map(contentCategory),examplePhotoCategory,exampleArticleCategory,personalCategory].map(category=>`"${category}"`).join(",")})`;}
