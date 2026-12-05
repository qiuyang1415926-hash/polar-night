import test from 'node:test';import assert from 'node:assert/strict';
const {FOOD_KINDS,foodInput,orderStops,foodRoutes,formatKm,smoothPath,fitView,scaleBar,mapLinks,photoKey,photoUrl,coverUrl,distanceKm,project,kindMark}=await import('../src/lib/food.ts');

const spot=(over={})=>({id:'00000000-0000-4000-8000-000000000001',name:'店',dish:'',note:'',address:'',place:'台北',latitude:25.03,longitude:121.56,kind:'noodle',route:'',stop:null,visitedOn:null,photos:[],thumb:null,owner:true,by:'yang',status:'visible',createdAt:'2026-12-01T00:00:00Z',marks:0,...over});

test('every kind has a mark and both names, and ids are unique',()=>{
 assert.equal(new Set(FOOD_KINDS.map(kind=>kind.id)).size,FOOD_KINDS.length);
 for(const kind of FOOD_KINDS)assert.ok(kind.mark&&kind.zh&&kind.en,kind.id);
 assert.equal(kindMark('nope'),'🍽️');
});

test('a visitor’s spot is checked and trimmed, and cannot carry a route',()=>{
 const input=foodInput({name:'  永康牛肉面 ',dish:'红烧牛肉面',note:'排队\r\n很值',latitude:'25.0330',longitude:121.5292,kind:'noodle',route:'偷偷的线路',stop:3,visitedOn:'2026-12-01'},false);
 assert.equal(input.name,'永康牛肉面');assert.equal(input.note,'排队\n很值');assert.equal(input.latitude,25.033);
 assert.equal(input.route,'');assert.equal(input.stop,null);assert.equal(input.visitedOn,null);
 assert.equal(foodInput({name:'x',latitude:1,longitude:1},false).kind,'other');
});
test('a spot without a name, a place, or with bad fields is refused',()=>{
 assert.throws(()=>foodInput({name:'',latitude:1,longitude:1},false),/店名/);
 assert.throws(()=>foodInput({name:'x'},false),/位置/);
 assert.throws(()=>foodInput({name:'x',latitude:0,longitude:0},false),/位置/);
 assert.throws(()=>foodInput({name:'x',latitude:91,longitude:1},false),/位置/);
 assert.throws(()=>foodInput({name:'x',latitude:'',longitude:''},false),/位置/);
 assert.throws(()=>foodInput({name:'x'.repeat(61),latitude:1,longitude:1},false),/60/);
 assert.throws(()=>foodInput({name:'x',latitude:1,longitude:1,note:'y'.repeat(301)},false),/300/);
 assert.doesNotThrow(()=>foodInput({name:'x',latitude:1,longitude:1,note:'y'.repeat(301)},true));
 assert.throws(()=>foodInput({name:'x',latitude:1,longitude:1,kind:'pizza'},false),/类型/);
 assert.throws(()=>foodInput({name:'a\u0007b',latitude:1,longitude:1},false));
 assert.throws(()=>foodInput(null,false));
});
test('the blogger’s route, stop and date are kept only when valid',()=>{
 const input=foodInput({name:'x',latitude:1,longitude:1,route:' 台北一日吃 ',stop:'2',visitedOn:'2026-11-30'},true);
 assert.deepEqual([input.route,input.stop,input.visitedOn],['台北一日吃',2,'2026-11-30']);
 assert.throws(()=>foodInput({name:'x',latitude:1,longitude:1,stop:0},true),/第几站/);
 assert.throws(()=>foodInput({name:'x',latitude:1,longitude:1,stop:1.5},true),/第几站/);
 assert.throws(()=>foodInput({name:'x',latitude:1,longitude:1,visitedOn:'2026-02-30'},true),/日期/);
 assert.equal(foodInput({name:'x',latitude:1,longitude:1,stop:'',visitedOn:''},true).stop,null);
});

