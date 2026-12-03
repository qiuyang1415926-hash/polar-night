import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(error){if(/^\.\.?\//.test(specifier)&&!specifier.split('/').at(-1).includes('.'))return next(specifier+'.ts',context);throw error;}}});
const {validateDocument}=await import('../src/lib/cms/document-validation.ts');
const {displayName,entries,skillGroups,projects,resolveProjects,primaryEmail}=await import('../src/lib/career.ts');
test('a lowercase Latin name is capitalised; other names stay as written',()=>{
 assert.equal(displayName({personalName:'qiuyang he'}),'Qiuyang He');
 assert.equal(displayName({personalName:'McKay Li'}),'McKay Li');
 assert.equal(displayName({personalName:'秋阳'}),'秋阳');
 assert.equal(displayName(null),'Qiuyang He');
});
test('résumé lines split into date, title, detail and note',()=>{
 assert.deepEqual(entries('2022 – 2026 · USTC · B.S. in Physics\nPresent · Lab | Intern | Graph networks · MD'),[
  {when:'2022 – 2026',title:'USTC',detail:'B.S. in Physics',note:''},
  {when:'Present',title:'Lab',detail:'Intern',note:'Graph networks · MD'},
 ]);
 assert.deepEqual(entries('Dean’s list'),[{when:'',title:'Dean’s list',detail:'',note:''}]);
});
test('skills are grouped by label',()=>{
 assert.deepEqual(skillGroups('Languages · Python, C，TypeScript\nLaTeX、Git'),[{label:'Languages',items:['Python','C','TypeScript']},{label:'',items:['LaTeX','Git']}]);
});
test('projects come from the studio when written, the built-in list otherwise, and unsafe links are dropped',()=>{
 assert.ok(projects(null).length>=5);
 const written=projects({projects:'A | does b | javascript:alert(1) | X\nC | d | https://example.com | Y'});
 assert.deepEqual(written.map(p=>p.href),['','https://example.com']);
 const resolved=resolveProjects(projects(null),[{title:'computer-intro',slug:'cms-resource-1'}]);
 assert.ok(resolved.some(p=>p.href==='/resources/cms-resource-1'));
 assert.ok(!resolveProjects(projects(null),[]).some(p=>p.href.startsWith('resource:')));
});
test('the first email contact is the one to write to',()=>{
 assert.equal(primaryEmail({contacts:'GitHub | https://github.com/x\nEmail | a@b.co\nb@c.co'}),'a@b.co');
});
test('the studio saves the career fields and refuses a CV link that is neither on the site nor HTTPS',()=>{
 const base={displayName:'x',englishName:'',identity:'y',bio:'z',interests:'',quote:'',avatar:'',website:''};
 const saved=validateDocument('profile',{order:0,data:{...base,headline:'Physics',education:'2022 · USTC',cv:'/api/resources/cms-resource-1'}}).data;
 assert.equal(saved.headline,'Physics');assert.equal(saved.education,'2022 · USTC');assert.equal(saved.cv,'/api/resources/cms-resource-1');
 assert.throws(()=>validateDocument('profile',{order:0,data:{...base,cv:'javascript:alert(1)'}}));
 assert.throws(()=>validateDocument('profile',{order:0,data:{...base,cv:'//evil.example/cv.pdf'}}));
});

test("projects take a symbol and a colour, keep a built-in symbol by title, and ignore old picture addresses", () => {
  const list = projects({ projects: [
    "My app | Does things | https://example.com | Web | 🪐 | 3",
    "A poet in C | Rewritten | /research#poetry | LM",
    "Odd | x | javascript:alert(1) | t | /api/media/0f8fad5b-d9cb-469f-a165-70867728950e | 9",
    "Long | y | /about | z | abcdef",
  ].join("\n") });
  assert.equal(list[0].symbol, "🪐");
  assert.equal(list[0].tone, 2);
  assert.equal(list[1].symbol, "诗");
  assert.equal(list[1].tone, 1);
  assert.equal(list[2].symbol, "");
  assert.equal(list[2].tone, 2);
  assert.equal(list[2].href, "");
  assert.equal(list[3].symbol, "abc");
  assert.equal(projects({ projects: "" }).length, 6);
});
