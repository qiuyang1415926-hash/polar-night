import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {preferredLocale,browserLocale,readingLabel,kindLabel,translator}=await import('../src/lib/i18n.ts');
const {defaultHome,localizeHome}=await import('../src/lib/home.ts');
const {validateDocument}=await import('../src/lib/cms/document-validation.ts');
test('first visits follow the browser language, defaulting to Chinese without a header',()=>{
 assert.equal(preferredLocale(),'en');
 assert.equal(browserLocale(null),'zh');
 assert.equal(browserLocale('zh-CN,zh;q=0.9,en;q=0.8'),'zh');
 assert.equal(browserLocale('en-US,en;q=0.9'),'en');
 assert.equal(browserLocale('fr-FR,fr;q=0.9'),'en');
 assert.equal(browserLocale('en;q=0.5,zh-TW;q=0.9'),'zh');
});
test('small labels translate without touching Chinese defaults',()=>{
 assert.equal(readingLabel('3 分钟','en'),'3 min read');
 assert.equal(readingLabel('3 分钟','zh'),'3 分钟阅读');
 assert.equal(kindLabel('随记','en'),'Journal');assert.equal(kindLabel('随记','zh'),'随记');
 assert.equal(translator('en')('中','EN'),'EN');assert.equal(translator('zh')('中','EN'),'中');
});
test('English home prefers studio English, then built-in English for untouched defaults, else the original',()=>{
 assert.equal(localizeHome(defaultHome,'zh'),defaultHome);
 const english=localizeHome(defaultHome,'en');
 assert.match(english.title,/curiosity/);assert.equal(english.quoteBy,'André Gide');
 const custom=localizeHome({...defaultHome,spaceTitle:'自己写的标题'},'en');
 assert.equal(custom.spaceTitle,'自己写的标题');
 assert.equal(localizeHome({...defaultHome,spaceTitle:'自己写的标题',spaceTitleEn:'My own title'},'en').spaceTitle,'My own title');
});
test('home documents accept optional English fields and still validate older documents',()=>{
 assert.equal(validateDocument('home',{order:0,data:{...defaultHome}}).data.titleEn,'');
 assert.equal(validateDocument('home',{order:0,data:{...defaultHome,titleEn:'Hello'}}).data.titleEn,'Hello');
 assert.throws(()=>validateDocument('home',{order:0,data:{...defaultHome,quoteEn:'x'.repeat(1001)}}));
});
test('reading entries validate types, ratings, links and keep anime apart for elaina',async()=>{
 const {isStory}=await import('../src/lib/cms/documents.ts');
 const entry=validateDocument('reading',{order:0,data:{title:'魔女之旅',author:'白石定规',type:'anime',status:'ongoing',rating:'5',date:'2026-11-01',note:'每一站都是寓言。',quote:'旅途中遇到的一切',link:'https://example.com/a',cover:''}});
 assert.equal(entry.data.type,'anime');assert.equal(entry.data.status,'ongoing');assert.ok(isStory(entry.data.type));
 assert.equal(validateDocument('reading',{order:0,data:{title:'书',type:'scroll',rating:'9'}}).data.type,'book');
 assert.equal(validateDocument('reading',{order:0,data:{title:'书',rating:'9'}}).data.rating,'');
 assert.throws(()=>validateDocument('reading',{order:0,data:{title:'书',link:'javascript:alert(1)'}}));
 assert.throws(()=>validateDocument('reading',{order:0,data:{title:''}}));
});