test('stops follow their number, then the day, then when they were added',()=>{
 const list=[spot({id:'c',stop:null,createdAt:'2026-12-01T03:00:00Z'}),spot({id:'b',stop:2}),spot({id:'a',stop:1}),spot({id:'d',stop:null,visitedOn:'2026-11-01'})];
 assert.deepEqual(orderStops(list).map(item=>item.id),['a','b','d','c']);
});
test('routes group the blogger’s spots, newest first, each with its length and dates',()=>{
 const routes=foodRoutes([
  spot({id:'1',route:'台北',stop:1,visitedOn:'2026-11-01',latitude:25.03,longitude:121.56}),
  spot({id:'2',route:'台北',stop:2,visitedOn:'2026-11-02',latitude:25.04,longitude:121.56}),
  spot({id:'3',route:'京都',stop:1,visitedOn:'2026-12-01'}),
  spot({id:'4',route:'',owner:true}),
  spot({id:'5',route:'台北',owner:false}),
 ]);
 assert.deepEqual(routes.map(route=>route.name),['京都','台北']);
 const taipei=routes[1];assert.deepEqual(taipei.spots.map(item=>item.id),['1','2']);
 assert.ok(Math.abs(taipei.km-1.11)<.02,String(taipei.km));
 assert.equal(taipei.first,'2026-11-01');assert.equal(taipei.last,'2026-11-02');
 assert.notEqual(routes[0].hue,routes[1].hue);
});

test('distances read naturally',()=>{
 assert.equal(formatKm(.004,'zh'),'10 m');assert.equal(formatKm(.346,'zh'),'350 m');
 assert.equal(formatKm(1.44,'en'),'1.4 km');assert.equal(formatKm(27.4,'zh'),'27 km');assert.equal(formatKm(1240,'en'),'1,240 km');
 assert.ok(Math.abs(distanceKm(25.033,121.5654,31.2304,121.4737)-689)<5);
});

test('a route line starts and ends at its first and last stop',()=>{
 assert.equal(smoothPath([{x:1,y:1}]),'');
 const two=smoothPath([{x:0,y:0},{x:10,y:0}]);assert.match(two,/^M0 0Q/);assert.ok(two.endsWith('10 0'));
 const many=smoothPath([{x:0,y:0},{x:1,y:2},{x:3,y:1},{x:4,y:4}]);
 assert.match(many,/^M0 0C/);assert.ok(many.endsWith('4 4'));assert.equal(many.match(/C/g).length,3);
});

test('a fitted view holds every point and is never closer than asked',()=>{
 const points=[project(25.03,121.56),project(25.05,121.52),project(25.01,121.58)];
 const view=fitView(points,.5,.1);
 for(const point of points){assert.ok(point.x>view.x&&point.x<view.x+view.w);assert.ok(point.y>view.y&&point.y<view.y+view.w*.5);}
 assert.ok(view.w>=.1);
 assert.equal(fitView([project(1,1)],.5,.3).w,.3);
 assert.deepEqual(fitView([],.5),{x:0,y:0,w:1000});
 const tall=fitView([{x:0,y:0},{x:1,y:10}],.75,.1);assert.ok(tall.w*.75>=10);
});

test('the scale bar picks a round distance near the target width',()=>{
 for(const w of [.02,.1,1,10,100]){const bar=scaleBar(w,800,25);assert.ok(bar.pixels>40&&bar.pixels<200,`${w}: ${bar.pixels}`);assert.ok([1,2,5].includes(Number((bar.km/10**Math.floor(Math.log10(bar.km))).toFixed(6))),String(bar.km));}
});

test('maps links name the place, and photo addresses carry a version',()=>{
 const links=mapLinks({name:'阿宗面线',address:'',place:'台北',latitude:25.0436,longitude:121.5071});
 assert.match(links.amap,/position=121\.5071,25\.0436/);assert.match(links.amap,/coordinate=wgs84/);
 assert.match(links.google,new RegExp(encodeURIComponent('阿宗面线 台北')));
 assert.match(mapLinks({name:'x',address:'',place:'',latitude:1,longitude:2}).google,/query=1%2C2/);
 assert.equal(photoKey('guest/food/1a2b3c4d-0000-4000-8000-000000000000.webp'),'1a2b3c4d');
 const item=spot({photos:['aaaa1111','bbbb2222'],thumb:null});
 assert.equal(photoUrl(item,'bbbb2222',1),`/api/food/${item.id}/photo/1?v=bbbb2222`);
 assert.equal(coverUrl(item),`/api/food/${item.id}/photo/0?v=aaaa1111`);
 assert.equal(coverUrl({...item,thumb:'cccc3333'}),`/api/food/${item.id}/photo/thumb?v=cccc3333`);
 assert.equal(coverUrl({...item,photos:[]}),null);
});
