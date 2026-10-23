"use client";
import { useRef, useState, type ChangeEvent } from "react";
import { lessons, lessonTitles, levelNames, phonetics, minimalPairs, spellingRules, grammarModules, vocabulary } from "@/lib/french/data";
import { saveProgress, useLearningProgress, validateProgress } from "@/lib/french/progress";
import { FrenchDictionaryProvider,FrenchText } from "./french-dictionary";
import { FrenchExercise } from "./exercise";
import { SpeakButton } from "./speak-button";

type Tab = "path" | "sounds" | "words" | "grammar" | "progress";
const tabs: { id: Tab; name: string }[] = [{id:"path",name:"学习路径"},{id:"sounds",name:"发音手记"},{id:"words",name:"词语收藏"},{id:"grammar",name:"语法笔记"},{id:"progress",name:"我的进度"}];

export function FrenchJourney() {
  const { progress, storageUnavailable } = useLearningProgress();
  const [tab, setTab] = useState<Tab>("path");
  const [lessonId, setLessonId] = useState<number | null>(null);
  const [stage, setStage] = useState<"read" | "practice" | "finished">("read");
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [notice, setNotice] = useState("");
  const upload = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const current = lessons.find(item => item.id === lessonId);
  const nextLesson = lessons.find(item => !progress.completedLessons.includes(item.id));
  function focusHeading() { requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({ block:"start", behavior:"auto" }); }); }
  function openLesson(id: number) { setLessonId(id); setTab("path"); setStage("read"); setExerciseIndex(0); setNotice(""); focusHeading(); }
  function toggleWord(word: string) {
    const savedWords = progress.savedWords.includes(word) ? progress.savedWords.filter(item => item !== word) : [...progress.savedWords, word];
    const saved = saveProgress({...progress,savedWords});
    setNotice(saved ? (savedWords.includes(word) ? "已加入词语收藏。" : "已从收藏移除。") : "暂时只能保存在本次会话，请导出备份。");
  }
  function finishExercise() {
    if (!current) return;
    if (exerciseIndex + 1 < current.exercises.length) { setExerciseIndex(exerciseIndex + 1); return; }
    const saved = saveProgress({...progress,completedLessons:[...new Set([...progress.completedLessons,current.id])]});
    setNotice(saved ? "本课已完成，进度已保存在当前浏览器。" : "本课已完成。浏览器存储不可用，请导出备份。");
    setStage("finished"); focusHeading();
  }
  function exportProgress() {
    const blob = new Blob([JSON.stringify(progress,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "polar-night-french-progress.json"; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("进度备份已下载，可在另一台设备导入。");
  }
  async function importProgress(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 100_000) throw new Error("存档文件过大，请选择本站导出的 JSON 备份。");
      const incoming = validateProgress(JSON.parse(await file.text()));
      const knownWords = new Set(vocabulary.map(word=>word.fr));
      if (!incoming.savedWords.every(word=>knownWords.has(word))) throw new Error("存档包含未知词语，请检查是否为本站备份。");
      const saved = saveProgress({version:1,completedLessons:[...new Set([...progress.completedLessons,...incoming.completedLessons])],savedWords:[...new Set([...progress.savedWords,...incoming.savedWords])]});
      setNotice(saved ? "备份已合并，已有学习记录会保留。" : "已合并，但浏览器无法长期保存，请保留备份。");
    } catch (error) { setNotice(error instanceof SyntaxError ? "文件不是有效的 JSON 存档。" : error instanceof Error ? error.message : "无法读取此存档。"); }
  }
  const words = vocabulary.filter(word => (!savedOnly || progress.savedWords.includes(word.fr)) && `${word.fr} ${word.zh} ${word.en}`.toLowerCase().includes(query.toLowerCase().trim()));

  return <FrenchDictionaryProvider><section className="french-workspace" aria-label="Bonjour 法语学习">
    <div className="french-masthead"><div><span className="eyebrow">慢慢学法语</span><h2 lang="fr"><FrenchText text="Un petit pas, chaque jour."/></h2><p>每天一小步。从问候开始，让法语慢慢进入日常。</p></div><button className="text-link" onClick={() => {setTab("progress");setLessonId(null);}}>已完成 {progress.completedLessons.length} / 25 课 ↗</button></div>
    <div className="journey-nav" role="group" aria-label="法语学习板块">{tabs.map(item => <button key={item.id} aria-pressed={tab===item.id} onClick={() => {setTab(item.id);setLessonId(null);setNotice("");}}>{item.name}</button>)}</div>
    {notice && <p className="journey-notice" role="status">{notice}</p>}
    {storageUnavailable && <p className="journey-notice" role="alert">浏览器存储不可用，当前记录仅在本次会话保留。请在“我的进度”中导出备份。</p>}
    {tab === "path" && !current && <><div className="journey-intro"><div><span className="eyebrow">二十五课，五段旅程</span><h3>先开口，再慢慢熟悉。</h3><p>每课包含词汇、情景对话、语法提示和小练习。无需按顺序解锁，也不必赶进度。</p></div><button className="solid-button" onClick={() => openLesson(nextLesson?.id ?? 1)}>{progress.completedLessons.length ? "继续学习" : "开始第一课"} →</button></div>{levelNames.map((name, level) => <section className="lesson-level" key={name}><div className="level-heading"><span className="eyebrow">第 {level+1} 章</span><h3>{name}</h3></div>{lessons.filter(lesson=>lesson.level===level).map(lesson => <button className="lesson-entry" key={lesson.id} onClick={() => openLesson(lesson.id)}><span className="path-number">{String(lesson.id).padStart(2,"0")}</span><span><strong>{lessonTitles[lesson.id-1]}</strong><small>{lesson.title.replace(/^Lesson \d+: /, "")}</small></span><span className="lesson-state">{progress.completedLessons.includes(lesson.id) ? "已完成 ✓" : "开始 →"}</span></button>)}</section>)}</>}
    {tab === "path" && current && <div className="lesson-reader"><button className="text-link" onClick={() => setLessonId(null)}>← 返回学习路径</button><header><span className="eyebrow">第 {current.id} 课 · {levelNames[current.level]}</span><h3 ref={heading} tabIndex={-1}>{lessonTitles[current.id-1]}</h3><p>{current.title}</p></header>
      {stage === "read" && <><p className="lesson-opening">{current.culturalHookZh}</p><details className="lesson-objectives"><summary>本课学习目标</summary><ul>{current.objectives.map(item=><li key={item}>{item}</li>)}</ul></details><h4>词语与表达</h4><div className="lesson-vocab">{current.vocab.map(word=><div className="vocab-line" key={word.id}><div><span lang="fr" className="french-word"><FrenchText text={word.fr}/></span><span className="ipa">{word.ipa}</span><p>{word.zh}</p><p className="example-sentence" lang="fr"><FrenchText text={word.example} translation={word.exampleZh}/></p><p className="word-translation">{word.exampleZh}</p></div><div className="word-actions"><SpeakButton text={word.fr}/><button aria-pressed={progress.savedWords.includes(word.fr)} onClick={()=>toggleWord(word.fr)}>{progress.savedWords.includes(word.fr) ? "已收藏 ✓" : "+ 收藏"}</button></div></div>)}</div><h4>情景对话</h4><div className="lesson-dialogue">{current.dialogue.map((line,i)=><div key={i}><span className="eyebrow">{line.speaker}</span><p lang="fr"><FrenchText text={line.fr} translation={line.zh}/></p><p className="ipa">{line.ipa}</p><p className="word-translation">{line.zh}</p><SpeakButton text={line.fr}/></div>)}</div><h4>语法手记</h4><div className="lesson-grammar"><h5>{current.grammarNote.title}</h5><p>{current.grammarNote.termExplainZh}</p><p>{current.grammarNote.contentZh}</p></div><button className="solid-button" onClick={()=>{setStage("practice");setExerciseIndex(0);focusHeading();}}>进入练习 · {current.exercises.length} 个小步骤 →</button></>}
      {stage === "practice" && <><div className="exercise-progress"><span>练习 {exerciseIndex+1} / {current.exercises.length}</span><button onClick={()=>setStage("read")}>回看笔记 ↗</button></div><FrenchExercise key={`${current.id}-${exerciseIndex}`} exercise={current.exercises[exerciseIndex]} onNext={finishExercise} last={exerciseIndex===current.exercises.length-1}/></>}
      {stage === "finished" && <div className="lesson-finished"><span className="eyebrow">BIEN JOUÉ</span><h4>又多了一点熟悉。</h4><p>这一课已完成。可以继续前行，也可以让今天学到的词语再停留一会儿。</p><div>{current.id<25 && <button className="solid-button" onClick={()=>openLesson(current.id+1)}>下一课 →</button>}<button className="text-link" onClick={()=>{setTab("words");setLessonId(null);setSavedOnly(true);}}>复习收藏词语 ↗</button></div></div>}
    </div>}
    {tab === "sounds" && <div className="phonetics-notes"><div className="journey-intro"><div><h3>先听见，再试着说。</h3><p>朗读使用设备上的法语合成语音，是否可用取决于系统与浏览器。音标可作为声音之外的另一条线索。</p></div></div>{phonetics.map(sound=><details className="phonetic-entry" key={sound.symbol}><summary><span className="phonetic-symbol">{sound.symbol}</span><span>{sound.nameZh}</span><span>＋</span></summary><div><p>{sound.tongueZh}</p><p className="ipa">常见拼写：{sound.spellings.join(" · ")}</p>{sound.examples.map(example=><div className="sound-example" key={example.fr}><span lang="fr"><FrenchText text={example.fr}/></span><span className="ipa">{example.ipa}</span><span>{example.zh}</span><SpeakButton text={example.fr}/></div>)}</div></details>)}<h3 className="subsection-title">细听两个音的距离</h3>{minimalPairs.map(pair=><div className="minimal-pair" key={pair.id}><span className="eyebrow">{pair.contrast}</span><div>{[pair.pairA,pair.pairB].map(word=><div key={word.fr}><span className="french-word" lang="fr"><FrenchText text={word.fr}/></span><p className="ipa">{word.ipa} · {word.zh}</p><SpeakButton text={word.fr}/></div>)}</div></div>)}<h3 className="subsection-title">拼写小线索</h3>{spellingRules.map(rule=><details key={rule.id} className="grammar-note"><summary>{rule.titleZh}</summary><p>{rule.ruleZh}</p>{rule.examples.map(example=><p key={example.fr}><span lang="fr"><FrenchText text={example.fr}/></span> · {example.noteZh}</p>)}</details>)}</div>}
    {tab === "words" && <><div className="word-filters"><label className="search-field"><span className="sr-only">搜索法语词汇</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索法语、中文或英文…"/></label><label><input type="checkbox" checked={savedOnly} onChange={e=>setSavedOnly(e.target.checked)}/> 只看已收藏</label></div><p className="result-count" role="status">{words.length} 个词语</p>{words.map(word=><div className="vocab-line" key={word.fr}><div><span className="french-word" lang="fr"><FrenchText text={word.fr}/></span><span className="ipa">{word.ipa}</span><p>{word.zh}</p><p className="example-sentence" lang="fr"><FrenchText text={word.example} translation={word.exampleZh}/></p><p className="word-translation">{word.exampleZh}</p></div><div className="word-actions"><SpeakButton text={word.fr}/><button onClick={()=>toggleWord(word.fr)} aria-pressed={progress.savedWords.includes(word.fr)}>{progress.savedWords.includes(word.fr) ? "已收藏 ✓" : "+ 收藏"}</button></div></div>)}{!words.length && <div className="empty-results"><h3>留一点位置，给新的词。</h3><p>可以去课程里收藏词语，或换一个关键词。</p></div>}</>}
    {tab === "grammar" && <><div className="journey-intro"><div><h3>给表达找一个清晰的骨架。</h3><p>不急着背完所有规则。遇到一个句子，再回来看看它如何组成。</p></div></div>{grammarModules.map(module=><details className="grammar-note" key={module.id}><summary><span className="eyebrow">{module.level}</span> {module.titleEn}</summary><h4>{module.termZh}</h4><p>{module.summaryZh}</p><p>{module.summaryEn}</p><div className="grammar-table">{module.table.map((row,i)=><div key={i}><strong>{row.type}</strong><p>{row.masc}</p><p>{row.fem}</p><p>{row.plural}</p></div>)}</div><FrenchExercise key={module.id} exercise={{type:"multiple-choice",question:module.quiz.q,options:module.quiz.options,correctIndex:module.quiz.answer,explanationEn:module.quiz.explain,explanationZh:"结合上面的例句，再看一遍冠词、主语与动词的关系。"}} last={false} nextLabel="完成这道练习 ✓" onNext={()=>setNotice("这道语法练习已完成，可以继续阅读其他笔记。")}/></details>)}</>}
    {tab === "progress" && <section className="learning-progress"><span className="eyebrow">按自己的节奏</span><h3>走过的每一小步，都算数。</h3><div className="learning-numbers"><div><strong>{progress.completedLessons.length}<small>/ 25</small></strong><span>已完成课程</span></div><div><strong>{progress.savedWords.length}</strong><span>已收藏词语</span></div></div><progress max={25} value={progress.completedLessons.length} aria-label="课程完成进度"/><p>记录保存在当前浏览器。清除网站数据或更换设备后，不会自动同步；登录也不会自动上传记录。</p><div className="backup-actions"><button className="solid-button" onClick={exportProgress}>导出进度备份 ↓</button><button className="text-link" onClick={()=>upload.current?.click()}>导入并合并备份 ↑</button><input ref={upload} type="file" accept=".json,application/json" className="sr-only" aria-label="导入法语进度备份" onChange={importProgress}/></div><p className="quiet-note">请使用本站导出的 JSON 存档，导入时保留已有记录。更换设备前，先导出一份备份。</p><button className="text-link" onClick={()=>openLesson(nextLesson?.id ?? 1)}>继续学一小段 →</button></section>}
    <p className="journey-footnote">课程与练习改编自 Gemini 学习稿，作为入门学习笔记使用，部分音标和讲解仍需人工校订。完成课程不等于获得等级认证。</p>
  </section></FrenchDictionaryProvider>;
}
