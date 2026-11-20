import test from 'node:test';import assert from 'node:assert/strict';
const {skyAt,compass,skyState,photonStops,C}=await import('../src/lib/planets.ts');
const elong=(date,id)=>skyAt(new Date(date),31.23,121.47).bodies.find(b=>b.id===id).elongation;
test('outer planets stand opposite the Sun at their known oppositions',()=>{
 assert.ok(elong('2026-01-10T00:00:00Z','jupiter')>175);
 assert.ok(elong('2025-09-21T00:00:00Z','saturn')>175);
 assert.ok(elong('2025-01-16T00:00:00Z','mars')>175);
});
test('inner planets stay close to the Sun, never past their greatest elongation',()=>{
 for(let d=0;d<600;d+=13){const date=new Date(Date.UTC(2026,0,1)+d*864e5).toISOString();
  assert.ok(elong(date,'mercury')<28.5);assert.ok(elong(date,'venus')<47.5);}
 assert.ok(elong('2025-06-01T00:00:00Z','venus')>44); // greatest western elongation, 1 Jun 2025
});
test('the Sun is high at Shanghai noon in June and below the horizon at midnight',()=>{
 const noon=skyAt(new Date('2026-06-21T04:00:00Z'),31.23,121.47).sun,mid=skyAt(new Date('2026-06-21T16:00:00Z'),31.23,121.47).sun;
 assert.ok(noon.altitude>78&&noon.altitude<84);assert.ok(Math.abs(noon.azimuth-180)<15);
 assert.ok(mid.altitude<-30);assert.equal(skyState(mid.altitude),'night');
});
test('compass points and light times',()=>{
 assert.equal(compass(225,'zh'),'西南');assert.equal(compass(359,'en'),'north');
 const earth=photonStops.find(s=>s.id==='earth');assert.ok(Math.abs(earth.km/C-499)<1);
});
