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
