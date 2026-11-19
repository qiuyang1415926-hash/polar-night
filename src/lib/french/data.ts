import curriculum from "./curriculum.json";
import type { Lesson } from "./types";

// Course data reused from the user's Gemini reference. No reference code is executed.
export const lessons = curriculum.lessons as Lesson[];
export const phonetics = curriculum.phonetics;
export const minimalPairs = curriculum.pairs;
export const spellingRules = curriculum.spelling;
export const grammarModules = curriculum.grammar;
export const vocabulary = lessons.flatMap(lesson => lesson.vocab).filter((word, index, all) => all.findIndex(item => item.fr === word.fr) === index);
export const levelNames = ["启程之前", "第一句法语", "认识彼此", "走进日常", "自在表达"];
export const levelNamesEn = ["Before we begin", "First French words", "Getting to know each other", "Everyday French", "Speaking with ease"];
/** The curriculum's own English lesson title, without the "Lesson n:" prefix. */
export const lessonTitleEn = (lesson: Lesson) => lesson.title.replace(/^Lesson \d+:\s*/, "");
export const lessonTitles = ["初识法语与第一句话", "字母与重音符号", "发音基础与不发音字母", "认识国际音标", "元音与辅音的练习", "一天中的问候", "国籍与身份", "说出你的名字", "从零数到二十", "日常必备表达", "认识人称代词", "掌握 Être：是", "掌握 Avoir：有", "名词的阴阳性", "冠词与名词", "在小馆点餐", "购物与价格", "聊聊家人", "把问题说出口", "规则动词现在时", "完整地介绍自己", "在巴黎的咖啡馆", "问路与方向", "校园生活", "日常对话与未来计划"];
