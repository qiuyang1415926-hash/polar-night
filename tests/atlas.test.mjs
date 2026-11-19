import test from 'node:test';import assert from 'node:assert/strict';
const {worldDots}=await import('../src/lib/world-dots.ts');
const {subsolarPoint,sunAltitude,nightPath}=await import('../src/lib/terminator.ts');
test('the dot map has land where continents are and sea where oceans are',()=>{
 const near=(lon,lat)=>worldDots.some(d=>Math.abs(d.lon-lon)<=2&&Math.abs(d.lat-lat)<=2);
 assert.ok(near(116,40),'Beijing');assert.ok(near(2,48),'Paris');assert.ok(near(-100,40),'North America');assert.ok(near(134,-25),'Australia');
 assert.ok(!near(-150,0),'Pacific');assert.ok(!near(-30,-30),'South Atlantic');assert.ok(worldDots.every(d=>d.lat>-60));
});
test('the subsolar point follows the seasons and the clock',()=>{
 const june=subsolarPoint(new Date('2026-06-21T12:00:00Z'));assert.ok(june.latitude>23);assert.ok(Math.abs(june.longitude)<5);
 const december=subsolarPoint(new Date('2026-12-21T00:00:00Z'));assert.ok(december.latitude<-23);assert.ok(Math.abs(Math.abs(december.longitude)-180)<5);
 assert.ok(sunAltitude(30,121,subsolarPoint(new Date('2026-11-20T04:00:00Z')))>0,'Shanghai noon is daytime');
 assert.ok(sunAltitude(30,121,subsolarPoint(new Date('2026-11-20T16:00:00Z')))<0,'Shanghai midnight is night');
 assert.match(nightPath(june),/^M0,500 L0\.0,/);assert.match(nightPath(december),/^M0,0 L/);
});
