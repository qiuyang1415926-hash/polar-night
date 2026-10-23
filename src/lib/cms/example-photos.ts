import type {LibraryItem} from '../media-library';

export const examplePhotoCategory = 'cms:photo-examples';
export function examplePhotoSlug(id:string){return `cms-photo-example-${id.replace('photo:local-','')}`;}

// Visibility is kept separately from the bundled files, so removing an example
// survives refreshes and deployments without deleting the original asset.
export function applyExamplePhotoStates(items:LibraryItem[],rows:{slug:string;body:string}[]):LibraryItem[]{
 return items.map(item=>{
  const row=rows.find(row=>row.slug===examplePhotoSlug(item.id));
  if(!row)return item;
  try{
   const state:unknown=JSON.parse(row.body);
   if(state&&typeof state==='object'&&'version' in state&&state.version===1&&'mediaId' in state&&state.mediaId===item.id&&'hidden' in state&&state.hidden===true)return {...item,status:'archived'};
  }catch{/* Invalid settings do not change another item's visibility. */}
  return item;
 });
}
