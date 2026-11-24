import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {registerHooks} from 'node:module';
import {imageKitReference,imageKitEndpoint,signedImageKitUrl} from '../src/lib/imagekit-reference.ts';
registerHooks({resolve(specifier,context,next){
 if(specifier==='server-only')return {url:'data:text/javascript,export {};',shortCircuit:true};
 if(specifier==='./admin'&&context.parentURL?.endsWith('/cms/imagekit.ts'))return {url:'data:text/javascript,'+encodeURIComponent('export class AccessError extends Error{constructor(status,message){super(message);this.status=status;}}'),shortCircuit:true};
 try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}
}});
const {imageKitConfig,uploadImageKit,imageKitPreview,downloadImageKit,imageKitUsage}=await import('../src/lib/cms/imagekit.ts');
const user='da451530-5576-4af0-a167-fa8620954ccf',path=`/polar-night/${user}/de80d2db-26c4-4899-a860-7dc211e0ffe2.webp`;
test('cloud references and URL signing reject arbitrary hosts, traversal and malformed paths',()=>{
 const reference={fileId:'file123',path};
 assert.deepEqual(imageKitReference(`imagekit:file123:${path}`),reference);
 for(const value of ['imagekit:abc:https://evil.test/image.jpg',`imagekit:abc:${path}/../private`,`imagekit:abc:${path}?x=y`])assert.equal(imageKitReference(value),null);
 for(const value of ['http://ik.imagekit.io/demo','https://evil.test/demo','https://ik.imagekit.io@evil.test/demo','https://ik.imagekit.io/demo?x=1'])assert.equal(imageKitEndpoint(value),null);
 const signature=createHmac('sha1','test-key').update(path.slice(1)+'2000000000').digest('hex');
 assert.equal(signedImageKitUrl(reference,'https://ik.imagekit.io/demo','test-key',2000000000),`https://ik.imagekit.io/demo${path}?ik-t=2000000000&ik-s=${signature}`);
});
test('uploads stay private, refuse oversized files and preserve old cloud reads when uploads switch back',async()=>{
 const prior={fetch:globalThis.fetch,mode:process.env.PHOTO_STORAGE,key:process.env.IMAGEKIT_PRIVATE_KEY,endpoint:process.env.IMAGEKIT_URL_ENDPOINT};
 let requests=0;
 process.env.PHOTO_STORAGE='imagekit';process.env.IMAGEKIT_PRIVATE_KEY='test-key';process.env.IMAGEKIT_URL_ENDPOINT='https://ik.imagekit.io/demo';
 try{
  globalThis.fetch=async(url,options)=>{
   requests++;assert.equal(url,'https://upload.imagekit.io/api/v1/files/upload');
   assert.equal(options.headers.Authorization,'Basic '+Buffer.from('test-key:').toString('base64'));
   assert.equal(options.body.get('isPrivateFile'),'true');assert.equal(options.body.get('overwriteFile'),'false');
   const filePath=`${options.body.get('folder')}/${options.body.get('fileName')}`;
   return Response.json({fileId:'file123',filePath,isPrivateFile:true});
  };
  const reference=await uploadImageKit(new File(['image'],'photo.webp',{type:'image/webp'}),user,'webp');
  assert.ok(imageKitReference(reference));assert.equal(requests,1);
  await assert.rejects(uploadImageKit(new File([new Uint8Array(350*1024+1)],'large.webp'),user,'webp'));assert.equal(requests,1);
  process.env.PHOTO_STORAGE='supabase';assert.equal(imageKitConfig(),null);assert.ok(imageKitPreview(reference).startsWith('https://ik.imagekit.io/demo/'));
  globalThis.fetch=async(url,options)=>{assert.equal(new URL(url).hostname,'ik.imagekit.io');assert.equal(options.redirect,'error');assert.ok(!url.includes('test-key'));return new Response('image',{headers:{'content-type':'image/webp'}});};
  assert.equal((await downloadImageKit(reference)).status,200);
 }finally{globalThis.fetch=prior.fetch;for(const [name,value] of [['PHOTO_STORAGE',prior.mode],['IMAGEKIT_PRIVATE_KEY',prior.key],['IMAGEKIT_URL_ENDPOINT',prior.endpoint]]){if(value===undefined)delete process.env[name];else process.env[name]=value;}}
});
test('ImageKit usage counts beyond one page and stays scoped to the owner photo folder',async()=>{
 const prior={fetch:globalThis.fetch,key:process.env.IMAGEKIT_PRIVATE_KEY,endpoint:process.env.IMAGEKIT_URL_ENDPOINT};
 process.env.IMAGEKIT_PRIVATE_KEY='test-key';process.env.IMAGEKIT_URL_ENDPOINT='https://ik.imagekit.io/demo';
 try{
  globalThis.fetch=async(url)=>{const query=new URL(url).searchParams;assert.equal(query.get('path'),`/polar-night/${user}`);const skip=Number(query.get('skip'));return Response.json(Array.from({length:Math.max(0,Math.min(500,1053-skip))},()=>({size:300000})));};
  assert.deepEqual(await imageKitUsage(user),{usedBytes:1053*300000,fileCount:1053});
 }finally{globalThis.fetch=prior.fetch;for(const [name,value] of [['IMAGEKIT_PRIVATE_KEY',prior.key],['IMAGEKIT_URL_ENDPOINT',prior.endpoint]]){if(value===undefined)delete process.env[name];else process.env[name]=value;}}
});
test('thumbnails sign the transformation path, refuse other widths, and links stay stable within a half hour',async()=>{
 const {stableExpiry,thumbnailWidth}=await import('../src/lib/imagekit-reference.ts');
 const reference={fileId:'file123',path};
 const signature=createHmac('sha1','test-key').update(`tr:w-480,q-75,f-webp${path}`+'2000000000').digest('hex');
 assert.equal(signedImageKitUrl(reference,'https://ik.imagekit.io/demo','test-key',2000000000,480),`https://ik.imagekit.io/demo/tr:w-480,q-75,f-webp${path}?ik-t=2000000000&ik-s=${signature}`);
 assert.throws(()=>signedImageKitUrl(reference,'https://ik.imagekit.io/demo','test-key',2000000000,123));
 for(const value of ['480','960'])assert.ok(thumbnailWidth(value));
 for(const value of [null,'','100','480;tr:w-9999','4800'])assert.equal(thumbnailWidth(value),null);
 const start=Date.UTC(2026,10,24,10,0,0);
 assert.equal(stableExpiry(start),stableExpiry(start+29*60*1000));
 for(const offset of [0,29*60*1000+59000]){const remaining=stableExpiry(start+offset)-(start+offset)/1000;assert.ok(remaining>=30*60&&remaining<=60*60,String(remaining));}
});
