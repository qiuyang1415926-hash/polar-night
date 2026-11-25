import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {dailyCard,beijingDay,signFor,questionBank}=await import('../src/lib/daily-question.ts');
const {isResizablePhoto,sizedPhotoSrc,gridSrc}=await import('../src/lib/media-library.ts');
test('the day turns over at midnight in Beijing',()=>{
 assert.equal(beijingDay(Date.UTC(2026,10,25,15,59)),beijingDay(Date.UTC(2026,10,25,0,0)));
 assert.equal(beijingDay(Date.UTC(2026,10,25,16,0)),beijingDay(Date.UTC(2026,10,25,0,0))+1);
});
test('a day always shows the same card, and neighbouring days differ',()=>{
 const today=beijingDay(Date.UTC(2026,10,25,4));
 assert.deepEqual(dailyCard(today),dailyCard(today));
 for(let day=today;day<today+60;day++)assert.notDeepEqual(dailyCard(day).question,dailyCard(day+1).question);
});
test('every bank question comes up once before any repeats',()=>{
 const start=questionBank.length*100*6,seen=new Set(); // a day whose first bank question opens a fresh round
 for(let day=start;seen.size<questionBank.length+1&&day<start+400;day++){const card=dailyCard(day);if(card.kind==='bank'){assert.ok(!seen.has(card.question.zh)||seen.size===questionBank.length,card.question.zh);seen.add(card.question.zh);}}
 assert.equal(seen.size,questionBank.length);
});
test('the card mixes bank questions with lucky signs, birthdays and the Moon',()=>{
 const kinds=new Set();for(let day=20000;day<20012;day++)kinds.add(dailyCard(day).kind);
 assert.deepEqual([...kinds].sort(),['bank','birthday','fortune','moon']);
 const fortune=Array.from({length:6},(_,i)=>dailyCard(20000+i)).find(card=>card.kind==='fortune');
 assert.equal(fortune.extras.length,4);
});
test('birthday signs follow the usual dates',()=>{
 assert.equal(signFor(11,25).name.en,'Sagittarius');assert.equal(signFor(12,22).name.en,'Capricorn');assert.equal(signFor(1,19).name.en,'Capricorn');
 assert.equal(signFor(1,20).name.en,'Aquarius');assert.equal(signFor(3,20).name.en,'Pisces');assert.equal(signFor(8,23).name.en,'Virgo');
});
test('grid photos can ask for a smaller copy, other addresses stay as they are',()=>{
 const id='/api/media/123e4567-e89b-12d3-a456-426614174000';
 assert.equal(gridSrc(id),`${id}?w=960`);assert.ok(isResizablePhoto(`${id}?w=960`));assert.ok(!isResizablePhoto(id));
 assert.equal(sizedPhotoSrc(`${id}?w=960`,384),`${id}?w=480`);assert.equal(sizedPhotoSrc(`${id}?w=960`,1200),`${id}?w=960`);
 assert.equal(sizedPhotoSrc('https://example.com/a.jpg',480),'https://example.com/a.jpg');
});
