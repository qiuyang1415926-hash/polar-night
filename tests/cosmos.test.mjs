import test from 'node:test';import assert from 'node:assert/strict';
const {stars,departure,formatYear,lifeInSpace,motions}=await import('../src/lib/cosmos.ts');
test('starlight departure years match their distances',()=>{
 const polaris=stars.find(s=>s.id==='polaris');assert.equal(departure(polaris,2026),1593);
 assert.equal(formatYear(departure(stars.find(s=>s.id==='deneb'),2026),'zh'),'公元前 575 年');
 assert.match(formatYear(departure(stars.find(s=>s.id==='andromeda'),2026),'en'),/2\.5 million years ago/);
 assert.ok(motions.every(m=>m.kms>0));
});
test('a lifetime is matched with the star whose light left when it began',()=>{
 const life=lifeInSpace(new Date('2001-01-01T00:00:00Z'),new Date('2026-01-01T00:00:00Z'));
 assert.ok(Math.abs(life.years-25)<.1);assert.ok(['vega','fomalhaut'].includes(life.star.id));
 assert.ok(life.orbitKm>2.3e10&&life.orbitKm<2.4e10);assert.equal(life.beyond,5);
});
