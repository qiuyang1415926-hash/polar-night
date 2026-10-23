import test from 'node:test';
import assert from 'node:assert/strict';
import {readPages} from '../src/lib/cms/read-pages.ts';
import {compressPhoto} from '../src/lib/client-image.ts';
import {isDirectVideo} from '../src/lib/video-url.ts';

test('photo reads pass the default 1000-row boundary and never silently return a partial library',async()=>{
 const photos=Array.from({length:3027},(_,id)=>({id}));
 const result=await readPages(async(from,to)=>({data:photos.slice(from,to+1),error:null}));
 assert.deepEqual(result,photos);
 await assert.rejects(readPages(async(from,to)=>from>=1000?{data:null,error:{code:'offline'}}:{data:photos.slice(from,to+1),error:null}));
});

test('photo compression resizes a display copy, targets 350 KB and releases decoded memory',async()=>{
 const original=new File([new Uint8Array(2_000_000)],'trip.jpg',{type:'image/jpeg'});
 const priorBitmap=globalThis.createImageBitmap,priorDocument=globalThis.document;
 let closed=false;const canvas={width:0,height:0,getContext:()=>({drawImage(){}}),toBlob(callback,type,quality){callback(new Blob([new Uint8Array(quality>.75?500_000:280_000)],{type}));}};
 globalThis.createImageBitmap=async()=>({width:4000,height:3000,close(){closed=true;}});
 globalThis.document={createElement:()=>canvas};
 try{
  const compressed=await compressPhoto(original);
  assert.equal(compressed.name,'trip.webp');assert.equal(compressed.type,'image/webp');
  assert.equal(canvas.width,1920);assert.equal(canvas.height,1440);
  assert.ok(compressed.size<=350*1024);assert.equal(original.size,2_000_000);assert.equal(closed,true);
  await assert.rejects(compressPhoto(new File(['x'],'unsafe.svg')),/JPEG/);
 }finally{globalThis.createImageBitmap=priorBitmap;globalThis.document=priorDocument;}
});

test('video pages open as links while file URLs use the player',()=>{
 assert.equal(isDirectVideo('https://example.com/movie.MP4?token=abc'),true);
 assert.equal(isDirectVideo('/images/flower.webm'),true);
 assert.equal(isDirectVideo('https://www.bilibili.com/video/BV123'),false);
});
