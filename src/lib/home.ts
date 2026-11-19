import type {Locale} from "./i18n";
export type HomeContent={title:string;intro:string;heroImage:string;heroAlt:string;heroCaption:string;spaceTitle:string;spaceBody:string;quote:string;quoteBy:string;
 /** Optional English reading, edited beside the Chinese fields in the studio. */
 titleEn?:string;spaceTitleEn?:string;spaceBodyEn?:string;quoteEn?:string;quoteByEn?:string;heroAltEn?:string};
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
export function localizeHome(content:HomeContent,locale:Locale):HomeContent{
 if(locale==="zh")return content;
 const result={...content};
 for(const [zh,en,studio] of pairs){const written=content[studio]?.trim();if(written)result[zh]=written;else if(content[zh]===defaultHome[zh])result[zh]=defaultEnglish[en];}
 return result;
}
