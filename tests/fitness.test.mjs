import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {workoutRow,weightInput,taipeiDate,periodOf,shiftPeriod,summarize,formatMinutes}=await import('../src/lib/fitness.ts');
test('a workout is stored as a Taipei time and read back on the same day',()=>{
 const row=workoutRow({day:'2026-11-27',time:'00:30',activity:' 乒乓球 ',duration_min:'62',kcal:'420',avg_hr:'128',max_hr:'165',distance_km:''});
 assert.equal(row.started_at,'2026-11-26T16:30:00.000Z');
 assert.equal(taipeiDate(row.started_at),'2026-11-27');
 assert.deepEqual([row.activity,row.duration_min,row.kcal,row.avg_hr,row.max_hr,row.distance_km],['乒乓球',62,420,128,165,null]);
});
test('bad input is refused with a readable reason',()=>{
 assert.throws(()=>workoutRow({day:'2026-02-30',activity:'跑步',duration_min:30}),/日期/);
 assert.throws(()=>workoutRow({day:'2026-11-27',activity:'',duration_min:30}),/运动项目/);
 assert.throws(()=>workoutRow({day:'2026-11-27',activity:'跑步'}),/时长/);
 assert.throws(()=>workoutRow({day:'2026-11-27',activity:'跑步',duration_min:30,avg_hr:150,max_hr:140}),/最高心率/);
 assert.equal(weightInput({day:'2026-11-27',kg:''}).kg,null);
 assert.equal(weightInput({day:'2026-11-27',kg:'72.456'}).kg,72.46);
});
test('weeks start on Monday; months and years step cleanly',()=>{
 assert.deepEqual([periodOf('week','2026-11-27').start,periodOf('week','2026-11-27').end],['2026-11-23','2026-11-29']);
 assert.equal(periodOf('month','2026-02-10').end,'2026-02-28');
 assert.equal(shiftPeriod('month','2026-01-31',-1),'2025-12-01');
 assert.equal(shiftPeriod('week','2026-11-27',1),'2026-11-30');
 assert.equal(shiftPeriod('year','2026-11-27',-1),'2025-01-01');
});
test('a summary adds up each activity and weighs heart rate by time',()=>{
 const w=(id,day,activity,duration_min,kcal,avg_hr,max_hr)=>({id,started_at:workoutRow({day,time:'19:00',activity,duration_min}).started_at,activity,duration_min,kcal,avg_hr,max_hr,distance_km:null,note:''});
 const workouts=[w('a','2026-11-24','乒乓球',60,400,120,160),w('b','2026-11-26','乒乓球',30,200,150,170),w('c','2026-11-26','跑步',20,null,null,null),w('d','2026-11-30','跑步',30,300,140,150)];
 const s=summarize(workouts,[{day:'2026-11-23',kg:72},{day:'2026-11-29',kg:71.4},{day:'2026-12-01',kg:70}],'2026-11-23','2026-11-29');
 assert.deepEqual([s.days,s.count,s.minutes,s.kcal,s.avg_hr],[2,3,110,600,130]);
 assert.deepEqual(s.byActivity[0],{activity:'乒乓球',count:2,minutes:90,kcal:600,avg_hr:130,max_hr:170,km:0});
 assert.deepEqual([s.weight.first.kg,s.weight.last.kg,s.weight.count,s.weight.avg],[72,71.4,2,71.7]);
 assert.equal(formatMinutes(95),'1 小时 35 分');assert.equal(formatMinutes(40),'40 分钟');
});
