/**
 * A small built-in gazetteer: cities and sites with a line of history or culture each.
 * It lets the studio find a place by name without any location API, and lets the memory map
 * say something about where a photograph was taken. Coordinates are approximate city centres.
 */
export type GazetteerPlace = { id: string; zh: string; en: string; lat: number; lon: number; country: string; note: string; noteEn: string; aliases?: string[] };

export const gazetteer: GazetteerPlace[] = [
  // China
  { id: "beijing", zh: "北京", en: "Beijing", lat: 39.9042, lon: 116.4074, country: "中国", note: "元、明、清三代都城；紫禁城自 1420 年落成，至今保存着世界上规模最大的木结构宫殿群。", noteEn: "Capital of the Yuan, Ming and Qing; the Forbidden City, finished in 1420, is the largest surviving group of timber palace buildings." },
  { id: "shanghai", zh: "上海", en: "Shanghai", lat: 31.2304, lon: 121.4737, country: "中国", note: "1843 年开埠后由江南小县城成长为远东大都会，外滩的万国建筑记录了那段历史。", noteEn: "A small county town that grew into a Far East metropolis after its port opened in 1843; the Bund's facades still tell that story." },
  { id: "xian", zh: "西安", en: "Xi'an", lat: 34.3416, lon: 108.9398, country: "中国", note: "古称长安，周秦汉唐等十余个王朝在此建都，丝绸之路的东方起点。", noteEn: "Ancient Chang'an, capital of more than ten dynasties including the Han and Tang, and the eastern start of the Silk Road.", aliases: ["长安"] },
  { id: "nanjing", zh: "南京", en: "Nanjing", lat: 32.0603, lon: 118.7969, country: "中国", note: "六朝古都；明初都城的城墙至今仍有二十余公里完整保存。", noteEn: "Capital of the Six Dynasties; over twenty kilometres of its early-Ming city wall still stand." },
  { id: "hangzhou", zh: "杭州", en: "Hangzhou", lat: 30.2741, lon: 120.1551, country: "中国", note: "南宋都城临安；西湖与白居易、苏轼留下的两道长堤一起成为世界文化遗产。", noteEn: "Lin'an, capital of the Southern Song; West Lake and the causeways of Bai Juyi and Su Shi are a World Heritage site.", aliases: ["临安", "西湖"] },
  { id: "suzhou", zh: "苏州", en: "Suzhou", lat: 31.2989, lon: 120.5853, country: "中国", note: "两千五百年前吴国建城；拙政园、留园等古典园林是“咫尺之内再造乾坤”的范本。", noteEn: "Founded by the state of Wu 2,500 years ago; its classical gardens make a world within a few walls." },
  { id: "luoyang", zh: "洛阳", en: "Luoyang", lat: 34.6197, lon: 112.454, country: "中国", note: "十三朝古都；龙门石窟始凿于北魏，保存佛像十万余尊。", noteEn: "Capital of thirteen dynasties; the Longmen Grottoes, begun under the Northern Wei, hold over 100,000 Buddhist figures." },
  { id: "kaifeng", zh: "开封", en: "Kaifeng", lat: 34.7972, lon: 114.3076, country: "中国", note: "北宋都城东京汴梁，《清明上河图》描绘的正是这里的市井繁华。", noteEn: "Bianjing, capital of the Northern Song, whose bustling streets fill the scroll Along the River During the Qingming Festival." },
  { id: "dunhuang", zh: "敦煌", en: "Dunhuang", lat: 40.1421, lon: 94.6619, country: "中国", note: "丝路重镇；莫高窟开凿延续千年，藏经洞文书在 1900 年重见天日。", noteEn: "A Silk Road oasis; the Mogao Caves were carved over a thousand years, and the Library Cave was opened in 1900.", aliases: ["莫高窟"] },
  { id: "lhasa", zh: "拉萨", en: "Lhasa", lat: 29.65, lon: 91.1, country: "中国", note: "海拔约 3650 米的“日光城”；布达拉宫始建于 7 世纪吐蕃时期。", noteEn: "The 'city of sunlight' at about 3,650 m; the Potala Palace was first raised in the 7th-century Tibetan Empire." },
  { id: "chengdu", zh: "成都", en: "Chengdu", lat: 30.5728, lon: 104.0668, country: "中国", note: "两千多年城址未迁；杜甫草堂、武侯祠与世界最早的纸币“交子”都与这里有关。", noteEn: "On the same site for over two thousand years; home of Du Fu's thatched cottage and the jiaozi, the world's first paper money." },
  { id: "chongqing", zh: "重庆", en: "Chongqing", lat: 29.563, lon: 106.5516, country: "中国", note: "两江交汇的山城；大足石刻是晚期中国石窟艺术的代表。", noteEn: "A hill city where two rivers meet; the nearby Dazu carvings crown late Chinese rock art." },
  { id: "guangzhou", zh: "广州", en: "Guangzhou", lat: 23.1291, lon: 113.2644, country: "中国", note: "两千年不衰的海上丝绸之路港口，清代“一口通商”时的十三行就在珠江边。", noteEn: "A Maritime Silk Road port for two thousand years; the Thirteen Factories traded here under the Qing." },
  { id: "hongkong", zh: "香港", en: "Hong Kong", lat: 22.3193, lon: 114.1694, country: "中国", note: "维多利亚港两岸的天际线，是东西方百余年交汇的缩影。", noteEn: "The skyline around Victoria Harbour condenses more than a century of East meeting West." },
  { id: "macau", zh: "澳门", en: "Macau", lat: 22.1987, lon: 113.5439, country: "中国", note: "澳门历史城区保留了中国境内最早的西式建筑群之一。", noteEn: "Its historic centre keeps one of the oldest groups of Western buildings in China." },
  { id: "taipei", zh: "台北", en: "Taipei", lat: 25.033, lon: 121.5654, country: "中国", note: "故宫博物院藏有大量宋元书画与器物珍品。", noteEn: "Its National Palace Museum holds treasures of Song and Yuan painting and craft." },
  { id: "qufu", zh: "曲阜", en: "Qufu", lat: 35.5967, lon: 116.9913, country: "中国", note: "孔子故里；孔庙、孔府、孔林延续祭祀两千余年。", noteEn: "Birthplace of Confucius; his temple, mansion and cemetery have been tended for over two thousand years." },
  { id: "taishan", zh: "泰山", en: "Mount Tai", lat: 36.2564, lon: 117.1, country: "中国", note: "五岳之首，历代帝王在此封禅，杜甫写下“会当凌绝顶”。", noteEn: "First of the Five Sacred Mountains, where emperors performed the feng and shan rites." },
  { id: "huangshan", zh: "黄山", en: "Huangshan", lat: 30.1328, lon: 118.1662, country: "中国", note: "奇松、怪石、云海、温泉；徐霞客曾两度登临。", noteEn: "Pines, granite peaks, seas of cloud; the traveller Xu Xiake climbed it twice." },
  { id: "guilin", zh: "桂林", en: "Guilin", lat: 25.2736, lon: 110.29, country: "中国", note: "喀斯特峰林与漓江，自古便是山水画的现实原型。", noteEn: "Karst peaks along the Li River, the living model for centuries of landscape painting." },
  { id: "kunming", zh: "昆明", en: "Kunming", lat: 25.0389, lon: 102.7183, country: "中国", note: "抗战时期西南联大在此弦歌不辍，八年间培养了大批学人。", noteEn: "Wartime home of the National Southwestern Associated University, which kept teaching through eight years of war." },
  { id: "lijiang", zh: "丽江", en: "Lijiang", lat: 26.8721, lon: 100.2299, country: "中国", note: "纳西族古城，东巴文是至今仍在使用的象形文字之一。", noteEn: "An old Naxi town; Dongba script is one of the last pictographic writings still in use." },
  { id: "dali", zh: "大理", en: "Dali", lat: 25.6065, lon: 100.2676, country: "中国", note: "南诏、大理国故地，崇圣寺三塔立于苍山洱海之间。", noteEn: "Seat of the Nanzhao and Dali kingdoms; the Three Pagodas stand between the Cang Mountains and Erhai Lake." },
  { id: "harbin", zh: "哈尔滨", en: "Harbin", lat: 45.8038, lon: 126.535, country: "中国", note: "因中东铁路而兴，中央大街的欧式建筑与冬季冰雪节闻名。", noteEn: "A city born of the Chinese Eastern Railway, known for its European-style Central Street and ice festival." },
  { id: "datong", zh: "大同", en: "Datong", lat: 40.0768, lon: 113.3001, country: "中国", note: "北魏早期都城平城；云冈石窟开凿于公元五世纪。", noteEn: "Pingcheng, early capital of the Northern Wei; the Yungang Grottoes date from the fifth century." },
  { id: "pingyao", zh: "平遥", en: "Pingyao", lat: 37.2, lon: 112.1781, country: "中国", note: "保存完整的明清县城，日升昌票号被视为中国现代银行的雏形。", noteEn: "An intact Ming–Qing county town; its Rishengchang exchange house foreshadowed modern Chinese banking." },
  { id: "kashgar", zh: "喀什", en: "Kashgar", lat: 39.4704, lon: 75.9898, country: "中国", note: "丝绸之路南北两道在此汇合，两千年来一直是中亚商旅的集散地。", noteEn: "Where the Silk Road's northern and southern routes met; a caravan hub for two thousand years." },
  { id: "quanzhou", zh: "泉州", en: "Quanzhou", lat: 24.8741, lon: 118.6757, country: "中国", note: "马可·波罗笔下的“刺桐港”，宋元时期世界海洋贸易中心之一。", noteEn: "Marco Polo's Zaitun, one of the great ports of Song and Yuan sea trade." },
  { id: "xiamen", zh: "厦门", en: "Xiamen", lat: 24.4798, lon: 118.0894, country: "中国", note: "鼓浪屿留存了近代多元文化交融的历史街区与钢琴之岛的美誉。", noteEn: "Gulangyu island keeps a historic international settlement, known as the island of pianos." },
  { id: "jingdezhen", zh: "景德镇", en: "Jingdezhen", lat: 29.2689, lon: 117.1784, country: "中国", note: "千年瓷都，青花瓷经由海路远销世界。", noteEn: "Porcelain capital for a thousand years; its blue-and-white ware travelled the world by sea." },
  // East & Southeast Asia
  { id: "tokyo", zh: "东京", en: "Tokyo", lat: 35.6762, lon: 139.6503, country: "日本", note: "江户幕府所在地，1868 年明治维新后改名东京并成为首都。", noteEn: "Edo, seat of the shogunate, renamed Tokyo and made capital after the Meiji Restoration of 1868.", aliases: ["江户"] },
  { id: "kyoto", zh: "京都", en: "Kyoto", lat: 35.0116, lon: 135.7681, country: "日本", note: "794 年起作为平安京，在一千多年里是日本的都城。", noteEn: "Founded as Heian-kyō in 794 and Japan's capital for more than a thousand years." },
  { id: "nara", zh: "奈良", en: "Nara", lat: 34.6851, lon: 135.8048, country: "日本", note: "平城京仿唐长安而建；东大寺大佛殿是世界最大的木构建筑之一。", noteEn: "Heijō-kyō was laid out after Tang Chang'an; Tōdai-ji's hall is among the largest timber buildings in the world." },
  { id: "osaka", zh: "大阪", en: "Osaka", lat: 34.6937, lon: 135.5023, country: "日本", note: "丰臣秀吉筑大阪城，江户时代被称为“天下的厨房”。", noteEn: "Toyotomi Hideyoshi built its castle; in the Edo period it was 'the nation's kitchen'." },
  { id: "hokkaido", zh: "札幌", en: "Sapporo", lat: 43.0618, lon: 141.3545, country: "日本", note: "按棋盘格规划的北国城市，雪祭始于 1950 年。", noteEn: "A northern city laid out on a grid; its snow festival began in 1950." },
  { id: "seoul", zh: "首尔", en: "Seoul", lat: 37.5665, lon: 126.978, country: "韩国", note: "朝鲜王朝定都五百余年；景福宫始建于 1395 年。", noteEn: "Capital of the Joseon dynasty for over five centuries; Gyeongbokgung was founded in 1395." },
  { id: "gyeongju", zh: "庆州", en: "Gyeongju", lat: 35.8562, lon: 129.2247, country: "韩国", note: "新罗千年都城，瞻星台是东亚现存最古老的天文台之一。", noteEn: "Capital of Silla for a thousand years; Cheomseongdae is one of East Asia's oldest observatories." },
  { id: "hanoi", zh: "河内", en: "Hanoi", lat: 21.0278, lon: 105.8342, country: "越南", note: "古称升龙，文庙建于 1070 年，是越南第一所大学所在地。", noteEn: "Ancient Thăng Long; its Temple of Literature (1070) housed Vietnam's first university." },
  { id: "hoian", zh: "会安", en: "Hội An", lat: 15.8801, lon: 108.338, country: "越南", note: "15 至 19 世纪的东南亚贸易港，日本桥与华人会馆并存。", noteEn: "A trading port from the 15th to 19th centuries, with a Japanese bridge beside Chinese guild halls." },
  { id: "siemreap", zh: "暹粒 · 吴哥", en: "Siem Reap · Angkor", lat: 13.4125, lon: 103.867, country: "柬埔寨", note: "吴哥窟建于 12 世纪，是世界上最大的宗教建筑群。", noteEn: "Angkor Wat, built in the 12th century, is the largest religious monument in the world.", aliases: ["吴哥窟", "暹粒"] },
  { id: "bangkok", zh: "曼谷", en: "Bangkok", lat: 13.7563, lon: 100.5018, country: "泰国", note: "1782 年却克里王朝在此建都，大皇宫与玉佛寺沿湄南河而立。", noteEn: "Capital of the Chakri dynasty since 1782; the Grand Palace rises beside the Chao Phraya." },
  { id: "chiangmai", zh: "清迈", en: "Chiang Mai", lat: 18.7883, lon: 98.9853, country: "泰国", note: "兰纳王国旧都，护城河环绕的古城里有三百多座寺庙。", noteEn: "Old capital of the Lanna kingdom; more than three hundred temples sit within its moat." },
  { id: "singapore", zh: "新加坡", en: "Singapore", lat: 1.3521, lon: 103.8198, country: "新加坡", note: "马六甲海峡的十字路口，华人、马来、印度文化在此交融。", noteEn: "A crossroads on the Strait of Malacca where Chinese, Malay and Indian cultures meet." },
  { id: "bali", zh: "巴厘岛", en: "Bali", lat: -8.3405, lon: 115.092, country: "印度尼西亚", note: "苏巴克梯田灌溉系统延续千年，已列入世界文化遗产。", noteEn: "Its subak rice-terrace irrigation has run for a thousand years and is World Heritage." },
  { id: "borobudur", zh: "婆罗浮屠", en: "Borobudur", lat: -7.6079, lon: 110.2038, country: "印度尼西亚", note: "9 世纪建成的佛教建筑，石壁浮雕长达数公里。", noteEn: "A ninth-century Buddhist monument whose relief panels run for kilometres." },
  // South & Central Asia, Middle East
  { id: "kathmandu", zh: "加德满都", en: "Kathmandu", lat: 27.7172, lon: 85.324, country: "尼泊尔", note: "谷地中的三座王城与佛塔，见证了印度教与佛教的长期共存。", noteEn: "Three royal cities and great stupas in one valley, where Hindu and Buddhist traditions live side by side." },
  { id: "agra", zh: "阿格拉", en: "Agra", lat: 27.1767, lon: 78.0081, country: "印度", note: "泰姬陵由莫卧儿皇帝沙贾汗为纪念亡妻而建，1653 年前后完工。", noteEn: "The Taj Mahal, built by Shah Jahan in memory of his wife, completed around 1653.", aliases: ["泰姬陵"] },
  { id: "delhi", zh: "德里", en: "Delhi", lat: 28.7041, lon: 77.1025, country: "印度", note: "历代王朝反复在此筑城，库特布塔建于 13 世纪初。", noteEn: "City after city was built here; the Qutb Minar rose in the early 13th century." },
  { id: "varanasi", zh: "瓦拉纳西", en: "Varanasi", lat: 25.3176, lon: 82.9739, country: "印度", note: "世界上持续有人居住的最古老城市之一，恒河岸边的石阶日夜不息。", noteEn: "One of the oldest continuously inhabited cities, its ghats on the Ganges never quiet." },
  { id: "samarkand", zh: "撒马尔罕", en: "Samarkand", lat: 39.6542, lon: 66.9597, country: "乌兹别克斯坦", note: "帖木儿帝国都城，雷吉斯坦广场的蓝色穹顶是丝路上的明珠。", noteEn: "Timur's capital; the blue domes of the Registan were a jewel of the Silk Road." },
  { id: "istanbul", zh: "伊斯坦布尔", en: "Istanbul", lat: 41.0082, lon: 28.9784, country: "土耳其", note: "拜占庭与君士坦丁堡，横跨欧亚；圣索菲亚大教堂建成于 537 年。", noteEn: "Byzantium and Constantinople, astride two continents; Hagia Sophia was completed in 537.", aliases: ["君士坦丁堡"] },
  { id: "cappadocia", zh: "卡帕多奇亚", en: "Cappadocia", lat: 38.6431, lon: 34.8289, country: "土耳其", note: "火山岩被风雨雕成“仙人烟囱”，早期基督徒在岩洞中开凿教堂与地下城。", noteEn: "Volcanic 'fairy chimneys', with rock-cut churches and underground cities of early Christians." },
  { id: "jerusalem", zh: "耶路撒冷", en: "Jerusalem", lat: 31.7683, lon: 35.2137, country: "", note: "犹太教、基督教、伊斯兰教共同的圣城，老城不足一平方公里。", noteEn: "Holy to Judaism, Christianity and Islam, its Old City under one square kilometre." },
  { id: "petra", zh: "佩特拉", en: "Petra", lat: 30.3285, lon: 35.4444, country: "约旦", note: "纳巴泰人在玫瑰色砂岩中凿出的城市，曾是香料之路的枢纽。", noteEn: "A Nabataean city cut into rose-red sandstone, once a hub of the incense road." },
  { id: "isfahan", zh: "伊斯法罕", en: "Isfahan", lat: 32.6546, lon: 51.668, country: "伊朗", note: "萨法维王朝都城，“伊斯法罕半天下”说的就是伊玛目广场的盛景。", noteEn: "The Safavid capital — 'Isfahan is half the world', said of its great Naqsh-e Jahan square." },
  { id: "dubai", zh: "迪拜", en: "Dubai", lat: 25.2048, lon: 55.2708, country: "阿联酋", note: "从采珠的小港到沙漠中的摩天之城，只用了半个多世纪。", noteEn: "From a pearl-diving creek to a desert of towers in little more than half a century." },
  // Europe
  { id: "athens", zh: "雅典", en: "Athens", lat: 37.9838, lon: 23.7275, country: "希腊", note: "民主与哲学的故乡；帕特农神庙建成于公元前 432 年。", noteEn: "Birthplace of democracy and philosophy; the Parthenon was finished in 432 BC." },
  { id: "santorini", zh: "圣托里尼", en: "Santorini", lat: 36.3932, lon: 25.4615, country: "希腊", note: "青铜时代的火山大喷发塑造了这片新月形的海湾。", noteEn: "A Bronze Age eruption carved this crescent of cliffs and caldera." },
  { id: "rome", zh: "罗马", en: "Rome", lat: 41.9028, lon: 12.4964, country: "意大利", note: "“永恒之城”；万神殿的混凝土穹顶近两千年来仍是世界最大的无钢筋穹顶。", noteEn: "The Eternal City; the Pantheon's dome is still the largest unreinforced concrete dome after nearly two thousand years." },
  { id: "florence", zh: "佛罗伦萨", en: "Florence", lat: 43.7696, lon: 11.2558, country: "意大利", note: "文艺复兴的摇篮，布鲁内莱斯基的穹顶于 1436 年完成。", noteEn: "Cradle of the Renaissance; Brunelleschi's dome was completed in 1436." },
  { id: "venice", zh: "威尼斯", en: "Venice", lat: 45.4408, lon: 12.3155, country: "意大利", note: "建在潟湖木桩上的共和国，曾垄断东西方贸易近千年。", noteEn: "A republic built on wooden piles in a lagoon, master of East–West trade for centuries." },
  { id: "milan", zh: "米兰", en: "Milan", lat: 45.4642, lon: 9.19, country: "意大利", note: "达·芬奇的《最后的晚餐》画在感恩圣母堂的食堂墙上。", noteEn: "Leonardo's Last Supper is painted on the refectory wall of Santa Maria delle Grazie." },
  { id: "pompeii", zh: "庞贝", en: "Pompeii", lat: 40.7489, lon: 14.4848, country: "意大利", note: "公元 79 年维苏威火山喷发将整座城市封存在火山灰下。", noteEn: "Sealed under ash by Vesuvius in AD 79." },
  { id: "paris", zh: "巴黎", en: "Paris", lat: 48.8566, lon: 2.3522, country: "法国", note: "卢浮宫原是中世纪城堡；埃菲尔铁塔为 1889 年世界博览会而建。", noteEn: "The Louvre began as a medieval fortress; the Eiffel Tower was built for the 1889 World's Fair." },
  { id: "provence", zh: "阿维尼翁", en: "Avignon", lat: 43.9493, lon: 4.8055, country: "法国", note: "14 世纪教廷曾迁居于此近七十年，教皇宫至今矗立。", noteEn: "The papacy lived here for nearly seventy years in the 14th century; the Palais des Papes still stands." },
  { id: "montsaintmichel", zh: "圣米歇尔山", en: "Mont-Saint-Michel", lat: 48.6361, lon: -1.5115, country: "法国", note: "潮汐中的修道院岛，涨潮时与陆地隔绝。", noteEn: "An abbey island cut off from the land at high tide." },
  { id: "london", zh: "伦敦", en: "London", lat: 51.5074, lon: -0.1278, country: "英国", note: "格林尼治本初子午线所在；大英博物馆 1759 年向公众开放。", noteEn: "Home of the Greenwich meridian; the British Museum opened to the public in 1759.", aliases: ["格林尼治"] },
  { id: "oxford", zh: "牛津", en: "Oxford", lat: 51.752, lon: -1.2577, country: "英国", note: "英语世界最古老的大学，11 世纪末已有教学记录。", noteEn: "The oldest university in the English-speaking world, teaching by the late 11th century." },
  { id: "cambridge", zh: "剑桥", en: "Cambridge", lat: 52.2053, lon: 0.1218, country: "英国", note: "1209 年建校；牛顿、达尔文都曾在此求学，徐志摩写下《再别康桥》。", noteEn: "Founded in 1209; Newton and Darwin studied here, and Xu Zhimo wrote his farewell to it." },
  { id: "edinburgh", zh: "爱丁堡", en: "Edinburgh", lat: 55.9533, lon: -3.1883, country: "英国", note: "苏格兰启蒙运动的中心，休谟与亚当·斯密都生活于此。", noteEn: "Heart of the Scottish Enlightenment, home to Hume and Adam Smith." },
  { id: "stonehenge", zh: "巨石阵", en: "Stonehenge", lat: 51.1789, lon: -1.8262, country: "英国", note: "约公元前 2500 年立起的巨石，与夏至日出方向对齐。", noteEn: "Stones raised around 2500 BC, aligned with the midsummer sunrise." },
  { id: "dublin", zh: "都柏林", en: "Dublin", lat: 53.3498, lon: -6.2603, country: "爱尔兰", note: "乔伊斯《尤利西斯》的城市，圣三一学院藏有《凯尔经》。", noteEn: "Joyce's city of Ulysses; Trinity College keeps the Book of Kells." },
  { id: "amsterdam", zh: "阿姆斯特丹", en: "Amsterdam", lat: 52.3676, lon: 4.9041, country: "荷兰", note: "17 世纪运河环带是黄金时代的城市规划杰作，伦勃朗在此作画。", noteEn: "Its 17th-century canal ring is a Golden Age masterpiece of planning; Rembrandt painted here." },
  { id: "brussels", zh: "布鲁塞尔", en: "Brussels", lat: 50.8503, lon: 4.3517, country: "比利时", note: "大广场被雨果称为世界上最美的广场。", noteEn: "Victor Hugo called its Grand-Place the most beautiful square in the world." },
  { id: "berlin", zh: "柏林", en: "Berlin", lat: 52.52, lon: 13.405, country: "德国", note: "1961 至 1989 年柏林墙将城市一分为二，勃兰登堡门见证了它的倒塌。", noteEn: "Divided by the Wall from 1961 to 1989; the Brandenburg Gate watched it fall." },
  { id: "munich", zh: "慕尼黑", en: "Munich", lat: 48.1351, lon: 11.582, country: "德国", note: "巴伐利亚王国都城，美术馆与啤酒节同样有名。", noteEn: "Royal capital of Bavaria, famous for its galleries and its Oktoberfest." },
  { id: "heidelberg", zh: "海德堡", en: "Heidelberg", lat: 49.3988, lon: 8.6724, country: "德国", note: "1386 年建立的德国最古老大学，与内卡河畔的城堡废墟相伴。", noteEn: "Germany's oldest university, founded 1386, beneath a ruined castle on the Neckar." },
  { id: "vienna", zh: "维也纳", en: "Vienna", lat: 48.2082, lon: 16.3738, country: "奥地利", note: "海顿、莫扎特、贝多芬、舒伯特都在这里写下了最重要的作品。", noteEn: "Haydn, Mozart, Beethoven and Schubert wrote their greatest music here." },
  { id: "salzburg", zh: "萨尔茨堡", en: "Salzburg", lat: 47.8095, lon: 13.055, country: "奥地利", note: "莫扎特 1756 年出生于粮食胡同 9 号。", noteEn: "Mozart was born at Getreidegasse 9 in 1756." },
  { id: "prague", zh: "布拉格", en: "Prague", lat: 50.0755, lon: 14.4378, country: "捷克", note: "查理大桥始建于 1357 年，老城天文钟 1410 年起报时。", noteEn: "Charles Bridge was begun in 1357; the Old Town astronomical clock has struck since 1410." },
  { id: "budapest", zh: "布达佩斯", en: "Budapest", lat: 47.4979, lon: 19.0402, country: "匈牙利", note: "多瑙河两岸的布达与佩斯在 1873 年合并为一座城市。", noteEn: "Buda and Pest, facing across the Danube, became one city in 1873." },
  { id: "krakow", zh: "克拉科夫", en: "Kraków", lat: 50.0647, lon: 19.945, country: "波兰", note: "波兰旧都，中世纪集市广场是欧洲最大的之一。", noteEn: "Poland's old royal capital, with one of Europe's largest medieval market squares." },
  { id: "zurich", zh: "苏黎世", en: "Zürich", lat: 47.3769, lon: 8.5417, country: "瑞士", note: "1916 年达达主义在伏尔泰酒馆诞生；爱因斯坦曾在此求学任教。", noteEn: "Dada was born at the Cabaret Voltaire in 1916; Einstein studied and taught here." },
  { id: "geneva", zh: "日内瓦", en: "Geneva", lat: 46.2044, lon: 6.1432, country: "瑞士", note: "加尔文宗教改革的中心，也是红十字会的诞生地。", noteEn: "Centre of Calvin's Reformation and birthplace of the Red Cross." },
  { id: "interlaken", zh: "少女峰", en: "Jungfrau", lat: 46.5375, lon: 7.9625, country: "瑞士", note: "1912 年通车的少女峰铁路，把人们送到海拔 3454 米的欧洲之巅车站。", noteEn: "The Jungfrau Railway, opened in 1912, climbs to Europe's highest station at 3,454 m." },
  { id: "madrid", zh: "马德里", en: "Madrid", lat: 40.4168, lon: -3.7038, country: "西班牙", note: "普拉多博物馆收藏着委拉斯开兹与戈雅的代表作。", noteEn: "The Prado holds the masterpieces of Velázquez and Goya." },
  { id: "barcelona", zh: "巴塞罗那", en: "Barcelona", lat: 41.3851, lon: 2.1734, country: "西班牙", note: "高迪的圣家堂 1882 年动工，至今仍在建造。", noteEn: "Gaudí's Sagrada Família, begun in 1882, is still being built." },
  { id: "granada", zh: "格拉纳达", en: "Granada", lat: 37.1773, lon: -3.5986, country: "西班牙", note: "阿尔罕布拉宫是伊比利亚半岛最后一个伊斯兰王朝的宫殿。", noteEn: "The Alhambra was the palace of the last Muslim dynasty in Iberia." },
  { id: "seville", zh: "塞维利亚", en: "Seville", lat: 37.3891, lon: -5.9845, country: "西班牙", note: "麦哲伦船队 1519 年从这里出发，开始首次环球航行。", noteEn: "Magellan's fleet sailed from here in 1519 on the first voyage around the world." },
  { id: "lisbon", zh: "里斯本", en: "Lisbon", lat: 38.7223, lon: -9.1393, country: "葡萄牙", note: "大航海时代的起点；1755 年大地震后按启蒙理念重建。", noteEn: "Launch point of the Age of Discovery, rebuilt on Enlightenment lines after the 1755 earthquake." },
  { id: "copenhagen", zh: "哥本哈根", en: "Copenhagen", lat: 55.6761, lon: 12.5683, country: "丹麦", note: "安徒生在新港住过多年，小美人鱼铜像 1913 年落成。", noteEn: "Andersen lived for years in Nyhavn; the Little Mermaid statue was unveiled in 1913." },
  { id: "stockholm", zh: "斯德哥尔摩", en: "Stockholm", lat: 59.3293, lon: 18.0686, country: "瑞典", note: "建在十四座岛屿上；诺贝尔奖每年 12 月 10 日在此颁发。", noteEn: "Built on fourteen islands; the Nobel Prizes are presented here each 10 December." },
  { id: "oslo", zh: "奥斯陆", en: "Oslo", lat: 59.9139, lon: 10.7522, country: "挪威", note: "蒙克的《呐喊》与维京船博物馆都在这里。", noteEn: "Home of Munch's Scream and of preserved Viking ships." },
  { id: "bergen", zh: "卑尔根", en: "Bergen", lat: 60.3913, lon: 5.3221, country: "挪威", note: "汉萨同盟商站布吕根码头的木屋保存至今。", noteEn: "The wooden Hanseatic wharf of Bryggen still lines its harbour." },
  { id: "tromso", zh: "特罗姆瑟", en: "Tromsø", lat: 69.6492, lon: 18.9553, country: "挪威", note: "北极圈以北的“北极之门”，极地探险队曾从这里出发；冬季可见极光。", noteEn: "The 'Gateway to the Arctic', where polar expeditions set out; aurora lights its winter sky." },
  { id: "lofoten", zh: "罗弗敦群岛", en: "Lofoten", lat: 68.2342, lon: 14.5636, country: "挪威", note: "千年来的鳕鱼渔场，晒鱼架上的干鳕鱼曾远销南欧。", noteEn: "A cod fishery for a thousand years; its stockfish fed southern Europe." },
  { id: "helsinki", zh: "赫尔辛基", en: "Helsinki", lat: 60.1699, lon: 24.9384, country: "芬兰", note: "白色的赫尔辛基大教堂俯瞰参议院广场。", noteEn: "Its white cathedral looks down on Senate Square." },
  { id: "rovaniemi", zh: "罗瓦涅米", en: "Rovaniemi", lat: 66.5039, lon: 25.7294, country: "芬兰", note: "坐落在北极圈线上，拉普兰的门户。", noteEn: "On the Arctic Circle itself, the gateway to Lapland." },
  { id: "reykjavik", zh: "雷克雅未克", en: "Reykjavík", lat: 64.1466, lon: -21.9426, country: "冰岛", note: "世界最北的首都；附近的辛格维利尔在 930 年召开了阿尔庭议会。", noteEn: "The northernmost capital; nearby Þingvellir hosted the Althing assembly from 930.", aliases: ["辛格维利尔"] },
  { id: "petersburg", zh: "圣彼得堡", en: "Saint Petersburg", lat: 59.9311, lon: 30.3609, country: "俄罗斯", note: "彼得大帝 1703 年建城；冬宫埃尔米塔日藏品逾三百万件。", noteEn: "Founded by Peter the Great in 1703; the Hermitage holds over three million works." },
  { id: "moscow", zh: "莫斯科", en: "Moscow", lat: 55.7558, lon: 37.6173, country: "俄罗斯", note: "克里姆林宫与红场，圣瓦西里大教堂建于 16 世纪中叶。", noteEn: "The Kremlin and Red Square; St Basil's was built in the mid-16th century." },
  { id: "baikal", zh: "贝加尔湖", en: "Lake Baikal", lat: 53.5587, lon: 108.165, country: "俄罗斯", note: "世界最深、最古老的湖，古称“北海”，苏武曾在此牧羊。", noteEn: "The world's deepest and oldest lake, the 'North Sea' where the Han envoy Su Wu herded sheep." },
  // Africa
  { id: "cairo", zh: "开罗 · 吉萨", en: "Cairo · Giza", lat: 29.9792, lon: 31.1342, country: "埃及", note: "胡夫金字塔约建于公元前 2560 年，是古代七大奇迹中唯一留存的。", noteEn: "The Great Pyramid, raised around 2560 BC, is the only ancient wonder still standing.", aliases: ["金字塔", "吉萨"] },
  { id: "luxor", zh: "卢克索", en: "Luxor", lat: 25.6872, lon: 32.6396, country: "埃及", note: "古底比斯，帝王谷中有图坦卡蒙墓。", noteEn: "Ancient Thebes; Tutankhamun's tomb lies in the Valley of the Kings." },
  { id: "marrakech", zh: "马拉喀什", en: "Marrakesh", lat: 31.6295, lon: -7.9811, country: "摩洛哥", note: "1070 年建城的“红城”，德吉玛广场入夜后热闹非凡。", noteEn: "The Red City, founded in 1070; Jemaa el-Fnaa comes alive at night." },
  { id: "fes", zh: "非斯", en: "Fez", lat: 34.0181, lon: -5.0078, country: "摩洛哥", note: "卡鲁因清真寺 859 年创办的学校，被认为是世界上持续运作最久的高等学府之一。", noteEn: "Its al-Qarawiyyin, founded in 859, is among the oldest continuously operating places of learning." },
  { id: "capetown", zh: "开普敦", en: "Cape Town", lat: -33.9249, lon: 18.4241, country: "南非", note: "桌山之下，好望角航线上的补给站；曼德拉曾被关押在罗本岛。", noteEn: "Beneath Table Mountain, a waystation on the Cape route; Mandela was held on Robben Island." },
  { id: "zanzibar", zh: "桑给巴尔", en: "Zanzibar", lat: -6.1659, lon: 39.2026, country: "坦桑尼亚", note: "石头城融合了斯瓦希里、阿拉伯、印度与欧洲文化。", noteEn: "Stone Town blends Swahili, Arab, Indian and European cultures." },
  { id: "kilimanjaro", zh: "乞力马扎罗", en: "Kilimanjaro", lat: -3.0674, lon: 37.3556, country: "坦桑尼亚", note: "非洲最高峰，海明威在《乞力马扎罗的雪》中写过它的山顶。", noteEn: "Africa's highest mountain, whose summit Hemingway wrote about in The Snows of Kilimanjaro." },
  // Americas
  { id: "newyork", zh: "纽约", en: "New York", lat: 40.7128, lon: -74.006, country: "美国", note: "自由女神像 1886 年落成，埃利斯岛曾迎来上千万移民。", noteEn: "The Statue of Liberty was unveiled in 1886; Ellis Island welcomed millions of immigrants." },
  { id: "boston", zh: "波士顿", en: "Boston", lat: 42.3601, lon: -71.0589, country: "美国", note: "1773 年波士顿倾茶事件发生地，附近的哈佛建于 1636 年。", noteEn: "Site of the 1773 Tea Party; nearby Harvard dates from 1636." },
  { id: "washington", zh: "华盛顿", en: "Washington, D.C.", lat: 38.9072, lon: -77.0369, country: "美国", note: "史密森尼学会的博物馆群大多免费开放。", noteEn: "The Smithsonian's museums along the Mall are mostly free." },
  { id: "sanfrancisco", zh: "旧金山", en: "San Francisco", lat: 37.7749, lon: -122.4194, country: "美国", note: "1849 年淘金热让小镇骤然成城，金门大桥 1937 年通车。", noteEn: "The 1849 Gold Rush made it a city overnight; the Golden Gate Bridge opened in 1937." },
  { id: "losangeles", zh: "洛杉矶", en: "Los Angeles", lat: 34.0522, lon: -118.2437, country: "美国", note: "好莱坞让这里成为二十世纪电影的中心。", noteEn: "Hollywood made it the capital of 20th-century film." },
  { id: "seattle", zh: "西雅图", en: "Seattle", lat: 47.6062, lon: -122.3321, country: "美国", note: "淘金者北上克朗代克的补给港，太空针塔为 1962 年世博会而建。", noteEn: "Outfitter of the Klondike rush; the Space Needle was built for the 1962 World's Fair." },
  { id: "chicago", zh: "芝加哥", en: "Chicago", lat: 41.8781, lon: -87.6298, country: "美国", note: "1871 年大火后重建，诞生了世界上最早的摩天大楼。", noteEn: "Rebuilt after the 1871 fire, it gave the world its first skyscrapers." },
  { id: "grandcanyon", zh: "大峡谷", en: "Grand Canyon", lat: 36.1069, lon: -112.1129, country: "美国", note: "科罗拉多河切出的岩层，记录了近二十亿年的地球历史。", noteEn: "Rock walls cut by the Colorado River expose nearly two billion years of Earth's history." },
  { id: "yosemite", zh: "优胜美地", en: "Yosemite", lat: 37.8651, lon: -119.5383, country: "美国", note: "1864 年林肯签署法令保护这片山谷，开启了美国国家公园的先河。", noteEn: "Lincoln protected the valley in 1864, the seed of America's national parks." },
  { id: "hawaii", zh: "夏威夷", en: "Hawaiʻi", lat: 19.8968, lon: -155.5828, country: "美国", note: "冒纳凯阿山顶的天文台群，是北半球观测宇宙最好的地方之一。", noteEn: "The observatories on Maunakea are among the best places to watch the sky in the north." },
  { id: "fairbanks", zh: "费尔班克斯", en: "Fairbanks", lat: 64.8378, lon: -147.7164, country: "美国", note: "阿拉斯加内陆小城，冬季是观赏极光的胜地。", noteEn: "An Alaskan interior town and a famous place to watch winter aurora." },
  { id: "vancouver", zh: "温哥华", en: "Vancouver", lat: 49.2827, lon: -123.1207, country: "加拿大", note: "斯坦利公园里的图腾柱记录着原住民的故事。", noteEn: "Totem poles in Stanley Park carry the stories of the First Nations." },
  { id: "banff", zh: "班夫", en: "Banff", lat: 51.1784, lon: -115.5708, country: "加拿大", note: "1885 年设立的加拿大第一座国家公园，落基山中的冰川湖泊碧绿如玉。", noteEn: "Canada's first national park (1885), with glacier lakes the colour of jade." },
  { id: "montreal", zh: "蒙特利尔", en: "Montréal", lat: 45.5017, lon: -73.5673, country: "加拿大", note: "北美最大的法语城市，老城石板路保留着新法兰西的记忆。", noteEn: "The largest French-speaking city in North America, its old town paved with New France." },
  { id: "quebec", zh: "魁北克城", en: "Québec City", lat: 46.8139, lon: -71.208, country: "加拿大", note: "1608 年建城，是墨西哥以北唯一保留城墙的城市。", noteEn: "Founded in 1608, the only walled city north of Mexico." },
  { id: "yellowknife", zh: "黄刀镇", en: "Yellowknife", lat: 62.454, lon: -114.3718, country: "加拿大", note: "位于极光带正下方，晴朗冬夜极光出现的概率很高。", noteEn: "Right under the auroral oval — on clear winter nights the lights are very likely." },
  { id: "mexicocity", zh: "墨西哥城", en: "Mexico City", lat: 19.4326, lon: -99.1332, country: "墨西哥", note: "建在阿兹特克都城特诺奇蒂特兰的湖泊遗址之上。", noteEn: "Built over the lake city of Tenochtitlan, the Aztec capital." },
  { id: "teotihuacan", zh: "特奥蒂瓦坎", en: "Teotihuacan", lat: 19.6925, lon: -98.8438, country: "墨西哥", note: "“众神之城”，太阳金字塔是美洲最大的古建筑之一。", noteEn: "The 'city of the gods', whose Pyramid of the Sun is among the largest in the Americas." },
  { id: "chichenitza", zh: "奇琴伊察", en: "Chichén Itzá", lat: 20.6843, lon: -88.5678, country: "墨西哥", note: "春分秋分时，库库尔坎金字塔的台阶上会出现蛇形光影。", noteEn: "At the equinoxes a serpent of light descends the steps of El Castillo." },
  { id: "havana", zh: "哈瓦那", en: "Havana", lat: 23.1136, lon: -82.3666, country: "古巴", note: "西班牙殖民时期的老城与海滨大道，满街老式汽车。", noteEn: "A Spanish colonial old town and the Malecón, with classic cars on every street." },
  { id: "cusco", zh: "库斯科", en: "Cusco", lat: -13.532, lon: -71.9675, country: "秘鲁", note: "印加帝国都城，西班牙教堂直接建在印加石墙之上。", noteEn: "Capital of the Inca Empire, where Spanish churches stand on Inca walls." },
  { id: "machupicchu", zh: "马丘比丘", en: "Machu Picchu", lat: -13.1631, lon: -72.545, country: "秘鲁", note: "15 世纪印加王室的山巅庄园，1911 年才被外界广泛知晓。", noteEn: "A 15th-century Inca royal estate on a ridge, made widely known in 1911." },
  { id: "riodejaneiro", zh: "里约热内卢", en: "Rio de Janeiro", lat: -22.9068, lon: -43.1729, country: "巴西", note: "1808 至 1821 年葡萄牙王室迁都于此，基督像 1931 年落成。", noteEn: "Seat of the Portuguese crown from 1808 to 1821; Christ the Redeemer was finished in 1931." },
  { id: "buenosaires", zh: "布宜诺斯艾利斯", en: "Buenos Aires", lat: -34.6037, lon: -58.3816, country: "阿根廷", note: "探戈的故乡，博尔赫斯笔下的迷宫之城。", noteEn: "Home of the tango and Borges' city of labyrinths." },
  { id: "patagonia", zh: "巴塔哥尼亚 · 百内", en: "Patagonia · Torres del Paine", lat: -50.9423, lon: -73.4068, country: "智利", note: "达尔文乘“小猎犬号”曾考察这片南美最南端的荒野。", noteEn: "Darwin explored this far southern wilderness from the Beagle." },
  { id: "atacama", zh: "阿塔卡马", en: "Atacama", lat: -24.5, lon: -69.25, country: "智利", note: "世界上最干燥的沙漠，星空极其清澈，大型天文台云集。", noteEn: "The driest desert on Earth, its clear skies home to great observatories." },
  { id: "easterisland", zh: "复活节岛", en: "Easter Island", lat: -27.1127, lon: -109.3497, country: "智利", note: "拉帕努伊人雕刻的近千尊摩艾石像面朝内陆守望。", noteEn: "Nearly a thousand moai carved by the Rapa Nui stand watching inland." },
  { id: "galapagos", zh: "加拉帕戈斯", en: "Galápagos", lat: -0.9538, lon: -90.9656, country: "厄瓜多尔", note: "1835 年达尔文在这里观察到的雀鸟，后来启发了进化论。", noteEn: "The finches Darwin saw here in 1835 helped shape the theory of evolution." },
  // Oceania & poles
  { id: "sydney", zh: "悉尼", en: "Sydney", lat: -33.8688, lon: 151.2093, country: "澳大利亚", note: "悉尼歌剧院由约恩·乌松设计，1973 年启用。", noteEn: "The Opera House, designed by Jørn Utzon, opened in 1973." },
  { id: "melbourne", zh: "墨尔本", en: "Melbourne", lat: -37.8136, lon: 144.9631, country: "澳大利亚", note: "淘金热中崛起，曾是澳大利亚联邦的临时首都。", noteEn: "Risen on gold, it was Australia's temporary federal capital." },
  { id: "uluru", zh: "乌鲁鲁", en: "Uluru", lat: -25.3444, lon: 131.0369, country: "澳大利亚", note: "原住民阿南古人的圣地，砂岩巨石在日落时变为赤红。", noteEn: "Sacred to the Anangu people; the sandstone glows red at sunset." },
  { id: "queenstown", zh: "皇后镇", en: "Queenstown", lat: -45.0312, lon: 168.6626, country: "新西兰", note: "淘金小镇变身户外之都，蹦极就是在附近的卡瓦劳桥商业化的。", noteEn: "A gold town turned adventure capital; commercial bungy began at the nearby Kawarau Bridge." },
  { id: "tekapo", zh: "特卡波", en: "Lake Tekapo", lat: -44.0047, lon: 170.4772, country: "新西兰", note: "奥拉基–麦肯齐国际暗夜星空保护区的核心。", noteEn: "Heart of the Aoraki Mackenzie International Dark Sky Reserve." },
  { id: "auckland", zh: "奥克兰", en: "Auckland", lat: -36.8485, lon: 174.7633, country: "新西兰", note: "建在五十余座火山之上，毛利语名意为“众人向往之地”。", noteEn: "Built on some fifty volcanoes; its Māori name means 'desired by many'." },
  { id: "svalbard", zh: "斯瓦尔巴", en: "Svalbard", lat: 78.2232, lon: 15.6267, country: "挪威", note: "全球种子库深藏在永久冻土中，冬季有近四个月的极夜。", noteEn: "The Global Seed Vault sleeps in its permafrost; winter brings nearly four months of polar night." },
  { id: "antarctica", zh: "南极半岛", en: "Antarctic Peninsula", lat: -64.5, lon: -62, country: "南极洲", note: "1959 年《南极条约》将这片大陆留给和平与科学。", noteEn: "The 1959 Antarctic Treaty set the continent aside for peace and science." },
];

