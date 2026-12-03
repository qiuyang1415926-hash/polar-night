export type LibraryItem = {
  location?:import("./locations").MemoryLocation; id:string; kind:"photo"|"video"; src:string; previewSrc?:string; /** A small copy for grids and maps; the viewer still opens src (or previewSrc in the studio). */ thumbSrc?:string; adminThumbSrc?:string; poster?:string;
  title:string; alt:string; note:string; english?:string; addedAt:string|null; /** The date shown to visitors: a photo's chosen date, or none. Upload times are never shown. */ date?:string|null;
  source?:string; sourceLabel?:string; example?:boolean; status?:"draft"|"published"|"archived";
};
export type Album = { title:string; description:string; cover:string; items:string[] };
export type PublicAlbum = Album & {slug:string;order:number};
export function isMediaReference(value:string){return /^(?:photo:(?:[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|local-[a-z0-9-]+)|video:cms-video-(?:default-\d+|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}))$/i.test(value);}
export function resolveAlbumItems(album:Album,items:LibraryItem[]){
  const byId=new Map(items.map(item=>[item.id,item]));
  return album.items.map(id=>byId.get(id)).filter((item):item is LibraryItem=>Boolean(item));
}
export function albumCover(album:Album,items:LibraryItem[]){
  const selected=resolveAlbumItems(album,items);
  return selected.find(item=>item.id===album.cover)??selected[0]??null;
}
export function sortByAdded(items:LibraryItem[],direction:"newest"|"oldest"){
  return [...items].sort((a,b)=>{
    // Local examples have no real upload date. Keep them last without inventing one.
    if(!a.addedAt&&!b.addedAt)return a.id.localeCompare(b.id);
    if(!a.addedAt)return 1;if(!b.addedAt)return -1;
    return (direction==="newest"?-1:1)*(Date.parse(a.addedAt)-Date.parse(b.addedAt))||a.id.localeCompare(b.id);
  });
}
export function formatAdded(value:string|null,locale:"zh"|"en"="zh"){return value?new Intl.DateTimeFormat(locale==="en"?"en-GB":"zh-CN",{year:"numeric",month:locale==="en"?"short":"2-digit",day:"2-digit",timeZone:"Asia/Shanghai"}).format(new Date(value)):locale==="en"?"Sample":"示例素材";}

const sitePhoto=/^(\/api\/media\/[0-9a-f-]{36})(?:\?w=\d+)?$/i;
/** A site photo link that already asks for a resized copy (?w=…), so the server can also give 480 or 960 px. */
export function isResizablePhoto(url:string){return sitePhoto.test(url)&&url.includes("?w=");}
/** A site photo link (/api/media/<id>) asks for its grid-sized copy; any other address is returned as it is. */
export function gridSrc(url:string){return sizedPhotoSrc(url,960);}
/** The smallest resized copy at least `width` wide (480 or 960); the 960 copy stands in for anything larger. */
/** Where the viewer's "download" button points: a site photo is sent as an attachment, anything else as it is. */
export function downloadSrc(url:string){const match=sitePhoto.exec(url);return match?`${match[1]}?download=1`:url;}
/** A file name for a download, from the photo's title (characters file systems dislike are dropped). */
export function downloadName(title:string,id:string){const base=title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").trim().slice(0,80);return base||id.replace(/^photo:/,"photo-");}
export function sizedPhotoSrc(url:string,width:number){const match=sitePhoto.exec(url);return match?`${match[1]}?w=${width<=480?480:960}`:url;}
