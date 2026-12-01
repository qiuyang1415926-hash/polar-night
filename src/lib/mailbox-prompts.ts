/** Little questions for the mailbox composer, grouped by mood. A postcard that answers one starts with
 *  "✦ question\n", so the wall can show the question and gather other answers to it. */
export type PromptTheme='all'|'school'|'now'|'heart'|'small'|'far';
export type Prompt=[zh:string,en:string];

export const PROMPT_THEMES:{id:PromptTheme;zh:string;en:string}[]=[
 {id:'all',zh:'随便',en:'Any'},
 {id:'school',zh:'高中',en:'High school'},
 {id:'now',zh:'近况',en:'These days'},
 {id:'heart',zh:'心里话',en:'From the heart'},
 {id:'small',zh:'小事',en:'Small things'},
 {id:'far',zh:'远方',en:'Far away'},
];

export const PROMPT_BANK:Record<Exclude<PromptTheme,'all'>,Prompt[]>={
 school:[
  ['高中教室窗外，你记得的那棵树或那片天','The tree or patch of sky outside your high-school window'],
  ['晚自习下课铃响之后，你通常去哪儿','Where you went when the evening study bell rang'],
  ['一位到现在还会想起的老师，和他/她说过的一句话','A teacher you still think of, and one thing they said'],
  ['课桌上刻过、写过或贴过什么','Something carved, written or stuck on your desk'],
  ['食堂或小卖部里最想再吃一次的东西','The canteen or tuck-shop thing you’d eat once more'],
  ['高中时以为很严重、现在想来很可爱的一件事','Something that felt huge in high school and seems sweet now'],
  ['同桌的名字，和你们之间的一个小秘密','Your deskmate’s name, and a small secret you shared'],
  ['那时候耳机里循环最多的一首歌','The song on repeat in your earphones back then'],
  ['毕业那天，你最后看了一眼什么','The last thing you looked at on graduation day'],
  ['想对高考前一晚的自己说什么','What you’d tell yourself the night before the big exam'],
  ['传过的一张纸条，上面写了什么','A note passed in class, and what it said'],
  ['操场、走廊或楼梯间里的一段回忆','A memory from the track, a corridor or a stairwell'],
  ['高中时最好的朋友，现在还联系吗','Your closest friend in high school: still in touch?'],
  ['黑板报、运动会或艺术节，你负责过什么','Sports day, art fest or the class blackboard: your part in it'],
  ['那时候的梦想，现在离它近了还是远了','Your dream back then: closer now, or further?'],
  ['一场雨、一场雪，或者一个停电的晚上','A rainstorm, a snowfall, or a night the power went out'],
  ['假如能回去上一节课，你选哪一节','If you could sit through one class again, which one?'],
  ['校服的样子，和你偷偷改过它的地方','Your uniform, and how you secretly made it yours'],
 ],
 now:[
  ['今晚的天空是什么样？','What does the sky look like tonight?'],
  ['我正在哪里写下这张','Where I am writing this from'],
  ['此刻窗外有什么','What is outside my window right now'],
  ['最近睡得好吗？','Have you been sleeping well lately?'],
  ['这周吃过最好吃的一顿饭','The best meal you had this week'],
  ['最近在忙的事，说给陌生人听','What keeps you busy these days, told to a stranger'],
  ['最近在好奇什么','Something I am curious about lately'],
  ['你住的地方，今天是什么天气','The weather where you live today'],
  ['最近常走的一条路','A road you walk often these days'],
  ['今天最好的一个瞬间','The best moment of today'],
  ['最近学会的一件小事','A small thing you learned recently'],
  ['手机里最近的一张照片拍了什么','What the latest photo on your phone shows'],
  ['这阵子让你撑下去的东西','What has been keeping you going lately'],
  ['最近一次认真吃早饭是什么时候','When you last sat down to a proper breakfast'],
  ['如果今天可以请一天假，你想做什么','If you could take today off, what would you do?'],
 ],
 heart:[
  ['最近有没有好好照顾自己？','Have you been looking after yourself lately?'],
  ['一句曾经接住过你的话','Words that once caught you when you were falling'],
  ['一个想说谢谢、却一直没说出口的人','Someone you meant to thank but never did'],
  ['你最近在原谅自己的一件事','Something you’re learning to forgive yourself for'],
  ['想家的时候，最先想到什么','What comes to mind first when you miss home'],
  ['一个让你觉得被理解的瞬间','A moment you felt truly understood'],
  ['你很珍惜、但很少提起的一段关系','A bond you treasure but rarely mention'],
  ['如果可以给难过的陌生人一个拥抱，你会说什么','What you’d say to a sad stranger along with a hug'],
  ['一件你坚持了很久的小事','A small thing you’ve kept doing for a long time'],
  ['这一年里，你变得更温柔还是更勇敢了','This year, did you grow gentler or braver?'],
  ['你害怕过、后来发现没那么可怕的东西','Something you feared that turned out not so scary'],
  ['给五年前的自己写一句','A line to yourself five years ago'],
  ['你心里一个永远亮着的地方','A place in your heart where the light is always on'],
  ['最近一次哭或笑到停不下来','The last time you couldn’t stop laughing or crying'],
 ],
 small:[
  ['最近让我笑出来的一件小事','A small thing that made me smile lately'],
  ['送给读到这张的人一首歌','A song for whoever reads this'],
  ['一本想塞进陌生人口袋的书','A book I would slip into a stranger’s pocket'],
  ['一个我喜欢的词，和喜欢它的理由','A word I love, and why'],
  ['一种让你安心的气味','A smell that makes you feel safe'],
  ['路上偶遇的一只猫、一只狗或一只鸟','A cat, dog or bird you met on the way'],
  ['你口袋或包里现在有什么','What’s in your pocket or bag right now'],
  ['一部看了很多遍的电影','A film you’ve watched again and again'],
  ['最喜欢的季节里最喜欢的一天','Your favourite day of your favourite season'],
  ['陌生人对你做过的一件温柔的事','A kind thing a stranger once did for you'],
  ['一样你舍不得扔的旧东西','An old thing you can’t bring yourself to throw away'],
  ['你推荐的一家小店或一个角落','A little shop or corner you’d recommend'],
  ['一个让你一下子开心起来的颜色','A colour that cheers you up at once'],
  ['今天喝了什么','What you drank today'],
 ],
 far:[
  ['给一年后路过的人留一句话','A line for someone passing by a year from now'],
  ['你最想再回去一次的地方','The place you most want to go back to'],
  ['一座你没去过、却总想起的城市','A city you’ve never been to but often think of'],
  ['十年后的你，希望在过怎样的一天','The ordinary day you hope to live ten years from now'],
  ['如果可以给宇宙寄一张明信片','If you could mail one postcard to the universe'],
  ['一次说走就走的出发','A time you just packed up and went'],
  ['你看过最美的一次日出或日落','The most beautiful sunrise or sunset you’ve seen'],
  ['家乡的一样东西，别处都找不到','Something from your hometown found nowhere else'],
  ['想和谁一起去看海','Who you’d like to see the sea with'],
  ['现在的你，离小时候想成为的人有多远','How far you are from who you wanted to be as a kid'],
  ['想对未来世界说的一句话','One line for the world of the future'],
  ['一颗你记得名字的星星或星座','A star or constellation you know by name'],
 ],
};

