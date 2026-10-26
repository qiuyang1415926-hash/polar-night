import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
// Match the application's bundler resolution for the pure TypeScript validation modules.
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {validateDocument,parseDocument,safeMediaUrl}=await import('../src/lib/cms/document-validation.ts');
const {defaultDocuments,isManagedCategory,isManagedSlug,defaultProfile}=await import('../src/lib/cms/documents.ts');
const {defaultResources}=await import('../src/lib/resources.ts');
const {applyExampleArticleStates,exampleArticleSlug,exampleArticleCategory}=await import('../src/lib/cms/example-articles.ts');
test('bundled article recycling is reversible, scoped to one article and excluded from regular posts',()=>{
 const items=[{slug:'first-note',title:'第一篇'},{slug:'second-note',title:'第二篇'}];
 const row=hidden=>({slug:exampleArticleSlug('first-note'),body:JSON.stringify({version:1,articleSlug:'first-note',hidden})});
 const archived=applyExampleArticleStates(items,[row(true)]);
 assert.deepEqual(archived.map(item=>item.status),['archived','published']);
 assert.equal(archived[0].title,'第一篇');assert.deepEqual(items[0],{slug:'first-note',title:'第一篇'});
 assert.deepEqual(applyExampleArticleStates(items,[row(false)]).map(item=>item.status),['published','published']);
 for(const body of ['{broken',JSON.stringify({version:1,articleSlug:'second-note',hidden:true}),JSON.stringify({version:2,articleSlug:'first-note',hidden:true})])assert.equal(applyExampleArticleStates(items,[{slug:exampleArticleSlug('first-note'),body}])[0].status,'published');
 assert.equal(isManagedCategory(exampleArticleCategory),true);
});
test('managed resources validate links, arbitrary categories and ordering',()=>{
 const document=validateDocument('resource',{data:defaultResources[0],order:2});assert.equal(document.data.url,'https://ocw.mit.edu/');
 for(const url of ['javascript:alert(1)','http://unsafe.test','https://user:password@example.com/'])assert.throws(()=>validateDocument('resource',{data:{...defaultResources[0],url},order:0}));
 assert.throws(()=>validateDocument('resource',{data:defaultResources[0],order:-1}));
 assert.throws(()=>validateDocument('resource',{data:{...defaultResources[0],title:''},order:0}));
});
test('video entries accept direct files and external pages but reject unsafe URLs',()=>{
 const video={title:'短片',description:'片段',src:'https://example.com/film.mp4?token=123',poster:'',source:'',sourceLabel:''};
 assert.equal(validateDocument('video',{data:video,order:0}).data.src,video.src);
 assert.equal(validateDocument('video',{data:{...video,src:'https://youtube.com/watch?v=123'},order:0}).data.src,'https://youtube.com/watch?v=123');
 for(const src of ['javascript:alert(1)','http://example.com/video','https://user:pass@example.com/movie.mp4','/images/../../private.mp4'])assert.throws(()=>validateDocument('video',{data:{...video,src},order:0}));
 assert.equal(safeMediaUrl('/images/flower.mp4','video'),true);
 assert.equal(safeMediaUrl('/api/media/de80d2db-26c4-4899-a860-7dc211e0ffe2','image'),true);
 assert.equal(safeMediaUrl('https://example.com/image.svg','image'),false);
});
test('identity and document parsing reject broken data and preserve content kinds',()=>{
 const document=validateDocument('profile',{data:defaultProfile,order:0});
 assert.deepEqual(parseDocument('profile',JSON.stringify(document)),document);
 assert.equal(parseDocument('resource',JSON.stringify(document)),null);
 assert.equal(parseDocument('profile','{broken'),null);
 assert.throws(()=>validateDocument('profile',{data:{...defaultProfile,bio:''},order:0}));
 assert.equal(isManagedCategory('cms:profile'),true);assert.equal(isManagedCategory("elaina's space"),false);assert.equal(isManagedSlug('cms-resource-index'),true);
});
test('collection initialization has stable default keys and preserves existing material',()=>{
 const defaults=defaultDocuments('resource',[]);assert.equal(defaults.length,5);assert.equal(new Set(defaults.map(item=>item.slug)).size,5);
 for(const item of defaults)assert.ok(parseDocument('resource',JSON.stringify(item.document)));
 const video=defaultDocuments('video',[{src:'/images/flower.mp4',title:'原有短片',description:'保留介绍',example:true}])[0];
 assert.equal(parseDocument('video',JSON.stringify(video.document)).data.example,true);
 assert.equal(defaultDocuments('profile',[])[0].slug,'cms-profile-identity');
});

