import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const {cleanArticle}=await import('../scripts/poetry-corpus.mjs');
test('the poetry corpus keeps the words and drops Markdown, links and blank lines',()=>{
 assert.equal(cleanArticle('# 标题\n\n　　**光线**斜着经过[窗台](https://x.y)。\n![图](/a.jpg)\n> 引一句\n- 列表\n```\ncode\n```\n见 https://example.com 结尾'),'标题\n光线斜着经过窗台。\n引一句\n列表\n见 结尾');
});
test('the lines the C program wrote for the page are well formed',()=>{
 const batch=JSON.parse(fs.readFileSync('public/poetry/lines.json','utf8'));
 for(const order of ['1','2','3']){
  assert.ok(batch.orders[order].length>=50,`order ${order} has lines`);
  for(const line of batch.orders[order]){assert.equal(typeof line.text,'string');assert.ok([...line.text].length>=6);assert.equal(typeof line.copied,'boolean');}
 }
});
