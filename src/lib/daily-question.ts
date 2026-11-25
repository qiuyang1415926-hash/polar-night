/**
 * 每日一问 · Question of the day. A small, hand-checked bank: constellations and zodiac lore,
 * the sky, everyday physics, a little French and a little history. One question per day in
 * Beijing time; the order interleaves topics so consecutive days rarely repeat a category.
 */
export type Bilingual = { zh: string; en: string };
export type DailyQuestion = {
  topic: Bilingual;
  icon: string;
  question: Bilingual;
  options: Bilingual[];
  answer: number;
  note: Bilingual;
};

const b = (zh: string, en: string): Bilingual => ({ zh, en });
const constellation = b("星座", "Constellations"), zodiac = b("十二星座", "Zodiac"), sky = b("天文", "Astronomy");
const science = b("科学", "Science"), french = b("法语", "French"), lore = b("古人的天空", "Old skies"), curious = b("冷知识", "Curious");

export const dailyQuestions: DailyQuestion[] = [
  { topic: constellation, icon: "✦", question: b("北极星属于哪个星座？", "Which constellation is Polaris, the North Star, part of?"),
    options: [b("大熊座", "Ursa Major"), b("小熊座", "Ursa Minor"), b("仙后座", "Cassiopeia"), b("天龙座", "Draco")], answer: 1,
    note: b("北极星是小熊座 α（勾陈一），在小熊的尾巴尖上。因为岁差，大约一万两千年后，织女星会成为离北天极很近的亮星。", "Polaris is Alpha Ursae Minoris, at the tip of the Little Bear’s tail. Because of precession, in about 12,000 years Vega will be the bright star near the north celestial pole.") },
  { topic: zodiac, icon: "♈", question: b("星座运势里的「白羊座」是 3 月 21 日到 4 月 19 日。如今这段时间，太阳实际上大多在哪个星座里？", "Astrology’s Aries runs from 21 March to 19 April. Which constellation is the Sun actually in for most of those days today?"),
    options: [b("白羊座", "Aries"), b("双鱼座", "Pisces"), b("金牛座", "Taurus"), b("宝瓶座", "Aquarius")], answer: 1,
    note: b("占星用的十二宫从春分点起算，每宫 30°。岁差让春分点约每 72 年西移 1°，两千多年下来已经从白羊座移进了双鱼座，所以日期和真实星空差了将近一个星座。", "Astrological signs are 30° slices counted from the March equinox. Precession drifts that point about 1° every 72 years, and over two millennia it has slid from Aries into Pisces, so the dates now lag the real sky by nearly a whole sign.") },
  { topic: sky, icon: "☀️", question: b("太阳光到达地球大约需要多久？", "Roughly how long does sunlight take to reach Earth?"),
    options: [b("约 8 秒", "About 8 seconds"), b("约 8 分钟", "About 8 minutes"), b("约 1 小时", "About an hour"), b("约 8 小时", "About 8 hours")], answer: 1,
    note: b("平均约 8 分 20 秒。你看到的太阳，永远是它 8 分多钟以前的样子。", "About 8 minutes 20 seconds on average. The Sun you see is always the Sun of eight minutes ago.") },
  { topic: french, icon: "🇫🇷", question: b("法语的星期一 lundi，名字来自哪个天体？", "French lundi (Monday) is named after which body in the sky?"),
    options: [b("月亮", "The Moon"), b("火星", "Mars"), b("太阳", "The Sun"), b("水星", "Mercury")], answer: 0,
    note: b("lundi 来自 Lune（月亮）。顺着往下：mardi 火星 Mars，mercredi 水星 Mercure，jeudi 木星 Jupiter，vendredi 金星 Vénus。", "Lundi comes from la Lune. The rest follow the planets: mardi Mars, mercredi Mercure, jeudi Jupiter, vendredi Vénus.") },
  { topic: lore, icon: "🐉", question: b("二十八宿分为四象，东方七宿合称什么？", "The 28 Chinese lunar mansions form four Symbols. Which one rules the east?"),
    options: [b("青龙", "Azure Dragon"), b("白虎", "White Tiger"), b("朱雀", "Vermilion Bird"), b("玄武", "Black Tortoise")], answer: 0,
    note: b("东方青龙、西方白虎、南方朱雀、北方玄武。角、亢、氐、房、心、尾、箕七宿连成一条龙。", "Azure Dragon in the east, White Tiger in the west, Vermilion Bird in the south, Black Tortoise in the north. The seven eastern mansions trace one long dragon.") },
  { topic: science, icon: "🌈", question: b("一道普通的彩虹（主虹），最外圈是什么颜色？", "On an ordinary (primary) rainbow, which colour is on the outside?"),
    options: [b("紫色", "Violet"), b("绿色", "Green"), b("红色", "Red"), b("蓝色", "Blue")], answer: 2,
    note: b("主虹外红内紫。如果运气好看到外侧更淡的副虹（古称「霓」），它的颜色顺序正好反过来。", "Red outside, violet inside. If you spot the fainter secondary bow beyond it, its colours run the other way round.") },
  { topic: constellation, icon: "✦", question: b("国际天文学联合会（IAU）一共认定了多少个星座？", "How many constellations does the International Astronomical Union recognise?"),
    options: [b("12 个", "12"), b("48 个", "48"), b("88 个", "88"), b("108 个", "108")], answer: 2,
    note: b("88 个，1922 年确定名单，1930 年划好边界，整片天空就像一张拼好的地图。48 是托勒密古书里的数目。", "88: the list was fixed in 1922 and the borders drawn in 1930, so the whole sky is a finished map. 48 is the number in Ptolemy’s ancient catalogue.") },
  { topic: curious, icon: "📄", question: b("一张 0.1 毫米厚的纸，理论上对折多少次，厚度就能超过地球到月球的距离？", "In theory, how many times would you fold a 0.1 mm sheet of paper to make it thicker than the distance to the Moon?"),
    options: [b("42 次", "42"), b("100 次", "100"), b("1000 次", "1,000"), b("一百万次", "A million")], answer: 0,
    note: b("每折一次厚度翻倍。2⁴² × 0.1 毫米 ≈ 44 万公里，比地月平均距离 38.4 万公里还远。指数增长就是这么不讲道理。", "Each fold doubles it. 2⁴² × 0.1 mm ≈ 440,000 km, beyond the Moon’s average 384,400 km. Exponential growth is unreasonable like that.") },
  { topic: zodiac, icon: "♎", question: b("黄道十二星座里，唯一一个不是人、也不是动物的是？", "Of the twelve zodiac signs, which is the only one that is neither a person nor an animal?"),
    options: [b("宝瓶座", "Aquarius"), b("天秤座", "Libra"), b("室女座", "Virgo"), b("摩羯座", "Capricorn")], answer: 1,
    note: b("天秤座是一杆秤。宝瓶座其实是一个倒水的人，摩羯是半羊半鱼的怪兽。", "Libra is a pair of scales. Aquarius is a man pouring water, and Capricorn a sea-goat.") },
  { topic: sky, icon: "🌍", question: b("地球一年中离太阳最近的时候在几月？", "In which month is Earth closest to the Sun?"),
    options: [b("1 月", "January"), b("4 月", "April"), b("7 月", "July"), b("10 月", "October")], answer: 0,
    note: b("近日点在每年 1 月初，正是北半球的冬天。季节由地轴约 23.4° 的倾斜决定，而不是远近。", "Perihelion falls in early January, in the depths of northern winter. Seasons come from Earth’s 23.4° tilt, not its distance.") },
  { topic: french, icon: "🇫🇷", question: b("法语单词 étoile 是什么意思？", "What does the French word étoile mean?"),
    options: [b("月亮", "Moon"), b("天空", "Sky"), b("星星", "Star"), b("云", "Cloud")], answer: 2,
    note: b("étoile 是星星。étoile filante 是流星，字面意思是「划过的星星」。", "Étoile is a star. A shooting star is une étoile filante, literally a “streaking star”.") },
  { topic: lore, icon: "🔥", question: b("《诗经》「七月流火」里的「火」，指的是什么？", "In the Book of Songs line “in the seventh month the Fire flows”, what is the Fire?"),
    options: [b("火星", "The planet Mars"), b("心宿二（大火星）", "Antares, the “Great Fire”"), b("夏天的炎热", "Summer heat"), b("萤火虫", "Fireflies")], answer: 1,
    note: b("「火」是天蝎座的红色亮星心宿二，古称大火。农历七月黄昏它向西落下，意思是暑气将退、天要转凉，并不是天气炎热。", "It is Antares, the red heart of Scorpius. In the seventh lunar month it sinks westward at dusk, a sign that summer is ending, not that it is hot.") },
  { topic: science, icon: "💧", question: b("纯水在多少摄氏度时密度最大？", "At what temperature is pure water densest?"),
    options: [b("0 °C", "0 °C"), b("约 4 °C", "About 4 °C"), b("20 °C", "20 °C"), b("100 °C", "100 °C")], answer: 1,
    note: b("约 4 °C。所以冬天湖面结冰时，湖底的水常停在 4 °C 左右，鱼可以安心过冬。", "About 4 °C. When a lake freezes over, the water at the bottom tends to sit near 4 °C, and the fish ride out the winter.") },
  { topic: constellation, icon: "✦", question: b("猎户座肩头那颗泛红的亮星叫什么？", "What is the reddish bright star on Orion’s shoulder called?"),
    options: [b("参宿七", "Rigel"), b("参宿四", "Betelgeuse"), b("天狼星", "Sirius"), b("毕宿五", "Aldebaran")], answer: 1,
    note: b("参宿四是一颗红超巨星。2019 年底到 2020 年初它明显变暗，后来研究认为主要是它喷出的一团尘埃挡住了光。", "Betelgeuse is a red supergiant. It dimmed sharply in late 2019 and early 2020, most likely because a cloud of dust it had thrown off blocked its light.") },
  { topic: curious, icon: "❄️", question: b("雪花通常有几重对称？", "How many-fold symmetry does a snowflake usually have?"),
    options: [b("四重", "Four"), b("五重", "Five"), b("六重", "Six"), b("八重", "Eight")], answer: 2,
    note: b("六重。冰晶里的水分子排成六边形的晶格，雪花就沿着这六个方向生长。", "Six. Water molecules in ice lock into a hexagonal lattice, and the flake grows along those six directions.") },
  { topic: zodiac, icon: "♊", question: b("双子座里那对「双胞胎」亮星，中文名分别是？", "What are the Chinese names of the twin bright stars in Gemini?"),
    options: [b("北河二与北河三", "Beihe Er and Beihe San (Castor and Pollux)"), b("参宿四与参宿七", "Shen Su Si and Shen Su Qi"), b("牛郎与织女", "the Cowherd and the Weaver"), b("角宿一与大角", "Jiao Su Yi and Da Jiao")], answer: 0,
    note: b("北河二是 Castor，北河三是 Pollux，两颗星中北河三更亮一些。", "Castor is Beihe Er and Pollux is Beihe San; Pollux is the brighter of the two.") },
  { topic: sky, icon: "🌙", question: b("为什么我们总是只看到月亮的同一面？", "Why do we always see the same face of the Moon?"),
    options: [b("月球不自转", "The Moon doesn’t spin"), b("自转一圈正好等于绕地球一圈", "It spins exactly once per orbit"), b("另一面太暗看不见", "The far side is too dark to see"), b("地球挡住了另一面", "Earth blocks the far side")], answer: 1,
    note: b("这叫潮汐锁定：月球在自转，只是自转周期和公转周期一样长。所谓「月之暗面」其实同样会被太阳照亮。", "This is tidal locking: the Moon does turn, once per trip around us. The so-called dark side gets just as much sunlight.") },
  { topic: science, icon: "🌌", question: b("极光里最常见的绿色，是哪种原子发出的光？", "The most common green in an aurora is light from which atom?"),
    options: [b("氮", "Nitrogen"), b("氧", "Oxygen"), b("氢", "Hydrogen"), b("氦", "Helium")], answer: 1,
    note: b("约 100 到 250 公里高处的氧原子发出 557.7 纳米的绿光；更高处的氧原子则会发出暗红色的光。", "Oxygen atoms about 100 to 250 km up glow at 557.7 nm. Higher still, oxygen gives a deep red.") },
  { topic: constellation, icon: "✦", question: b("牛郎星和织女星分别在哪两个星座？", "Which constellations hold Altair (the Cowherd) and Vega (the Weaver)?"),
    options: [b("天鹰座与天琴座", "Aquila and Lyra"), b("天鹅座与天琴座", "Cygnus and Lyra"), b("天鹰座与天鹅座", "Aquila and Cygnus"), b("双子座与室女座", "Gemini and Virgo")], answer: 0,
    note: b("牛郎是天鹰座的河鼓二，织女是天琴座的织女一。它们和天鹅座的天津四一起组成「夏季大三角」。", "Altair is in Aquila and Vega in Lyra. With Deneb in Cygnus they make the Summer Triangle.") },
  { topic: french, icon: "🇫🇷", question: b("《小王子》（Le Petit Prince）的作者是谁？", "Who wrote Le Petit Prince?"),
    options: [b("儒勒·凡尔纳", "Jules Verne"), b("圣埃克苏佩里", "Antoine de Saint-Exupéry"), b("加缪", "Albert Camus"), b("雨果", "Victor Hugo")], answer: 1,
    note: b("安托万·德·圣埃克苏佩里，一位飞行员，1943 年出版。小王子住在小行星 B-612 上。", "Antoine de Saint-Exupéry, a pilot, published it in 1943. The little prince lives on asteroid B-612.") },
  { topic: curious, icon: "🛰️", question: b("在国际空间站上，宇航员一天大约能看到多少次日出？", "About how many sunrises do astronauts on the International Space Station see in a day?"),
    options: [b("1 次", "1"), b("4 次", "4"), b("约 16 次", "About 16"), b("约 100 次", "About 100")], answer: 2,
    note: b("空间站大约 90 分钟绕地球一圈，所以一天能看到 15 到 16 次日出和日落。", "The station circles Earth about every 90 minutes, so a day brings 15 or 16 sunrises and sunsets.") },
  { topic: zodiac, icon: "⛎", question: b("除了十二星座，太阳每年还会穿过哪个星座？", "Besides the twelve zodiac signs, which constellation does the Sun also pass through each year?"),
    options: [b("猎户座", "Orion"), b("蛇夫座", "Ophiuchus"), b("天鹅座", "Cygnus"), b("仙女座", "Andromeda")], answer: 1,
    note: b("按 IAU 的星座边界，太阳每年 11 月底到 12 月中旬会穿过蛇夫座。占星沿用古老的十二等分，所以没有它。", "Within the IAU borders, the Sun crosses Ophiuchus from late November to mid-December. Astrology keeps the old twelve equal slices, so it is left out.") },
  { topic: sky, icon: "🌌", question: b("仙女座星系离我们大约多远？", "About how far away is the Andromeda Galaxy?"),
    options: [b("2.5 万光年", "25,000 light-years"), b("25 万光年", "250,000 light-years"), b("250 万光年", "2.5 million light-years"), b("2.5 亿光年", "250 million light-years")], answer: 2,
    note: b("约 250 万光年，是肉眼能看到的最远天体之一。今晚看到它的光，出发时人类的祖先还没有学会用火。", "About 2.5 million light-years, one of the farthest things the naked eye can see. The light you catch tonight set out before our ancestors had tamed fire.") },
  { topic: lore, icon: "🌾", question: b("二十四节气哪一年被列入联合国教科文组织人类非物质文化遗产代表作名录？", "In which year were China’s 24 Solar Terms inscribed on UNESCO’s intangible cultural heritage list?"),
    options: [b("2008 年", "2008"), b("2012 年", "2012"), b("2016 年", "2016"), b("2020 年", "2020")], answer: 2,
    note: b("2016 年。节气按太阳在黄道上的位置划分，每 15° 一个，本质上是一部太阳历。", "2016. The terms follow the Sun along the ecliptic, one every 15°, which makes them a solar calendar at heart.") },
  { topic: science, icon: "🔵", question: b("晴天的天空为什么是蓝色的？", "Why is a clear daytime sky blue?"),
    options: [b("反射了海洋的颜色", "It reflects the ocean"), b("空气分子更容易散射短波长的蓝光", "Air scatters short blue wavelengths more"), b("大气本身是蓝色的", "Air itself is blue"), b("臭氧层发出蓝光", "The ozone layer glows blue")], answer: 1,
    note: b("这是瑞利散射：散射强度约与波长的四次方成反比，蓝光比红光被散射得多得多。紫光更短，但阳光里紫光少，人眼也不太敏感。", "Rayleigh scattering grows roughly with the inverse fourth power of wavelength, so blue is scattered far more than red. Violet is shorter still, but sunlight carries less of it and our eyes are less sensitive to it.") },
  { topic: constellation, icon: "✦", question: b("北斗七星属于哪个星座？", "The Big Dipper (the Plough) belongs to which constellation?"),
    options: [b("小熊座", "Ursa Minor"), b("大熊座", "Ursa Major"), b("仙后座", "Cassiopeia"), b("猎犬座", "Canes Venatici")], answer: 1,
    note: b("北斗是大熊座的一部分。把斗口的天璇、天枢两颗星连线，向外延长约 5 倍，就能找到北极星。", "The Dipper is part of Ursa Major. Run a line through its two pointer stars, Merak and Dubhe, and extend it about five times to reach Polaris.") },
  { topic: curious, icon: "☄️", question: b("哈雷彗星下一次回到近日点，大约在哪一年？", "Around which year will Halley’s Comet next return to perihelion?"),
    options: [b("2031 年", "2031"), b("2046 年", "2046"), b("2061 年", "2061"), b("2086 年", "2086")], answer: 2,
    note: b("2061 年夏天。它约 76 年回来一次，上一次是 1986 年。", "In the summer of 2061. It comes back about every 76 years; the last visit was 1986.") },
  { topic: sky, icon: "♀", question: b("金星自转一圈的时间，比它绕太阳一圈的时间？", "How does a day on Venus (one spin) compare with its year?"),
    options: [b("更长", "Longer"), b("更短", "Shorter"), b("一样长", "Exactly the same"), b("金星不自转", "Venus doesn’t spin")], answer: 0,
    note: b("金星自转一圈约 243 个地球日，公转一圈约 225 天，而且它是倒着转的，太阳从西边升起。", "Venus takes about 243 Earth days to spin once but only about 225 to orbit, and it spins backwards, so the Sun rises in the west.") },
  { topic: zodiac, icon: "♏", question: b("天蝎座的「心脏」是一颗红色亮星，它的英文名 Antares 是什么意思？", "Scorpius’s red heart is called Antares. What does the name mean?"),
    options: [b("火星的对手", "Rival of Mars"), b("蝎子之心", "Heart of the scorpion"), b("夏夜之火", "Fire of summer nights"), b("红色的眼睛", "The red eye")], answer: 0,
    note: b("Antares 来自希腊语，意为「火星的对手」，因为它的红色常和火星相互争辉。中国古人称它心宿二，也叫大火。", "From Greek, “rival of Mars”, because its red glow rivals the planet. Chinese astronomers called it Xin Su Er, the Great Fire.") },
  { topic: science, icon: "⚡", question: b("真空中的光速是多少？", "What is the speed of light in a vacuum?"),
    options: [b("约 3 万千米每秒", "About 30,000 km/s"), b("约 30 万千米每秒", "About 300,000 km/s"), b("约 300 万千米每秒", "About 3,000,000 km/s"), b("无限快", "Infinite")], answer: 1,
    note: b("精确等于每秒 299,792,458 米。自 1983 年起，「米」反过来是由光速定义的。", "Exactly 299,792,458 metres per second. Since 1983 the metre itself has been defined by it.") },
  { topic: sky, icon: "✨", question: b("夜空中最亮的恒星（太阳除外）是？", "Apart from the Sun, which is the brightest star in the night sky?"),
    options: [b("织女星", "Vega"), b("天狼星", "Sirius"), b("老人星", "Canopus"), b("北极星", "Polaris")], answer: 1,
    note: b("天狼星，在大犬座，距离约 8.6 光年。北极星其实只排在第 40 多名，它出名是因为几乎不动。", "Sirius, in Canis Major, about 8.6 light-years away. Polaris only ranks around 48th; it is famous for barely moving, not for brightness.") },
  { topic: curious, icon: "🕯️", question: b("「蓝调时刻」（blue hour）发生在什么时候？", "When does the “blue hour” happen?"),
    options: [b("正午前后", "Around noon"), b("日出前和日落后，太阳在地平线下几度时", "Just before sunrise and after sunset, with the Sun a few degrees below the horizon"), b("满月升起时", "When the full Moon rises"), b("午夜", "Midnight")], answer: 1,
    note: b("太阳在地平线下大约 4° 到 6° 时，直射光已经消失，臭氧吸收掉更多橙红光，天空呈现深而透的蓝。", "With the Sun roughly 4° to 6° below the horizon, direct light is gone and ozone soaks up more orange and red, leaving a deep, clear blue.") },
];

const DAY = 86_400_000, BEIJING = 8 * 3_600_000;
/** Days since 1970-01-01 in Beijing time, so everyone sees the same question on the same date. */
export const beijingDay = (now = Date.now()) => Math.floor((now + BEIJING) / DAY);
export const questionIndexFor = (day: number) => ((day % dailyQuestions.length) + dailyQuestions.length) % dailyQuestions.length;
