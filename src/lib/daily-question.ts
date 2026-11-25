/**
 * 每日一问 · Question of the day. One light, playful question a day, in Beijing time, with one
 * answer to flip over — no options to pick. Most days draw from a hand-written bank of zodiac
 * and star-lore questions, shuffled afresh every round so the order never settles; every few days
 * the card is made from the date itself: today's lucky sign (with a lucky colour, number and a
 * do / don't), the sign of anyone born today, or what tonight's Moon looks like. Everyone sees the
 * same card on the same day, and it only changes at midnight.
 */
import { moonPhase } from "./sky";

export type Bilingual = { zh: string; en: string };
export type DailyExtra = { label: Bilingual; value: Bilingual; swatch?: string };
export type DailyCard = {
  kind: "bank" | "fortune" | "birthday" | "moon";
  topic: Bilingual;
  icon: string;
  question: Bilingual;
  answer: Bilingual;
  detail?: Bilingual;
  extras?: DailyExtra[];
};

const b = (zh: string, en: string): Bilingual => ({ zh, en });
const zodiacTopic = b("星座", "Zodiac"), skyTopic = b("星空", "Stars"), loreTopic = b("星星的故事", "Star lore");

type BankItem = { topic: Bilingual; icon: string; question: Bilingual; answer: Bilingual };
const q = (topic: Bilingual, icon: string, question: Bilingual, answer: Bilingual): BankItem => ({ topic, icon, question, answer });

