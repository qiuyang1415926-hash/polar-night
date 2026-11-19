import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {preferredLocale,readingLabel,kindLabel,translator}=await import('../src/lib/i18n.ts');
const {defaultHome,localizeHome}=await import('../src/lib/home.ts');
const {validateDocument}=await import('../src/lib/cms/document-validation.ts');
test('first visits follow the browser language, defaulting to Chinese without a header',()=>{
 assert.equal(preferredLocale(null),'zh');
 assert.equal(preferredLocale(''),'zh');
 assert.equal(preferredLocale('zh-CN,zh;q=0.9,en;q=0.8'),'zh');
 assert.equal(preferredLocale('en-US,en;q=0.9'),'en');
 assert.equal(preferredLocale('fr-FR,fr;q=0.9'),'en');
 assert.equal(preferredLocale('en;q=0.5,zh-TW;q=0.9'),'zh');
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
