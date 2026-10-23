import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const stub=tag=>'data:text/javascript,'+encodeURIComponent(`import {createElement} from ${JSON.stringify(import.meta.resolve('react'))};export default function Component({children,unoptimized,priority,fill,...props}){return createElement(${JSON.stringify(tag)},props,children)}`);
registerHooks({
 resolve(specifier,context,next){
  if(specifier==='next/image')return {url:stub('img'),shortCircuit:true};
  if(specifier==='next/link')return {url:stub('a'),shortCircuit:true};
  if(specifier.startsWith('@/'))specifier=new URL('../src/'+specifier.slice(2),import.meta.url).href;
  try{return next(specifier,context);}catch(error){
   if((specifier.startsWith('file:')||/^\.\.?\//.test(specifier))&&!specifier.split('/').at(-1).includes('.')){
    for(const suffix of ['.ts','.tsx']){try{return next(specifier+suffix,context);}catch{}}
   }throw error;
  }
 },
 load(url,context,next){if(url.endsWith('.tsx'))return {format:'module',source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText,shortCircuit:true};return next(url,context);}
});
const {ArticleBody}=await import('../src/components/article-body.tsx');
const render=body=>renderToStaticMarkup(createElement(ArticleBody,{body}));
test('shared article renderer supports images, GFM tables, code, links and inline/block LaTeX',()=>{
 const html=render('# 笔记\n\n**重点**\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n```ts\nconst a = 1;\n```\n\n$x^2$\n\n$$\n\\int_0^1 x^2 dx\n$$\n\n![湖面](/api/media/de80d2db-26c4-4899-a860-7dc211e0ffe2)\n\n[资料](https://example.com/)');
 for(const value of ['<h1>笔记</h1>','<strong>重点</strong>','<table>','language-ts','katex-display','class="katex"','alt="湖面"','href="https://example.com/"'])assert.ok(html.includes(value),value);
});
test('article renderer blocks raw HTML, executable links, SVG images and trusted TeX commands',()=>{
 const html=render('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[危险](javascript:alert(1))\n\n![危险图](data:image/svg+xml,test)\n\n$\\href{javascript:alert(1)}{click}$');
 assert.doesNotMatch(html,/<script|<img|href="javascript:|onerror=/);
});