export const questionBank: BankItem[] = [
  q(zodiacTopic, "♊", b("十二星座里，谁最容易在逛街时迷路？", "Which sign is most likely to get lost on a shopping trip?"),
    b("双子座。脑子里的两个自己商量路线，最后走了第三条。", "Gemini. The two of them debate the route and end up taking a third.")),
  q(zodiacTopic, "♍", b("十二星座一起去吃火锅，谁负责点菜？", "Twelve signs go out for hotpot. Who orders?"),
    b("处女座。顺便还会把菜单按荤素、辣度分好类。", "Virgo — who also sorts the menu by meat, veg and spice level.")),
  q(zodiacTopic, "♓", b("半夜三点还在想人生的，最可能是哪个星座？", "Who is most likely still pondering life at 3 a.m.?"),
    b("双鱼座。想着想着，就写成了一首诗。", "Pisces. Somewhere around ten past three, the thinking turns into a poem.")),
  q(zodiacTopic, "♏", b("天蝎座最怕什么？", "What is a Scorpio most afraid of?"),
    b("被别人看穿——虽然他们早就把你看穿了。", "Being seen through. They saw through you ages ago, of course.")),
  q(zodiacTopic, "♌", b("狮子座拍照的标准姿势是？", "What is a Leo’s standard photo pose?"),
    b("抬下巴、找光、站 C 位。光不够？那就自己发光。", "Chin up, find the light, centre frame. Not enough light? They glow.")),
  q(zodiacTopic, "♑", b("摩羯座的周末是怎么过的？", "How does a Capricorn spend the weekend?"),
    b("先列一张「放松计划」，然后高效地把它放松完。", "They write a relaxation plan, then relax through it with great efficiency.")),
  q(zodiacTopic, "♒", b("水瓶座说「我有个想法」，意味着什么？", "What happens when an Aquarius says “I’ve got an idea”?"),
    b("接下来十分钟，你会听到一个改变世界的点子，以及它为什么现在还不行。", "Ten minutes of a world-changing idea, followed by why it can’t happen yet.")),
  q(zodiacTopic, "♈", b("白羊座排队时在想什么？", "What is an Aries thinking in a queue?"),
    b("「有没有快速通道？……算了，我自己开一条。」", "“Is there a fast lane? …Never mind, I’ll start one.”")),
  q(zodiacTopic, "♉", b("金牛座最难拒绝的是什么？", "What can a Taurus never say no to?"),
    b("一顿好吃的。说好的减肥，从下一顿开始。", "A good meal. The diet starts next meal.")),
  q(zodiacTopic, "♋", b("巨蟹座的手机里，存得最多的是什么？", "What fills most of a Cancer’s phone?"),
    b("家人朋友的照片，和舍不得删的聊天记录。", "Photos of family and friends, and chats they can’t bear to delete.")),
  q(zodiacTopic, "♎", b("天秤座决定喝哪杯奶茶要多久？", "How long does a Libra take to choose a bubble tea?"),
    b("大约一首歌的时间。最后点了和你一样的。", "About one song. Then they order what you’re having.")),
  q(zodiacTopic, "♐", b("射手座的行李箱里永远有什么？", "What is always in a Sagittarius’s suitcase?"),
    b("一本护照、一本没看完的书，和说走就走的勇气。", "A passport, a half-read book and the nerve to just go.")),
  q(zodiacTopic, "♎", b("哪个星座最适合当「夸夸群」群主？", "Which sign should run the group chat for compliments?"),
    b("天秤座。夸人从不重样，还能顺手帮你把照片修好。", "Libra. Never the same compliment twice, and they’ll touch up your photo too.")),
  q(zodiacTopic, "♏", b("哪个星座最会记仇，也最会记恩？", "Which sign remembers every slight — and every kindness?"),
    b("天蝎座。两本账，都记得清清楚楚。", "Scorpio. Two ledgers, both kept immaculately.")),
  q(zodiacTopic, "♈", b("哪个星座最容易「三分钟热度」？", "Which sign has the shortest burst of enthusiasm?"),
    b("白羊座。不过那三分钟，是真的很热。", "Aries. But those three minutes are genuinely on fire.")),
  q(zodiacTopic, "🌙", b("失眠的夜里，各个星座都在干什么？", "What does each sign do on a sleepless night?"),
    b("双鱼在幻想，处女在复盘，射手在订机票，摩羯在想明天的工作。", "Pisces daydreams, Virgo reviews the day, Sagittarius books flights, Capricorn plans tomorrow.")),
  q(zodiacTopic, "♈", b("星座里「相爱相杀」的一对是？", "Which two signs make the classic love–hate pair?"),
    b("白羊座和天秤座：一个说「冲！」，一个说「再想想」。", "Aries and Libra: one says “Go!”, the other says “Let’s think.”")),
  q(zodiacTopic, "♋", b("哪个星座最会安慰人？", "Which sign is best at comforting people?"),
    b("巨蟹座。话不多，但会给你煮一碗热乎的面。", "Cancer. Not many words, but a hot bowl of noodles appears.")),
  q(zodiacTopic, "♑", b("哪个星座最可能把爱好变成副业？", "Which sign turns every hobby into a side business?"),
    b("摩羯座。连钓鱼都能做出一份年度报表。", "Capricorn. Even fishing gets an annual report.")),
  q(zodiacTopic, "♊", b("双子座的聊天记录长什么样？", "What does a Gemini’s chat history look like?"),
    b("同时开十个话题，每个都没聊完，但每个都很精彩。", "Ten conversations at once, none finished, all brilliant.")),
  q(zodiacTopic, "♉", b("金牛座逛超市的路线是？", "What route does a Taurus take round the supermarket?"),
    b("零食区 → 零食区 → 结账前再回一趟零食区。", "Snacks → snacks → one more lap of snacks before the till.")),
  q(zodiacTopic, "♌", b("狮子座最受不了什么？", "What can a Leo not stand?"),
    b("被忽视。哪怕只是在合照里被排到了边上。", "Being overlooked — even just standing at the edge of a group photo.")),
  q(zodiacTopic, "♍", b("处女座电脑里的文件叫什么名字？", "What are the files on a Virgo’s computer called?"),
    b("「最终版_v3_真的最终_改」。", "“final_v3_really_final_edit”.")),
  q(zodiacTopic, "♐", b("射手座最常说的一句话是？", "What does a Sagittarius say most often?"),
    b("「走！」后面通常跟着「去哪儿路上再说」。", "“Let’s go!” — usually followed by “we’ll decide where on the way.”")),
  q(zodiacTopic, "♓", b("双鱼座看一部电影会哭几次？", "How many times does a Pisces cry at one film?"),
    b("开头一次，结尾一次，片尾曲响起再来一次。", "Once at the start, once at the end, and again when the credits song plays.")),
  q(zodiacTopic, "♎", b("天秤座的购物车里，有什么放了很久？", "What has sat in a Libra’s shopping basket for ages?"),
    b("两件差不多的衣服。放了三个月，还在比较。", "Two nearly identical tops. Three months on, still comparing.")),
  q(zodiacTopic, "♑", b("十二星座里，谁最适合去北极圈等极光？", "Which sign should go to the Arctic to wait for the aurora?"),
    b("摩羯座。等得住长夜，也扛得住零下三十度。", "Capricorn. Patient through the long night, unbothered at minus thirty.")),
  q(zodiacTopic, "♏", b("天蝎座回你一个「哦」，是什么意思？", "What does a Scorpio mean by replying “ok.”?"),
    b("你最好回头看看自己刚才说了什么。", "You might want to reread what you just said.")),
  q(zodiacTopic, "♋", b("巨蟹座出门必带什么？", "What does a Cancer never leave home without?"),
    b("纸巾、充电宝、创可贴——都是给大家准备的。", "Tissues, a power bank, plasters — all for everyone else.")),
  q(zodiacTopic, "♌", b("白羊座和狮子座一起打游戏，会怎样？", "What happens when an Aries and a Leo play a game together?"),
    b("谁也不认输，一局接一局，打到天亮。", "Neither will lose, so it’s one more round until sunrise.")),
  q(zodiacTopic, "♒", b("水瓶座最想收到什么生日礼物？", "What birthday present does an Aquarius secretly want?"),
    b("别人都想不到的那种。比如一个没人去过的地方的车票。", "The one nobody else would think of — say, a ticket to somewhere no one goes.")),
  q(loreTopic, "🌌", b("牛郎和织女平时隔多远？", "How far apart are the Cowherd and the Weaver Girl?"),
    b("大约 16 光年。发一句「在吗」，要 16 年才能送到。", "About 16 light-years. A “you there?” takes sixteen years to arrive.")),
  q(loreTopic, "🌠", b("看到流星时许愿，来得及吗？", "Is there time to wish on a shooting star?"),
    b("来得及，但得先想好。大多数流星只亮一秒左右。", "Yes, if it’s ready. Most meteors only last about a second.")),
  q(loreTopic, "🐇", b("月亮上的「玉兔」，其实是什么？", "What is the “rabbit” in the Moon, really?"),
    b("颜色更深的月海，是古老的熔岩平原。在别的地方，人们看到的是一张脸、一只蟾蜍，或一位背着柴的老人。", "The darker lunar seas, old lava plains. Elsewhere people see a face, a toad or an old man carrying firewood.")),
  q(loreTopic, "🥄", b("北斗七星的勺柄指向哪里，有什么讲究？", "Why does it matter where the Big Dipper’s handle points?"),
    b("古人看它报季节：斗柄东指，天下皆春；南指是夏，西指是秋，北指是冬。", "It was a seasonal clock: handle east, spring; south, summer; west, autumn; north, winter.")),
  q(skyTopic, "✨", b("星星为什么会「一闪一闪」？", "Why do stars twinkle?"),
    b("星星自己不眨眼，是地球的大气在晃——它在替星星眨眼。", "The stars don’t blink; our wobbling air does it for them.")),
  q(skyTopic, "⭐", b("天上有没有一颗星星是你的？", "Is there a star that belongs to you?"),
    b("有。你出生那一刻正好在头顶的那颗，就算你的。去查查你生日那晚的星空吧。", "Yes: whichever star was straight overhead the moment you were born. Look up the sky of your birthday.")),
  q(loreTopic, "🦢", b("夏夜大三角是哪三颗星？", "Which three stars make the Summer Triangle?"),
    b("织女星、牛郎星，和站在中间当「鹊桥」的天鹅座天津四。", "Vega, Altair, and Deneb in Cygnus, the swan standing in as the magpie bridge between them.")),
];