export type BankTheme=Exclude<PromptTheme,'all'>;
export type Bank=Record<BankTheme,Prompt[]>;
export const BANK_THEMES=Object.keys(PROMPT_BANK) as BankTheme[];
export const ALL_PROMPTS:Prompt[]=BANK_THEMES.flatMap(theme=>PROMPT_BANK[theme]);
const BUILT_IN=new Set(ALL_PROMPTS.map(pair=>pair[0]));
export const isBuiltIn=(zh:string)=>BUILT_IN.has(zh);

/** A question the blogger added in the studio, or a hidden built-in one (status 'hidden', same zh). */
export type CustomPrompt={id:string;theme:BankTheme;zh:string;en:string;status:'visible'|'hidden';created_at?:string};
/** The built-in questions, minus the ones the blogger hid, plus the ones they added (an empty English falls back to the Chinese). */
export function buildBank(custom:CustomPrompt[]=[]):Bank{
 const hidden=new Set(custom.filter(item=>item.status==='hidden').map(item=>item.zh));
 const bank={} as Bank;
 for(const theme of BANK_THEMES){
  const added=custom.filter(item=>item.status==='visible'&&item.theme===theme&&!BUILT_IN.has(item.zh)).map(item=>[item.zh,item.en||item.zh] as Prompt);
  bank[theme]=[...PROMPT_BANK[theme].filter(pair=>!hidden.has(pair[0])),...added];
 }
 return bank;
}
export const flatten=(bank:Bank)=>BANK_THEMES.flatMap(theme=>bank[theme]);
export const promptsFor=(theme:PromptTheme,bank:Bank=PROMPT_BANK)=>theme==='all'?flatten(bank):bank[theme];

