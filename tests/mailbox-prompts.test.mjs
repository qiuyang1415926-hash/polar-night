import test from 'node:test';import assert from 'node:assert/strict';
const {PROMPT_BANK,PROMPT_THEMES,ALL_PROMPTS,pickPrompts,promptKey}=await import('../src/lib/mailbox-prompts.ts');
test('every theme has plenty of questions and none repeats',()=>{
 for(const theme of PROMPT_THEMES.filter(item=>item.id!=='all'))assert.ok(PROMPT_BANK[theme.id].length>=10,theme.id);
 assert.equal(new Set(ALL_PROMPTS.map(pair=>pair[0])).size,ALL_PROMPTS.length);assert.equal(new Set(ALL_PROMPTS.map(pair=>pair[1])).size,ALL_PROMPTS.length);
});
test('a seed always draws the same three different questions from its theme',()=>{
 for(const {id} of PROMPT_THEMES)for(let seed=0;seed<200;seed++){const drawn=pickPrompts(id,seed);assert.deepEqual(drawn,pickPrompts(id,seed));assert.equal(new Set(drawn).size,3);if(id!=='all')for(const pair of drawn)assert.ok(PROMPT_BANK[id].includes(pair));}
});
test('rerolling reaches every question',()=>{const seen=new Set();for(let seed=0;seed<2000;seed++)for(const pair of pickPrompts('all',seed))seen.add(pair[0]);assert.equal(seen.size,ALL_PROMPTS.length);});
test('a question in either language gathers under one key',()=>{const [zh,en]=PROMPT_BANK.school[0];assert.equal(promptKey(zh),zh);assert.equal(promptKey(en),zh);assert.equal(promptKey('自己写的问题'),'自己写的问题');});
const {buildBank,flatten,dailyPrompt,promptInput,REACTIONS,isReaction}=await import('../src/lib/mailbox-prompts.ts');
test('the blogger’s questions join their theme, and hidden built-ins leave it',()=>{
 const [zh]=PROMPT_BANK.heart[0];
 const bank=buildBank([{id:'a',theme:'school',zh:'第一次住校的晚上',en:'',status:'visible'},{id:'b',theme:'heart',zh,en:'',status:'hidden'},{id:'c',theme:'far',zh:'停用的问题',en:'',status:'hidden'}]);
 assert.deepEqual(bank.school.at(-1),['第一次住校的晚上','第一次住校的晚上']);
 assert.equal(bank.school.length,PROMPT_BANK.school.length+1);
 assert.ok(!bank.heart.some(pair=>pair[0]===zh));
 assert.equal(bank.far.length,PROMPT_BANK.far.length);
 assert.ok(pickPrompts('school',1,3,bank).every(pair=>bank.school.includes(pair)));
});
test('today’s question holds all day and changes from one day to the next',()=>{
 const bank=buildBank();for(let day=20000;day<20400;day++){assert.deepEqual(dailyPrompt(day,bank),dailyPrompt(day,bank));assert.notDeepEqual(dailyPrompt(day,bank),dailyPrompt(day+1,bank));}
 const empty=Object.fromEntries(Object.keys(PROMPT_BANK).map(key=>[key,[]]));assert.equal(dailyPrompt(1,empty),null);
 const seen=new Set();for(let day=0;day<3000;day++)seen.add(dailyPrompt(day,bank)[0]);assert.equal(seen.size,flatten(bank).length);
});
test('a new question is checked before it is stored',()=>{
 assert.deepEqual(promptInput({theme:'now',zh:'  今天几点起床？ ',en:'What time did you get up?'}),{theme:'now',zh:'今天几点起床？',en:'What time did you get up?',status:'visible'});
 assert.throws(()=>promptInput({theme:'all',zh:'x'}));assert.throws(()=>promptInput({theme:'now',zh:''}));assert.throws(()=>promptInput({theme:'now',zh:'x'.repeat(81)}));assert.throws(()=>promptInput(null));
});
test('reactions are a fixed small set',()=>{assert.equal(REACTIONS.length,5);assert.ok(isReaction('moon'));assert.ok(!isReaction('angry'));});
