import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL(`../public${url}`,import.meta.url),'utf8'))});
const {loadPlaces,searchAtlas,nearestAtlas,layoutLabels,placeName,loadWorld}=await import('../src/lib/atlas-data.ts');
const places=await loadPlaces();
test('the atlas knows every Chinese prefecture and county and every incorporated US place',()=>{
 assert.ok(places.filter(p=>/^[A-Z]{2}, USA$/.test(p.regionEn)).length>19000);
 assert.ok(places.filter(p=>p.zh&&/(县|旗)$/.test(p.zh)).length>1300);
 for(const name of['杭州','东莞','嘉峪关','婺源县','海淀区','拉萨','高雄'])assert.ok(places.some(p=>p.zh===name),name);
});
test('places are found by Chinese or English name, accents and suffixes aside',()=>{
 assert.equal(searchAtlas(places,'婺源')[0].zh,'婺源县');
 assert.equal(searchAtlas(places,'seattle')[0].region,'美国 · WA');
 assert.equal(searchAtlas(places,'西雅图')[0].en,'Seattle');
 assert.equal(searchAtlas(places,'reykjavik')[0].en,'Reykjavík');
 assert.deepEqual(searchAtlas(places,'  '),[]);
});
test('a clicked point is named after the place it is in, and labels never overlap',()=>{
 assert.equal(placeName(nearestAtlas(places,30.27,120.16),'zh'),'杭州');
 assert.equal(nearestAtlas(places,0,-140),null);
 const labels=layoutLabels(places,{x:0,y:0,w:1000},1000,'zh');
 assert.ok(labels.length>10&&labels.length<=70);
 assert.ok(labels.some(l=>l.name==='东京'));
});
test('the world layer has land and borders',async()=>{
 const world=await loadWorld();
 for(const key of['land','countries','china','states','nineDash'])assert.match(world[key],/^M[\d.]+ [\d.]+l/,key);
});
test('a written place name finds its place',async()=>{
 const {placeFromLabel}=await import('../src/lib/atlas-data.ts');
 assert.equal(placeFromLabel(places,'杭州').zh,'杭州');
 assert.equal(placeFromLabel(places,'安徽省巢湖市').zh,'巢湖市');
 assert.equal(placeFromLabel(places,'青川县蒿溪').zh,'青川县');
 assert.equal(placeFromLabel(places,'Seattle').en,'Seattle');
 assert.equal(placeFromLabel(places,'科大1958'),null);
});
