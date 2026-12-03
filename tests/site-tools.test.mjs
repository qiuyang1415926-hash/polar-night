import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {inlineLinks,safeLink}=await import('../src/lib/inline-links.ts');
const {orbitLayout,orbitPoint}=await import('../src/lib/orbit.ts');
const {validDate,shanghaiDate,topicKey,topicLabel}=await import('../src/lib/site-content.ts');
const {audioExtension}=await import('../src/lib/cms/audio.ts');
const {validateDocument}=await import('../src/lib/cms/document-validation.ts');
const {memberAvatarUrl}=await import('../src/lib/community/types.ts');
test('avatars reuse their URL until a different file is uploaded',()=>{
 const profile={user_id:'owner',display_name:'旅人',avatar_path:'owner/avatars/first.png'};
 assert.equal(memberAvatarUrl(profile),memberAvatarUrl({...profile,display_name:'新的昵称'}));
 assert.notEqual(memberAvatarUrl(profile),memberAvatarUrl({...profile,avatar_path:'owner/avatars/second.png'}));
 assert.equal(new URL(memberAvatarUrl(profile),'https://example.com').searchParams.get('v'),'first.png');
});
test('shared links are navigable without permitting executable URLs',()=>{
 const parts=inlineLinks('资料：[课程](https://example.com/course)；访问 www.example.com 或写信 hello@example.com。');assert.ok(parts.some(part=>part.url==='https://example.com/course'));assert.ok(parts.some(part=>part.url==='https://www.example.com/'));assert.ok(parts.some(part=>part.url==='mailto:hello@example.com'));
 for(const value of ['javascript:alert(1)','data:text/html,hi','//untrusted.invalid','https://user:secret@example.com'])assert.equal(safeLink(value),null);
 assert.equal(safeLink('/writing/a-note'),'/writing/a-note');
});
test('calendar uses Shanghai dates and topics keep stable references through renaming',()=>{
 assert.equal(shanghaiDate('2026-10-21T20:00:00Z'),'2026-10-22');assert.equal(validDate('2026-02-30'),false);assert.equal(validDate('2026-10-22'),true);
 const key=topicKey('cms-topic-abc');assert.equal(key,'topic:abc');assert.equal(topicLabel(key,[{key,title:'物理笔记',scope:'writing',description:''}]),'物理笔记');assert.equal(topicLabel(key,[{key,title:'理论物理',scope:'writing',description:''}]),'理论物理');assert.equal(topicLabel('topic:hidden',[]),'未分类');
});
test('orbit layout places every item once, inside the frame, without neighbours touching',()=>{for(const count of [0,1,3,20,200]){const node=110,layout=orbitLayout(count,node);assert.equal(layout.rings.reduce((sum,ring)=>sum+ring.count,0),count);let next=0;for(const ring of layout.rings){assert.equal(ring.start,next);next+=ring.count;for(const angle of [0,1.3,4]){const points=Array.from({length:ring.count},(_,i)=>orbitPoint(ring,i,angle));for(const point of points){assert.ok(Math.abs(point.x)+node/2<=layout.width/2);assert.ok(Math.abs(point.y)+node/2<=layout.height/2);}if(ring.count>1){const a=points[0],b=points[1];assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>node*.45);}}}}});
test('music uploads inspect binary formats and structured additions validate inputs',()=>{
 const bytes=new TextEncoder();assert.equal(audioExtension(bytes.encode('ID3\0\0\0')),'mp3');assert.equal(audioExtension(bytes.encode('RIFF1234WAVE')),'wav');assert.equal(audioExtension(bytes.encode('<svg>')),null);
 assert.equal(validateDocument('journal',{order:0,data:{title:'今天',date:'2026-10-22',body:'留下一句话。'}}).data.date,'2026-10-22');assert.throws(()=>validateDocument('journal',{order:0,data:{title:'今天',date:'2026-02-30',body:'一句话'}}));
 assert.throws(()=>validateDocument('topic',{order:0,data:{title:'物理',description:'',scope:'admin'}}));
 assert.throws(()=>validateDocument('music',{order:0,data:{title:'曲目',artist:'',description:'',src:'javascript:alert(1)',objectPath:'',cover:''}}));
 const profile=validateDocument('profile',{order:0,data:{personalName:'秋阳',displayName:'星球的极夜',englishName:'',identity:'记录者',bio:'关于我的介绍',interests:'物理、摄影',quote:'',avatar:'',website:''}});assert.equal(profile.data.personalName,'秋阳');
});

test('search handles multiple terms and prioritizes matching titles',async()=>{const {searchIndex}=await import('../src/lib/search.ts');const items=[{id:'1',title:'普通记录',description:'提到物理和摄影',url:'/',kind:'随记',date:null},{id:'2',title:'物理摄影',description:'一则记录',url:'/',kind:'文章',date:null}];assert.equal(searchIndex(items,'物理')[0].id,'2');assert.equal(searchIndex(items,'物理 摄影').length,2);assert.equal(searchIndex(items,'不存在').length,0);assert.equal(searchIndex(items,' ').length,0);});

