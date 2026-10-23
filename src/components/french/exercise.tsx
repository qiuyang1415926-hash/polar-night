"use client";
import { useState } from "react";
import type { Exercise } from "@/lib/french/types";
import { FrenchText } from "./french-dictionary";
import { SpeakButton } from "./speak-button";

export function FrenchExercise({ exercise, onNext, last, nextLabel }: { exercise: Exercise; onNext: () => void; last: boolean; nextLabel?: string }) {
  const [choice, setChoice] = useState<string>("");
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [selfPracticed, setSelfPracticed] = useState(false);
  if (exercise.type === "speaking") return <div className="exercise-sheet"><span className="eyebrow">朗读练习 / 自主跟读</span><h3 lang="fr"><FrenchText text={exercise.targetFr}/></h3><p className="ipa">{exercise.targetIpa}</p><p>{exercise.targetEn}</p><SpeakButton text={exercise.targetFr} /><p className="lesson-note">{exercise.tipZh}</p><p className="quiet-note">跟随语音朗读几遍，再勾选完成。此练习不会录音，也不提供自动发音评分。</p><label className="practice-check"><input type="checkbox" checked={selfPracticed} onChange={e => setSelfPracticed(e.target.checked)} /> 我已完成跟读</label><button className="solid-button" disabled={!selfPracticed} onClick={onNext}>{nextLabel ?? (last ? "完成本课 ↗" : "下一题 →")}</button></div>;
  const correct = exercise.type === "sentence-order" ? order.map(i => exercise.words[i]).join(" ") === exercise.correctOrder.join(" ") : exercise.type === "fill-blank" ? choice === exercise.correctAnswer : choice === String(exercise.correctIndex);
  const canCheck = exercise.type === "sentence-order" ? order.length === exercise.words.length : choice !== "";
  return <div className="exercise-sheet"><span className="eyebrow">{exercise.type === "listening" ? "听力选择" : exercise.type === "sentence-order" ? "句子排序" : exercise.type === "fill-blank" ? "选词填空" : "理解练习"}</span><h3>{exercise.question}</h3>{exercise.type === "listening" && exercise.audioText && <><SpeakButton text={exercise.audioText} /><details className="listening-transcript"><summary>无法播放？查看听力文本</summary><p lang="fr"><FrenchText text={exercise.audioText??""}/> {exercise.ipa}</p></details></>}
    {exercise.type === "sentence-order" ? <><div className="sentence-answer" aria-label="已排序的句子" aria-live="polite">{order.length ? order.map(i => <button disabled={checked} key={i} onClick={() => setOrder(order.filter(n => n !== i))}>{exercise.words[i]} ×</button>) : <span>按顺序点击下方词块；点击已选词块可撤回。</span>}</div><div className="word-tiles">{exercise.words.map((word,i) => <button key={i} disabled={checked || order.includes(i)} onClick={() => setOrder([...order,i])} lang="fr">{word}</button>)}</div></> : <fieldset className="answer-options"><legend className="sr-only">选择答案</legend>{exercise.options.map((option,i) => { const value = exercise.type === "fill-blank" ? option : String(i); return <label key={i} className={choice === value ? "chosen" : ""}><input type="radio" name="answer" value={value} checked={choice===value} disabled={checked} onChange={() => setChoice(value)} /><span>{option}</span></label>; })}</fieldset>}
    {checked && <div className={`answer-feedback ${correct ? "correct" : ""}`} role="status"><strong>{correct ? "答对了。" : "再看一眼这个知识点。"}</strong><p>{exercise.explanationZh}</p><p>{exercise.explanationEn}</p>{!correct && <p>参考答案：{exercise.type === "sentence-order" ? exercise.correctOrder.join(" ") : exercise.type === "fill-blank" ? exercise.correctAnswer : exercise.options[exercise.correctIndex]}</p>}</div>}
    {checked ? <button className="solid-button" onClick={onNext}>{nextLabel ?? (last ? "完成本课 ↗" : "下一题 →")}</button> : <button className="solid-button" disabled={!canCheck} onClick={() => setChecked(true)}>检查答案</button>}
  </div>;
}
