import { InputError } from "./validation";
import { personalCategory } from "./documents";

/** A private note in the studio's Personal module. Stored in site_posts, but always as a draft,
 *  which row-level security lets only the site admin read. Nothing public ever lists this category. */
import { MOODS, type PersonalNote } from "@/lib/personal-notes";

type Row = { id: string; body: string; created_at: string; updated_at: string };
export function toNote(row: Row): PersonalNote {
  let data: { text?: unknown; mood?: unknown } = {};
  try { data = JSON.parse(row.body); } catch { data = { text: row.body }; }
  return { id: row.id, text: typeof data.text === "string" ? data.text : "", mood: typeof data.mood === "string" ? data.mood : "", created_at: row.created_at, updated_at: row.updated_at };
}

export function noteRow(raw: unknown) {
  const input = (raw ?? {}) as { text?: unknown; mood?: unknown };
  const text = typeof input.text === "string" ? input.text.replace(/\r\n/g, "\n").trim() : "";
  if (!text || text.length > 20000) throw new InputError("随记请写 1–20000 字。");
  const mood = typeof input.mood === "string" && (MOODS as readonly string[]).includes(input.mood) ? input.mood : "";
  const firstLine = Array.from(text.split("\n")[0].trim()).slice(0, 60).join("") || "随记";
  return { title: firstLine, excerpt: "Private note", category: personalCategory, status: "draft" as const, body: JSON.stringify({ version: 1, text, mood }) };
}
