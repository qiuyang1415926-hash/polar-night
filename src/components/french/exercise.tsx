"use client";
import { useState } from "react";
import type { Exercise } from "@/lib/french/types";
import { FrenchText } from "./french-dictionary";
import { SpeakButton } from "./speak-button";
import { useLocale } from "@/components/locale-provider";
import { translator } from "@/lib/i18n";

export function FrenchExercise({ exercise, onNext, last, nextLabel }: { exercise: Exercise; onNext: () => void; last: boolean; nextLabel?: string }) {
  const [choice, setChoice] = useState<string>("");
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [selfPracticed, setSelfPracticed] = useState(false);
  const locale = useLocale(), t = translator(locale);
  const nextText = nextLabel ?? (last ? t("完成本课 ↗", "Finish lesson ↗") : t("下一题 →", "Next →"));
  if (exercise.type === "speaking") return <div className="exercise-sheet"><span className="eyebrow">{t("朗读练习 / 自主跟读", "Speaking / read along")}</span><h3 lang="fr"><FrenchText text={exercise.targetFr}/></h3><p className="ipa">{exercise.targetIpa}</p><p>{exercise.targetEn}</p><SpeakButton text={exercise.targetFr} /><p className="lesson-note">{t(exercise.tipZh, exercise.tipEn)}</p><p className="quiet-note">{t("跟随语音朗读几遍，再勾选完成。此练习不会录音，也不提供自动发音评分。", "Read along a few times, then tick to finish. Nothing is recorded and there’s no automatic scoring.")}</p><label className="practice-check"><input type="checkbox" checked={selfPracticed} onChange={e => setSelfPracticed(e.target.checked)} /> {t("我已完成跟读", "I’ve read along")}</label><button className="solid-button" disabled={!selfPracticed} onClick={onNext}>{nextText}</button></div>;
  const correct = exercise.type === "sentence-order" ? order.map(i => exercise.words[i]).join(" ") === exercise.correctOrder.join(" ") : exercise.type === "fill-blank" ? choice === exercise.correctAnswer : choice === String(exercise.correctIndex);
  const canCheck = exercise.type === "sentence-order" ? order.length === exercise.words.length : choice !== "";
  return <div className="exercise-sheet"><span className="eyebrow">{exercise.type === "listening" ? t("听力选择", "Listening") : exercise.type === "sentence-order" ? t("句子排序", "Word order") : exercise.type === "fill-blank" ? t("选词填空", "Fill the gap") : t("理解练习", "Understanding")}</span><h3>{exercise.question}</h3>{exercise.type === "listening" && exercise.audioText && <><SpeakButton text={exercise.audioText} /><details className="listening-transcript"><summary>{t("无法播放？查看听力文本", "Can’t play it? Show the transcript")}</summary><p lang="fr"><FrenchText text={exercise.audioText??""}/> {exercise.ipa}</p></details></>}
    {exercise.type === "sentence-order" ? <><div className="sentence-answer" aria-label={t("已排序的句子", "Your sentence")} aria-live="polite">{order.length ? order.map(i => <button disabled={checked} key={i} onClick={() => setOrder(order.filter(n => n !== i))}>{exercise.words[i]} ×</button>) : <span>{t("按顺序点击下方词块；点击已选词块可撤回。", "Tap the words below in order; tap a chosen word to take it back.")}</span>}</div><div className="word-tiles">{exercise.words.map((word,i) => <button key={i} disabled={checked || order.includes(i)} onClick={() => setOrder([...order,i])} lang="fr">{word}</button>)}</div></> : <fieldset className="answer-options"><legend className="sr-only">{t("选择答案", "Choose an answer")}</legend>{exercise.options.map((option,i) => { const value = exercise.type === "fill-blank" ? option : String(i); return <label key={i} className={choice === value ? "chosen" : ""}><input type="radio" name="answer" value={value} checked={choice===value} disabled={checked} onChange={() => setChoice(value)} /><span>{option}</span></label>; })}</fieldset>}
    {checked && <div className={`answer-feedback ${correct ? "correct" : ""}`} role="status"><strong>{correct ? t("答对了。", "Correct.") : t("再看一眼这个知识点。", "Take another look at this one.")}</strong>{locale === "zh" && <p>{exercise.explanationZh}</p>}<p>{exercise.explanationEn}</p>{!correct && <p>{t("参考答案：", "Answer: ")}{exercise.type === "sentence-order" ? exercise.correctOrder.join(" ") : exercise.type === "fill-blank" ? exercise.correctAnswer : exercise.options[exercise.correctIndex]}</p>}</div>}
    {checked ? <button className="solid-button" onClick={onNext}>{nextText}</button> : <button className="solid-button" disabled={!canCheck} onClick={() => setChecked(true)}>{t("检查答案", "Check")}</button>}
  </div>;
}