test('albums validate mixed-media references, covers and duplicate selections',()=>{
 const items=['photo:local-mountain','video:cms-video-default-1'];
 const album={title:'冬日散步',description:'山间与花的片刻',cover:items[0],items};
 assert.deepEqual(validateDocument('album',{data:album,order:0}).data,album);
 for(const change of [{title:''},{items:[...items,items[0]]},{items:['javascript:alert(1)']},{cover:'photo:local-forest'},{items:Array(501).fill(items[0])}])assert.throws(()=>validateDocument('album',{data:{...album,...change},order:0}));
 const defaults=defaultDocuments('album',[]);assert.equal(defaults.length,1);assert.ok(parseDocument('album',JSON.stringify(defaults[0].document)));
 assert.equal(isManagedCategory('cms:album'),true);
});

test('album resolution hides unavailable media and chronology uses addition timestamps',async()=>{
 const {resolveAlbumItems,albumCover,sortByAdded}=await import('../src/lib/media-library.ts');
 const old={id:'photo:local-old',kind:'photo',src:'/images/mountain.jpg',title:'旧',alt:'旧',note:'',addedAt:'2026-10-01T00:00:00Z'};
 const recent={...old,id:'video:cms-video-default-1',kind:'video',title:'新',addedAt:'2026-10-22T00:00:00Z'};
 const sample={...old,id:'photo:local-example',addedAt:null};
 const album={title:'相册',description:'',items:[recent.id,'photo:local-private',old.id],cover:'photo:local-private'};
 assert.deepEqual(resolveAlbumItems(album,[old,recent]).map(item=>item.id),[recent.id,old.id]);
 assert.equal(albumCover(album,[old,recent]).id,recent.id);
 assert.deepEqual(sortByAdded([sample,old,recent],'newest').map(item=>item.id),[recent.id,old.id,sample.id]);
 assert.deepEqual(sortByAdded([sample,old,recent],'oldest').map(item=>item.id),[old.id,recent.id,sample.id]);
});

test('research sections, notes and the built-in experiment can be managed without fake code',async()=>{
 const {defaultResearch,experimentSection}=await import('../src/lib/research.ts');
 const defaults=defaultDocuments('research',[]);assert.equal(defaults.length,5);
 for(const entry of defaults)assert.ok(parseDocument('research',JSON.stringify(entry.document)));
 assert.equal(defaultResearch.some(work=>/论文/.test(work.title)),false);
 const section=validateDocument('research',{order:0,data:{mode:'section',title:'自制小游戏',description:''}});assert.equal(section.data.code,'');assert.equal(section.data.section,'');
 const note=validateDocument('research',{order:1,data:{mode:'note',title:'一个问题',description:'一段笔记',section:experimentSection}});assert.equal(note.data.code,'');
 const life=validateDocument('research',{order:2,data:{mode:'life',title:'生命游戏',description:'简单的规则',section:experimentSection}});assert.equal(life.data.mode,'life');
 assert.throws(()=>validateDocument('research',{order:0,data:{...note.data,section:'javascript:alert(1)'}}));
 assert.throws(()=>validateDocument('research',{order:0,data:{...note.data,mode:'game',code:''}}));
});

test('research navigation follows visible sections; removed sections do not expose orphaned works',async()=>{
 const {researchGroups,experimentSection,ideasSection}=await import('../src/lib/research.ts');
 const entries=defaultDocuments('research',[]);const groups=researchGroups(entries);
 assert.deepEqual(groups.map(group=>group.anchor),['life','ideas']);
 assert.equal(groups[0].items.length,1);assert.equal(groups[1].items.length,2);
 const renamed=entries.map(entry=>entry.slug===ideasSection?{...entry,document:{...entry.document,data:{...entry.document.data,title:'随想'}}}:entry);
 assert.equal(researchGroups(renamed)[1].title,'随想');assert.equal(researchGroups(renamed)[1].items.length,2);
 const remaining=researchGroups(entries.filter(entry=>entry.slug!==experimentSection));assert.equal(remaining.length,1);assert.ok(remaining.every(group=>group.items.every(entry=>entry.document.data.mode!=='life')));
 assert.deepEqual(researchGroups(entries.filter(entry=>entry.document.data.mode!=='section')),[]);
});

