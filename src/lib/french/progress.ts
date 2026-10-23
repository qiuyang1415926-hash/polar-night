import { useSyncExternalStore } from "react";
import type { LearningProgress } from "./types";

const KEY = "qijian.french.progress.v1";
const EMPTY: LearningProgress = { version: 1, completedLessons: [], savedWords: [] };
const EMPTY_JSON = JSON.stringify(EMPTY);
let memory = EMPTY_JSON;
let unavailable = false;
const listeners = new Set<() => void>();

export function validateProgress(value: unknown): LearningProgress {
  if (!value || typeof value !== "object") throw new Error("存档格式不正确。");
  const data = value as Record<string, unknown>;
  if (data.version !== 1 || !Array.isArray(data.completedLessons) || !Array.isArray(data.savedWords)) throw new Error("不支持的存档版本。");
  if (data.completedLessons.length > 25 || data.savedWords.length > 500 || !data.completedLessons.every(id => Number.isInteger(id) && id >= 1 && id <= 25) || !data.savedWords.every(word => typeof word === "string" && word.length <= 200)) throw new Error("存档内容不正确。");
  return { version: 1, completedLessons: [...new Set(data.completedLessons as number[])], savedWords: [...new Set(data.savedWords as string[])] };
}
function snapshot() {
  try {
    const stored = localStorage.getItem(KEY);
    if (!unavailable) memory = stored ? JSON.stringify(validateProgress(JSON.parse(stored))) : EMPTY_JSON;
  } catch { unavailable = true; }
  return memory;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}
export function saveProgress(progress: LearningProgress) {
  memory = JSON.stringify(validateProgress(progress));
  try { localStorage.setItem(KEY, memory); unavailable = false; }
  catch { unavailable = true; }
  listeners.forEach(listener => listener());
  return !unavailable;
}
export function useLearningProgress() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => EMPTY_JSON);
  return { progress: JSON.parse(raw) as LearningProgress, storageUnavailable: unavailable };
}
