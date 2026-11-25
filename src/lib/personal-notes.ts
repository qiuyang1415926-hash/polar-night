/** Shared by the studio's Personal notebook (client) and its API (server). */
export type PersonalNote = { id: string; text: string; mood: string; created_at: string; updated_at: string };
export const MOODS = ["☀️", "🌙", "🌧️", "🌈", "🔥", "🍃", "☕", "💭"] as const;
