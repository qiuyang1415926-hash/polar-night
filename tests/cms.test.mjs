import test from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {validatePost,validatePicture,imageExtension,validId}=await import("../src/lib/cms/validation.ts");
const post={slug:"a-quiet-moment",title:"一刻",excerpt:"一段摘要",category:"随笔",body:"正文",published_on:"2026-10-22",status:"draft"};
test("content input refuses invalid dates, unsafe slugs, empty bodies and unexpected states",()=>{
 assert.equal(validatePost(post).slug,post.slug);
 for(const change of [{slug:"../admin"},{body:" "},{published_on:"2026-02-30"},{published_on:"invalid"},{status:"admin"},{title:"a".repeat(181)}]) assert.throws(()=>validatePost({...post,...change}));
 assert.equal(validatePost({...post,slug:"Memory of High School",excerpt:""}).slug,"memory-of-high-school");
 assert.equal(validatePost({...post,excerpt:""}).excerpt,"正文");
 assert.throws(()=>validatePost({...post,body:""}),/正文/);
 assert.equal(validId("da451530-5576-4af0-a167-fa8620954ccf"),true);
 assert.equal(validId("all"),false);
});
test("photo metadata requires a description and an integer sort order",()=>{
 const photo={title:"湖",english:"",alt:"湖面上的倒影",note:"",sort_order:0,status:"draft"};
 assert.equal(validatePicture(photo).status,"draft");
 for(const change of [{latitude:91,longitude:0},{latitude:30,longitude:null},{latitude:0,longitude:Infinity},{place_label:"巴黎"},{alt:""},{sort_order:-1},{sort_order:1.5},{status:"public"}]) assert.throws(()=>validatePicture({...photo,...change}));
});
test("uploads inspect file signatures instead of trusting a browser MIME string",()=>{
 assert.equal(imageExtension(new Uint8Array([255,216,255,224])),"jpg");
 assert.equal(imageExtension(new Uint8Array([137,80,78,71,13,10,26,10])),"png");
 assert.equal(imageExtension(new TextEncoder().encode("RIFF1234WEBP")),"webp");
 assert.equal(imageExtension(new TextEncoder().encode('<svg onload="alert(1)">')),null);
 assert.equal(imageExtension(new Uint8Array()),null);
});

test("article images accept only local media and Elaina notes use a distinct section",async()=>{
 const {parseArticleImage,isElainaPost}=await import('../src/lib/elaina.ts');
 const src='/api/media/de80d2db-26c4-4899-a860-7dc211e0ffe2';
 assert.deepEqual(parseArticleImage(`![林间小路](${src})`),{alt:'林间小路',src});
 assert.equal(parseArticleImage('![image](https://example.com/tracker.jpg)'),null);
 assert.equal(parseArticleImage('![image](javascript:alert(1))'),null);
 assert.equal(parseArticleImage('![image](/images/../../private.jpg)'),null);
 assert.equal(parseArticleImage('![image](/api/media/not-an-id)'),null);
 assert.equal(isElainaPost({category:"elaina's space"}),true);
 assert.equal(isElainaPost({category:'生活随笔'}),false);
});
test("links need an HTTPS address and fall back to the GitHub project or host for a name",async()=>{
 const {validateDocument}=await import("../src/lib/cms/document-validation.ts");
 assert.equal(validateDocument("link",{order:0,data:{url:"https://github.com/vercel/next.js",title:"",tag:"",note:"React 框架"}}).data.title,"next.js");
 assert.equal(validateDocument("link",{order:0,data:{url:"https://www.example.org/tools",note:""}}).data.title,"example.org");
 assert.throws(()=>validateDocument("link",{order:0,data:{url:"http://example.org"}}));
 assert.throws(()=>validateDocument("link",{order:0,data:{url:""}}));
});
