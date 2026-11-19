import test from 'node:test';import assert from 'node:assert/strict';
const {moonPhase,moonPath,polarStatus,parseKp,kpLevel}=await import('../src/lib/sky.ts');
test('moon phases follow the synodic month from a known new moon',()=>{
 assert.equal(moonPhase(new Date('2000-01-06T18:14:00Z')).name.zh,'新月');
 const full=moonPhase(new Date('2000-01-21T04:40:00Z'));assert.equal(full.name.en,'Full moon');assert.ok(full.illumination>.99);
 const quarter=moonPhase(new Date('2000-01-14T13:34:00Z'));assert.equal(quarter.name.zh,'上弦月');assert.ok(Math.abs(quarter.illumination-.5)<.06);
 assert.match(moonPath(.25,40),/^M0,-40 A40,40 0 0 1 0,40 A/);
});
test('Tromsø polar night and midnight sun land on the right dates',()=>{
 const winter=polarStatus(new Date('2026-12-21T12:00:00Z'));assert.equal(winter.state,'night');
 assert.ok(winter.until.toISOString()>='2027-01-10'&&winter.until.toISOString()<='2027-01-20');
 assert.equal(polarStatus(new Date('2026-06-21T12:00:00Z')).state,'day');
 const spring=polarStatus(new Date('2026-03-20T12:00:00Z'));assert.equal(spring.state,'normal');assert.equal(spring.next,'day');
 const autumn=polarStatus(new Date('2026-11-19T12:00:00Z'));assert.equal(autumn.state,'normal');assert.equal(autumn.next,'night');assert.ok(autumn.daysToNext>2&&autumn.daysToNext<14);
});
test('Kp readings parse from either NOAA format and map to plain words',()=>{
 assert.deepEqual(parseKp([{time_tag:'t1',Kp:2.33},{time_tag:'t2',Kp:'4'}]),[{time:'t1',kp:2.33},{time:'t2',kp:4}]);
 assert.deepEqual(parseKp([['time_tag','Kp'],['t1','3.00']]),[{time:'t1',kp:3}]);
 assert.deepEqual(parseKp({error:true}),[]);
 assert.match(kpLevel(5.3).zh,/地磁暴/);assert.match(kpLevel(.3).en,/Quiet/);
});