const signs: { icon: string; name: Bilingual; from: [number, number]; trait: Bilingual }[] = [
  { icon: "♑", name: b("摩羯座", "Capricorn"), from: [12, 22], trait: b("看起来稳重，其实是冷笑话大师。", "Looks serious; secretly a master of deadpan jokes.") },
  { icon: "♒", name: b("水瓶座", "Aquarius"), from: [1, 20], trait: b("脑洞很大，朋友很多，懂他的人刚好一个。", "Big ideas, lots of friends, and exactly one who gets them.") },
  { icon: "♓", name: b("双鱼座", "Pisces"), from: [2, 19], trait: b("温柔又爱做梦，歌单比心事还长。", "Gentle and dreamy, with a playlist longer than their worries.") },
  { icon: "♈", name: b("白羊座", "Aries"), from: [3, 21], trait: b("想到就做，跌倒了拍拍土，继续冲。", "Thinks it, does it, dusts off, charges again.") },
  { icon: "♉", name: b("金牛座", "Taurus"), from: [4, 20], trait: b("慢热、靠谱，知道全城最好吃的那家店。", "Slow to warm up, utterly dependable, knows the best restaurant in town.") },
  { icon: "♊", name: b("双子座", "Gemini"), from: [5, 21], trait: b("聊天从不冷场，一天能有八个新爱好。", "Never a dull conversation; eight new hobbies a day.") },
  { icon: "♋", name: b("巨蟹座", "Cancer"), from: [6, 22], trait: b("外壳硬硬的，心是软的，家是最重要的。", "Hard shell, soft heart, home above all.") },
  { icon: "♌", name: b("狮子座", "Leo"), from: [7, 23], trait: b("天生主角，讲义气，夸一句能开心一整天。", "A born lead, fiercely loyal; one compliment lasts them all day.") },
  { icon: "♍", name: b("处女座", "Virgo"), from: [8, 23], trait: b("细节控，嘴上挑剔，行动上最贴心。", "Notices everything; critical in words, kindest in deeds.") },
  { icon: "♎", name: b("天秤座", "Libra"), from: [9, 23], trait: b("审美在线，人缘超好，就是选择困难。", "Great taste, everyone’s friend, can never decide.") },
  { icon: "♏", name: b("天蝎座", "Scorpio"), from: [10, 24], trait: b("神秘、专一，认定的事一定做到底。", "Mysterious and devoted; once decided, all the way.") },
  { icon: "♐", name: b("射手座", "Sagittarius"), from: [11, 23], trait: b("自由的风，乐观的笑，护照上盖满了章。", "A free wind, an easy laugh and a passport full of stamps.") },
];
/** The sign for a month and day (tropical dates; boundaries move by a day some years). */
export function signFor(month: number, day: number) {
  let found = signs[0];
  for (const sign of signs) if (month > sign.from[0] || (month === sign.from[0] && day >= sign.from[1])) found = sign;
  return month === 12 && day >= 22 ? signs[0] : found;
}