test('profile media, optional places and research works reject invalid input',async()=>{
 const {validCoordinates,projectLocation}=await import('../src/lib/locations.ts');assert.equal(validCoordinates(48.85,2.35),true);assert.equal(validCoordinates(NaN,0),false);assert.deepEqual(projectLocation(0,0),{x:500,y:250});
 const work={title:'波与粒子',description:'一个小实验',mode:'game',language:'HTML',code:'<button>开始</button>',link:''};assert.equal(validateDocument('research',{order:0,data:work}).data.mode,'game');assert.throws(()=>validateDocument('research',{order:0,data:{...work,link:'javascript:alert(1)'}}));assert.throws(()=>validateDocument('research',{order:0,data:{...work,code:''}}));
 const profile={displayName:'星球的极夜',englishName:'',identity:'记录者',bio:'介绍',interests:'摄影',quote:'',avatar:'',website:'',heroImage:'/images/forest.jpg',photoGallery:'/images/forest.jpg\n/images/dawn.jpg'};assert.equal(validateDocument('profile',{order:0,data:profile}).data.heroImage,'/images/forest.jpg');assert.throws(()=>validateDocument('profile',{order:0,data:{...profile,heroImage:'javascript:alert(1)'}}));assert.throws(()=>validateDocument('profile',{order:0,data:{...profile,photoGallery:'https://example.com/not-an-image'}}));
});

test('optional empty descriptions still produce valid database summaries',async()=>{const {documentRow}=await import('../src/lib/cms/document-payload.ts');for(const [kind,data] of [['topic',{title:'物理',description:'',scope:'writing'}],['album',{title:'旅途',description:'',cover:'',items:[]}],['music',{title:'曲目',artist:'',description:'',src:'https://example.com/song.mp3',objectPath:'',cover:''}]]){const row=documentRow(validateDocument(kind,{order:0,data}));assert.ok(row.excerpt.trim().length>=1&&row.excerpt.length<=500);assert.equal(row.category,`cms:${kind}`);}assert.throws(()=>validateDocument('research',{order:0,data:{title:'过长代码',description:'测试',mode:'code',language:'',link:'',code:'\\'.repeat(60000)}}));});

test('letters support text-only, image-only and combined publishing through one validator',async()=>{
 const {letterText,profileName}=await import('../src/lib/community/types.ts');
 assert.equal(letterText('  一束光  ',false),'一束光');
 assert.equal(letterText('',true),'');
 assert.equal(letterText('附在照片旁的话',true),'附在照片旁的话');
 assert.throws(()=>letterText('  ',false));
 assert.throws(()=>letterText('字'.repeat(2001),true));
 assert.throws(()=>letterText(null,true));
 assert.equal(profileName('  极光旅人  '),'极光旅人');
 for(const name of ['', ' '.repeat(5), '字'.repeat(51), 'a\u0000b'])assert.throws(()=>profileName(name));
});

test('only owner routes require sign-in and return paths cannot leave the site',async()=>{
 const {ownerPath,safeReturnTo}=await import('../src/lib/auth/paths.ts');
 for(const route of ['/admin','/admin/preview/a-note','/account'])assert.equal(ownerPath(route),true);
 for(const route of ['/','/writing','/writing/a-note','/aesthetics','/french','/research/work','/resources','/about','/journal','/mailbox','/sign-in','/admin-other'])assert.equal(ownerPath(route),false);
 assert.equal(safeReturnTo('/aesthetics?view=all&item=photo%3A1'),'/aesthetics?view=all&item=photo%3A1');
 for(const target of ['https://example.com','//example.com','/\\example.com','/auth/callback','/sign-in?next=/','/\nelse',null])assert.equal(safeReturnTo(target),'/account');
});

test('home and personal introduction validate independently, including safe homepage image URLs',async()=>{
 const {defaultHome}=await import('../src/lib/home.ts');
 const document=validateDocument('home',{order:0,data:{...defaultHome,title:'极夜的星光',heroImage:'/images/forest.jpg'}});
 assert.equal(document.kind,'home');assert.equal(document.data.heroImage,'/images/forest.jpg');
 assert.throws(()=>validateDocument('home',{order:0,data:{...defaultHome,heroImage:'javascript:alert(1)'}}));
 assert.throws(()=>validateDocument('home',{order:0,data:{...defaultHome,title:''}}));
});

test('calendar groups uploads by their actual Shanghai addition date and ignores example timestamps',async()=>{
 const {contentAddedDate}=await import('../src/lib/site-content.ts');
 assert.equal(contentAddedDate('2026-10-22T16:01:00Z'),'2026-10-23');
 assert.equal(contentAddedDate('2026-10-22T15:59:59Z'),'2026-10-22');
 assert.equal(contentAddedDate('2026-10-23T04:00:00Z',true),null);
 for(const value of [null,undefined,'','not a date'])assert.equal(contentAddedDate(value),null);
});
