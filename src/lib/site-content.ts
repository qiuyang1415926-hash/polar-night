export type MusicTrack = {title:string;artist:string;description:string;src:string;objectPath:string;cover:string};
export type DailyNote = {title:string;date:string;body:string};
export type Topic = {title:string;description:string;scope:"writing"|"resource"};
export type PublicTopic = Topic & {key:string};
export type PublicTrack = MusicTrack & {slug:string;url:string};
export function validDate(value:string){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;}
export function shanghaiDate(value:string){return new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai"}).format(new Date(value));}
export function topicKey(slug:string){return `topic:${slug.replace(/^cms-topic-/,"")}`;}
export function topicLabel(value:string,topics:PublicTopic[]){return value.startsWith("topic:")?topics.find(topic=>topic.key===value)?.title??"未分类":value;}
export type ActivityItem={id:string;title:string;description:string;url:string;kind:"文章"|"照片"|"视频"|"资料"|"随记"|"相册"|"音乐"|"页面"|"趣味"|"书单";date:string|null;external?:boolean;preview?:string};

export function contentAddedDate(value:string|null|undefined,example=false){return !example&&value&&Number.isFinite(Date.parse(value))?shanghaiDate(value):null;}
