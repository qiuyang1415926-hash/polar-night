export type Vocabulary = {
  id: string; topic: string; fr: string; ipa: string; en: string; zh: string;
  memory: string; example: string; exampleEn: string; exampleZh: string;
};
type Explanation = { explanationEn: string; explanationZh: string };
export type Exercise =
  | (Explanation & { type: "multiple-choice" | "listening"; question: string; options: string[]; correctIndex: number; audioText?: string; ipa?: string })
  | (Explanation & { type: "fill-blank"; question: string; sentenceParts: string[]; options: string[]; correctAnswer: string })
  | (Explanation & { type: "sentence-order"; question: string; words: string[]; correctOrder: string[] })
  | { type: "speaking"; targetFr: string; targetIpa: string; targetEn: string; tipEn: string; tipZh: string };
export type Lesson = {
  id: number; level: number; levelTitle: string; title: string; subtitle: string;
  xpReward: number; objectives: string[]; culturalHookEn: string; culturalHookZh: string;
  grammarNote: { title: string; termExplainZh: string; contentEn: string; contentZh: string };
  vocab: Vocabulary[];
  dialogue: { speaker: string; fr: string; ipa: string; en: string; zh: string }[];
  exercises: Exercise[];
};
export type LearningProgress = {
  version: 1;
  completedLessons: number[];
  savedWords: string[];
};
