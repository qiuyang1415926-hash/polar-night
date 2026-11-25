import type { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { personalCategory } from "@/lib/cms/documents";
import { noteRow, toNote } from "@/lib/cms/personal";

const columns = "id,body,created_at,updated_at";

export async function GET() {
  try {
    const { client } = await requireAdmin();
    const { data, error } = await client.from("site_posts").select(columns).eq("category", personalCategory).order("created_at", { ascending: false }).limit(500);
    if (error) databaseError(error.code);
    return json({ notes: (data ?? []).map(toNote) });
  } catch (error) { return fail(error); }
}

export async function POST(request: NextRequest) {
  try {
    checkOrigin(request); const { client } = await requireAdmin();
    if (Number(request.headers.get("content-length")) > 100000) throw new AccessError(413, "内容过大。");
    const row = noteRow(await request.json());
    const { data, error } = await client.from("site_posts").insert({ ...row, slug: `cms-personal-${randomUUID()}` }).select(columns).single();
    if (error) databaseError(error.code);
    return json({ note: toNote(data) }, 201);
  } catch (error) { return fail(error); }
}