test('example photo removal persists by stable ID, is reversible and does not become an article',async()=>{
 const {applyExamplePhotoStates,examplePhotoSlug,examplePhotoCategory}=await import('../src/lib/cms/example-photos.ts');
 const {managedCategoryFilter}=await import('../src/lib/cms/documents.ts');
 const items=['mountain','forest'].map(name=>({id:`photo:local-${name}`,kind:'photo',src:`/images/${name}.jpg`,title:name,alt:name,note:'',addedAt:null,status:'published'}));
 const removed={slug:examplePhotoSlug(items[0].id),body:JSON.stringify({version:1,mediaId:items[0].id,hidden:true})};
 const after=applyExamplePhotoStates(items,[removed]);
 assert.deepEqual(after.filter(item=>item.status==='published').map(item=>item.id),[items[1].id]);
 assert.equal(items[0].status,'published');
 assert.equal(applyExamplePhotoStates(items,[{...removed,body:JSON.stringify({version:1,mediaId:items[0].id,hidden:false})}])[0].status,'published');
 assert.equal(applyExamplePhotoStates(items,[{...removed,body:JSON.stringify({version:1,mediaId:items[1].id,hidden:true})}])[0].status,'published');
 assert.equal(isManagedCategory(examplePhotoCategory),true);
 assert.ok(managedCategoryFilter().includes(`"${examplePhotoCategory}"`));
});


test('resources publish rich Markdown without a URL and retain older link entries',()=>{
 const body='# 资料\n\n![图片](/api/media/de80d2db-26c4-4899-a860-7dc211e0ffe2)\n\n$x^2$';
 const rich=validateDocument('resource',{data:{title:'图文笔记',category:'数学',url:'',body},order:0});
 assert.equal(rich.data.body,body);assert.equal(rich.data.url,'');assert.ok(rich.data.description);
 assert.deepEqual(parseDocument('resource',JSON.stringify(rich)),rich);
 assert.throws(()=>validateDocument('resource',{data:{title:'空白',category:'数学',url:'',body:''},order:0}));
 const old=validateDocument('resource',{data:defaultResources[0],order:0});assert.equal('body' in old.data,false);
});


test('PDF resources preserve attachments and remain compatible with link and text resources',()=>{
 const objectPath='de80d2db-26c4-4899-a860-7dc211e0ffe2/ae80d2db-26c4-4899-a860-7dc211e0ffe2.pdf';
 const data={title:'讲义',category:'物理',description:'',label:'PDF',url:'',objectPath};
 const document=validateDocument('resource',{data,order:0});
 assert.equal(document.data.objectPath,objectPath);
 assert.deepEqual(parseDocument('resource',JSON.stringify(document)),document);
 assert.equal(validateDocument('resource',{data:{...data,body:'说明',url:'https://example.com'},order:0}).data.body,'说明');
 for(const path of ['../private.pdf',objectPath.replace('.pdf','.html'),'https://example.com/file.pdf'])assert.throws(()=>validateDocument('resource',{data:{...data,objectPath:path},order:0}));
 assert.throws(()=>validateDocument('resource',{data:{...data,objectPath:''},order:0}));
 assert.equal(validateDocument('resource',{data:{...data,objectPath:undefined,body:'正文'},order:0}).data.body,'正文');
});

test('PDF upload checks the actual file header',async()=>{
 const {isPdf}=await import('../src/lib/cms/resource-file.ts');
 const bytes=value=>new TextEncoder().encode(value);
 for(const value of ['%PDF-1.4\n','%PDF-1.7\r\n','%PDF-2.0\n'])assert.equal(isPdf(bytes(value)),true);
 for(const value of ['', '<html>fake.pdf</html>', '%PDF-broken', '%PDF-1.7junk', 'PK archive'])assert.equal(isPdf(bytes(value)),false);
});