const RADIUS = 6371;
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = Math.PI / 180, dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIUS * Math.asin(Math.min(1, Math.sqrt(a)));
}
/** The closest gazetteer place within `withinKm`, or null. */
export function nearestPlace(latitude: number, longitude: number, withinKm = 80): (GazetteerPlace & { km: number }) | null {
  let best: (GazetteerPlace & { km: number }) | null = null;
  for (const place of gazetteer) { const km = distanceKm(latitude, longitude, place.lat, place.lon); if (km <= withinKm && (!best || km < best.km)) best = { ...place, km }; }
  return best;
}
/** Places whose Chinese, English or alternative names contain the query (prefix matches first). */
export function searchPlaces(query: string, limit = 8): GazetteerPlace[] {
  const q = query.trim().toLowerCase(); if (!q) return [];
  const names = (place: GazetteerPlace) => [place.zh, place.en, place.country, ...(place.aliases ?? [])].map(name => name.toLowerCase());
  return gazetteer.map(place => { const list = names(place); const rank = list.some(name => name.startsWith(q)) ? 0 : list.some(name => name.includes(q)) ? 1 : 2; return { place, rank }; })
    .filter(entry => entry.rank < 2).sort((a, b) => a.rank - b.rank).slice(0, limit).map(entry => entry.place);
}
/** Approximate coordinates as 35.01°N 135.77°E. */
export function formatCoordinates(latitude: number, longitude: number) {
  return `${Math.abs(latitude).toFixed(2)}°${latitude >= 0 ? "N" : "S"} ${Math.abs(longitude).toFixed(2)}°${longitude >= 0 ? "E" : "W"}`;
}
