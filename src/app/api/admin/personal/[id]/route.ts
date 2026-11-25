import type { NextRequest } from "next/server";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { personalCategory } from "@/lib/cms/documents";
import { noteRow, toNote } from "@/lib/cms/personal";

const uuid = /^[0-9a-f-]{36}$/i;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    checkOrigin(request); const { client } = await requireAdmin(); const { id } = await params;
    if (!uuid.test(id)) throw new AccessError(404, "随记不存在。");
    const row = noteRow(await request.json());
    const { data, error } = await client.from("site_posts").update({ title: row.title, body: row.body, status: "draft", updated_at: new Date().toISOString() }).eq("id", id).eq("category", personalCategory).select("id,body,created_at,updated_at").maybeSingle();
    if (error) databaseError(error.code);
    if (!data) throw new AccessError(404, "随记不存在。");
    return json({ note: toNote(data) });
  } catch (error) { return fail(error); }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    checkOrigin(request); const { client } = await requireAdmin(); const { id } = await params;
    if (!uuid.test(id)) throw new AccessError(404, "随记不存在。");
    const { error } = await client.from("site_posts").delete().eq("id", id).eq("category", personalCategory);
    if (error) databaseError(error.code);
    return json({ ok: true });
  } catch (error) { return fail(error); }
}