/** Three different prompts from a theme, the same three for the same seed (so the server and browser agree). */
export function pickPrompts(theme:PromptTheme,seed:number,count=3,bank:Bank=PROMPT_BANK):Prompt[]{
 const pool=promptsFor(theme,bank),out:number[]=[];let value=seed>>>0;
 while(out.length<Math.min(count,pool.length)){value=(Math.imul(value,1103515245)+12345)>>>0;const index=(value>>>8)%pool.length;if(!out.includes(index))out.push(index);}
 return out.map(index=>pool[index]);
}

/** Today's question: everyone sees the same one all day (days counted in Beijing/Taipei time), and it changes daily. */
export function dailyPrompt(day:number,bank:Bank=PROMPT_BANK):Prompt|null{
 const pool=flatten(bank);if(!pool.length)return null;
 // Walk the bank with a stride coprime to its size (about the golden ratio of it): every question comes up once
 // per round, and neighbouring days land far apart in the list.
 const size=pool.length,gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;let step=Math.max(1,Math.round(size*.618));while(size>1&&gcd(step,size)!==1)step++;
 return pool[(((day*step)%size)+size)%size];
}

/** A question written in either language, as one key: so Chinese and English answers to it gather together. */
export function promptKey(text:string,all:Prompt[]=ALL_PROMPTS){const found=all.find(([zh,en])=>zh===text||en===text);return found?found[0]:text;}

/** Checks what the studio sends for a new question. */
export function promptInput(raw:unknown):Omit<CustomPrompt,'id'|'created_at'>{
 const value=(raw&&typeof raw==='object'?raw:{}) as Record<string,unknown>;
 const theme=String(value.theme??''),zh=String(value.zh??'').trim(),en=String(value.en??'').trim(),status=value.status==='hidden'?'hidden':'visible';
 if(!(BANK_THEMES as string[]).includes(theme))throw new Error('请选择问题的类别。');
 if(!zh||zh.length>80||/[\u0000-\u001f]/.test(zh))throw new Error('中文问题请写 1–80 个字。');
 if(en.length>160||/[\u0000-\u001f]/.test(en))throw new Error('英文问题请控制在 160 个字符以内。');
 return {theme:theme as BankTheme,zh,en,status};
}

/** Quick marks a visitor can leave on a postcard, instead of writing a comment. */
export const REACTIONS=[
 {kind:'moon',mark:'🌙',zh:'读到了',en:'Read it'},
 {kind:'hug',mark:'🫂',zh:'抱抱',en:'A hug'},
 {kind:'spark',mark:'✨',zh:'喜欢',en:'Love this'},
 {kind:'laugh',mark:'😄',zh:'笑了',en:'Made me smile'},
 {kind:'sprout',mark:'🌱',zh:'加油',en:'Keep going'},
] as const;
export type ReactionKind=typeof REACTIONS[number]['kind'];
export const isReaction=(value:unknown):value is ReactionKind=>REACTIONS.some(item=>item.kind===value);