const luckyColours: (Bilingual & { swatch: string })[] = [
  { zh: "雾霾蓝", en: "Haze blue", swatch: "oklch(.72 .06 240)" }, { zh: "奶油白", en: "Cream", swatch: "oklch(.95 .03 90)" },
  { zh: "樱花粉", en: "Sakura pink", swatch: "oklch(.85 .08 0)" }, { zh: "薄荷绿", en: "Mint", swatch: "oklch(.86 .09 165)" },
  { zh: "琥珀橙", en: "Amber", swatch: "oklch(.78 .15 65)" }, { zh: "星夜紫", en: "Night violet", swatch: "oklch(.55 .14 295)" },
  { zh: "柠檬黄", en: "Lemon", swatch: "oklch(.92 .15 105)" }, { zh: "珊瑚红", en: "Coral", swatch: "oklch(.72 .15 30)" },
  { zh: "燕麦色", en: "Oat", swatch: "oklch(.85 .04 80)" }, { zh: "湖水青", en: "Lake teal", swatch: "oklch(.7 .09 200)" },
  { zh: "月光银", en: "Moonlight silver", swatch: "oklch(.86 .01 250)" }, { zh: "焦糖棕", en: "Caramel", swatch: "oklch(.6 .1 60)" },
];
const dos: Bilingual[] = [
  b("早点睡", "Turn in early"), b("给老朋友发条消息", "Message an old friend"), b("听一首没听过的歌", "Play a song you’ve never heard"),
  b("出门走走，看看天", "Step outside and look up"), b("吃点甜的", "Have something sweet"), b("把一件小事做完", "Finish one small thing"),
  b("学一个法语单词", "Learn one French word"), b("拍一张天空", "Take a photo of the sky"), b("收拾一下桌面", "Tidy your desk"),
  b("对别人说声谢谢", "Say thank you to someone"), b("多喝几杯水", "Drink more water"), b("读十页书", "Read ten pages"),
  b("发呆五分钟", "Do nothing for five minutes"), b("试一家新店", "Try a new place to eat"), b("找找今晚的月亮", "Find tonight’s Moon"),
  b("写几行日记", "Write a few lines in a journal"),
];
const donts: Bilingual[] = [
  b("熬夜", "Staying up late"), b("想太多", "Overthinking"), b("空腹喝咖啡", "Coffee on an empty stomach"), b("和自己生气", "Being cross with yourself"),
  b("拖延", "Putting things off"), b("刷手机到半夜", "Scrolling past midnight"), b("不吃早饭", "Skipping breakfast"), b("把话憋在心里", "Bottling things up"),
];

