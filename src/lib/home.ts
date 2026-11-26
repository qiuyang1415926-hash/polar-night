import type {Locale} from "./i18n";
export type HomeContent={title:string;intro:string;heroImage:string;heroAlt:string;heroCaption:string;spaceTitle:string;spaceBody:string;quote:string;quoteBy:string;
 /** Optional English reading, edited beside the Chinese fields in the studio. */
 titleEn?:string;
 /** More taglines for the title to cycle through: one per line, "｜" breaks a line. */ altTitles?:string;altTitlesEn?:string;spaceTitleEn?:string;spaceBodyEn?:string;quoteEn?:string;quoteByEn?:string;heroAltEn?:string;
 /** The small notice beside the home title: a heading and one tip per line ([text](/path) makes a link). Empty uses the built-in guide. */
 guideTitle?:string;guide?:string;guideTitleEn?:string;guideEn?:string;
 /** Photos for the home photo wall, one address per line, in order; empty shows the latest photos. */
 momentPhotos?:string};
export const defaultHome:HomeContent={title:"为好奇心，\n留一处栖息之地。",intro:"Welcome to my digital garden.\nA place for thoughts, photographs and languages,\nand for the quiet connections between science and everyday life.",heroImage:"/images/mountain.jpg",heroAlt:"静谧湖面倒映着山峰与小屋",heroCaption:"A moment of stillness",spaceTitle:"极夜之后，仍有天光",spaceBody:"太阳隐入地平线之后，时间仿佛学会了放慢。\n我愿把这里留给那些尚未说完的话、偶然相逢的光，以及一直不肯熄灭的好奇心。\n\n极夜并非光的终点。风从更远的地方来，极光把沉默的天空，写成一封缓慢展开的信。",quote:"你要效仿那些手擎火炬为自己照路的人",quoteBy:"纪德"};
/** English for the default Chinese copy above. */
const defaultEnglish={title:"A quiet place\nfor curiosity to rest.",heroAlt:"A still lake reflecting mountains and a small cabin",spaceTitle:"After the polar night, there is still light",spaceBody:"Once the sun slips below the horizon, time seems to learn how to slow down.\nI keep this place for the things not yet said, the light met by chance, and a curiosity that refuses to go out.\n\nThe polar night is not where light ends. Wind arrives from somewhere farther away, and the aurora turns a silent sky into a letter that opens slowly.",quote:"Be like those who carry a torch to light their own way.",quoteBy:"André Gide"};
type Pair=[zh:keyof HomeContent,en:keyof typeof defaultEnglish,studio:keyof HomeContent];
const pairs:Pair[]=[["title","title","titleEn"],["heroAlt","heroAlt","heroAltEn"],["spaceTitle","spaceTitle","spaceTitleEn"],["spaceBody","spaceBody","spaceBodyEn"],["quote","quote","quoteEn"],["quoteBy","quoteBy","quoteByEn"]];
/**
 * The home page as read in one language. English prefers what the studio wrote;
 * untouched default copy uses the built-in English; custom Chinese without an
 * English version is shown as written rather than guessed at.
 */
const builtIn={zh:["在漫长的夜里，\n收集微小的光。","好奇心，\n是不会熄灭的星。","慢慢地看，\n世界会回应你。","把今天的光，\n寄给以后的自己。","宇宙很大，\n也很近。"],en:["Collecting small lights\nthrough a long night.","Curiosity is a star\nthat never goes out.","Look slowly,\nand the world looks back.","Send today's light\nto your future self.","The universe is vast,\nand very near."]};
/** The title first, then the studio's extra taglines, or a few built-in ones. */
export function homeTitles(content:HomeContent,locale:Locale){
 const written=(locale==="en"?content.altTitlesEn:content.altTitles)?.split(/\n/).map(line=>line.trim()).filter(Boolean).map(line=>line.replace(/\s*[｜|]\s*/,"\n"))??[];
 return [content.title,...(written.length?written:builtIn[locale])];
}
/** The built-in guide, shown until the studio writes its own. */
export const defaultGuide={
 zh:{title:"本网站的食用指南",body:"点一下大标题，会换一句话。\n右上角的「搜索」能找到全站的文字、照片与资料。\n「外观」里可以换主题和字体，EN / 中 切换语言。\n打开 [音乐](/music)，换页时它会一直放下去。\n想说点什么，去 [信箱](/mailbox) 给我写一封信。"},
 en:{title:"How to enjoy this site",body:"Tap the big title for another line.\nSearch (top right) finds any writing, photo or resource here.\nAppearance changes the theme and font; EN / 中 switches language.\nOpen [Music](/music) — it keeps playing as you move between pages.\nWant to say something? Write to me through the [Mailbox](/mailbox)."},
};
/** The guide as read in one language: one tip per non-empty line, list markers stripped. */
export function homeGuide(content:HomeContent,locale:Locale){
 const zhBody=content.guide?.trim(),enBody=content.guideEn?.trim();
 const custom=locale==="en"?enBody||zhBody:zhBody;
 const title=(locale==="en"?content.guideTitleEn?.trim()||(enBody||!zhBody?"":content.guideTitle?.trim()):content.guideTitle?.trim())||defaultGuide[locale].title;
 const body=custom||defaultGuide[locale].body;
 return {title,tips:body.split("\n").map(line=>line.trim().replace(/^(?:[-*•·]|\d+[.、)])\s*/,"")).filter(Boolean)};
}
export function localizeHome(content:HomeContent,locale:Locale):HomeContent{
 if(locale==="zh")return content;
 const result={...content};
 for(const [zh,en,studio] of pairs){const written=content[studio]?.trim();if(written)result[zh]=written;else if(content[zh]===defaultHome[zh])result[zh]=defaultEnglish[en];}
 return result;
}
