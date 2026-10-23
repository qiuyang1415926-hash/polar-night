import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateProgress } from "../src/lib/french/progress.ts";
import { getSupabaseConfig } from "../src/lib/supabase/config.ts";

test("all 25 imported lessons have usable exercises and unique vocabulary IDs", () => {
  const {lessons} = JSON.parse(fs.readFileSync(new URL("../src/lib/french/curriculum.json", import.meta.url), "utf8"));
  assert.equal(lessons.length,25);
  assert.deepEqual(lessons.map(lesson=>lesson.id),Array.from({length:25},(_,i)=>i+1));
  for(const lesson of lessons) {
    assert.ok(lesson.vocab.length>0 && lesson.dialogue.length>0 && lesson.exercises.length>0);
    assert.equal(new Set(lesson.vocab.map(word=>word.id)).size,lesson.vocab.length);
    for(const exercise of lesson.exercises) {
      if(exercise.type === "multiple-choice" || exercise.type === "listening") assert.ok(exercise.correctIndex >= 0 && exercise.correctIndex < exercise.options.length);
      else if(exercise.type === "fill-blank") assert.ok(exercise.options.includes(exercise.correctAnswer));
      else if(exercise.type === "sentence-order") assert.deepEqual([...exercise.words].sort(),[...exercise.correctOrder].sort());
      else {assert.equal(exercise.type,"speaking");assert.ok(exercise.targetFr);}
    }
  }
});

test("progress import rejects incompatible or oversized data and removes duplicate entries", () => {
  assert.deepEqual(validateProgress({version:1,completedLessons:[1,1,25],savedWords:["Bonjour","Bonjour"]}), {version:1,completedLessons:[1,25],savedWords:["Bonjour"]});
  for(const value of [null,{}, {version:2,completedLessons:[],savedWords:[]},{version:1,completedLessons:[26],savedWords:[]},{version:1,completedLessons:[1.5],savedWords:[]},{version:1,completedLessons:[],savedWords:[{fr:"Bonjour"}]},{version:1,completedLessons:[],savedWords:["a".repeat(201)]}]) assert.throws(()=>validateProgress(value));
});

test("auth remains unconfigured without values and rejects insecure remote URLs", () => {
  const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const oldKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  try {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    assert.equal(getSupabaseConfig(),null);
    process.env.NEXT_PUBLIC_SUPABASE_URL="http://remote.example";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="test-publishable-key";
    assert.equal(getSupabaseConfig(),null);
    process.env.NEXT_PUBLIC_SUPABASE_URL="https://project.example";
    assert.ok(getSupabaseConfig());
  } finally {
    if(oldUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL=oldUrl;
    if(oldKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=oldKey;
  }
});