const moonLines: [number, Bilingual][] = [
  [.034, b("今晚几乎看不到月亮——正好，星星会格外清楚。", "Almost no Moon tonight — which means the stars get the stage.")],
  [.216, b("一弯细细的月牙，傍晚挂在西边，像谁笑了一下。", "A thin crescent in the west at dusk, like someone half-smiling.")],
  [.284, b("上弦月，半个月亮亮着，前半夜最好看。", "First quarter: half lit, at its best in the evening.")],
  [.466, b("月亮快圆了，鼓鼓的，整个前半夜都陪着你。", "Nearly full and plump, keeping you company most of the night.")],
  [.534, b("满月！整晚都在，抬头就能看到。记得拍一张。", "Full Moon! Up all night — look up, and take a picture.")],
  [.716, b("刚过满月，月亮升得晚一些，适合熬夜的人。", "Just past full; it rises later — one for the night owls.")],
  [.784, b("下弦月，后半夜才升起，早起的人能在清晨看到它。", "Last quarter: rises after midnight; early risers see it at dawn.")],
  [.966, b("残月，只在黎明前露个脸，像在说早安。", "A waning sliver that shows up just before dawn to say good morning.")],
  [1.01, b("今晚几乎看不到月亮——正好，星星会格外清楚。", "Almost no Moon tonight — which means the stars get the stage.")],
];

const DAY = 86_400_000, BEIJING = 8 * 3_600_000;
/** Days since 1970-01-01 in Beijing time, so everyone sees the same question on the same date. */
export const beijingDay = (now = Date.now()) => Math.floor((now + BEIJING) / DAY);

/** A small seeded generator, so a day always draws the same things. */
function random(seed: number) {
  let state = (seed * 2654435761) >>> 0;
  return () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = <T,>(list: T[], next: () => number) => list[Math.floor(next() * list.length)];

/** The bank, reshuffled once per round: every question comes up once before any repeats. */
function bankItem(index: number) {
  const n = questionBank.length, round = Math.floor(index / n), next = random(round + 7919);
  const order = questionBank.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return questionBank[order[((index % n) + n) % n]];
}

/**
 * Of every six days, the first is a lucky-sign card, the fourth alternates between today's
 * birthday sign and tonight's Moon, and the other four come from the bank, in order.
 */
export function dailyCard(day: number): DailyCard {
  const slot = ((day % 6) + 6) % 6, week = Math.floor(day / 6);
  const date = new Date(day * DAY), month = date.getUTCMonth() + 1, dayOfMonth = date.getUTCDate();
  if (slot === 0) {
    const next = random(day), sign = pick(signs, next), colour = pick(luckyColours, next), number = 1 + Math.floor(next() * 99);
    return {
      kind: "fortune", topic: b("今日运势", "Today’s luck"), icon: "🍀",
      question: b("今天哪个星座运气最好？", "Which sign has the best luck today?"),
      answer: b(`${sign.icon} ${sign.name.zh}`, `${sign.icon} ${sign.name.en}`),
      detail: b("今天的好运落在它头上。其他星座也别急，明天轮到谁还不一定呢。", "Today the luck lands on them. Everyone else: tomorrow is anyone’s guess."),
      extras: [
        { label: b("幸运色", "Lucky colour"), value: colour, swatch: colour.swatch },
        { label: b("幸运数字", "Lucky number"), value: b(String(number), String(number)) },
        { label: b("宜", "Do"), value: pick(dos, next) },
        { label: b("忌", "Don’t"), value: pick(donts, next) },
      ],
    };
  }
  if (slot === 3 && week % 2 === 0) {
    const sign = signFor(month, dayOfMonth);
    return {
      kind: "birthday", topic: b("生日星座", "Birthday sign"), icon: "🎂",
      question: b(`今天（${month} 月 ${dayOfMonth} 日）过生日的人，是什么星座？`, `Someone born today (${dayOfMonth} ${date.toLocaleString("en-GB", { month: "long", timeZone: "UTC" })}) — what’s their sign?`),
      answer: b(`${sign.icon} ${sign.name.zh}`, `${sign.icon} ${sign.name.en}`),
      detail: sign.trait,
    };
  }
  if (slot === 3) {
    const moon = moonPhase(new Date(day * DAY - BEIJING + 21 * 3_600_000)), lit = Math.round(moon.illumination * 100);
    return {
      kind: "moon", topic: b("今晚的月亮", "Tonight’s Moon"), icon: "🌙",
      question: b("今晚的月亮是什么样子？", "What will the Moon look like tonight?"),
      answer: b(`${moon.name.zh} · 亮了 ${lit}%`, `${moon.name.en} · ${lit}% lit`),
      detail: moonLines.find(([limit]) => moon.fraction < limit)![1],
    };
  }
  const item = bankItem(week * 4 + [0, 0, 1, 0, 2, 3][slot]);
  return { kind: "bank", ...item };
}
