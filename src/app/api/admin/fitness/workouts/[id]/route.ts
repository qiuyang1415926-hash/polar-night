import type { NextRequest } from "next/server";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { toWorkout, workoutRow, workoutColumns } from "@/lib/fitness";

const uuid = /^[0-9a-f-]{36}$/i;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    checkOrigin(request); const { client } = await requireAdmin(); const { id } = await params;
    if (!uuid.test(id)) throw new AccessError(404, "记录不存在。");
    if (Number(request.headers.get("content-length")) > 10000) throw new AccessError(413, "内容过大。");
    const row = workoutRow(await request.json());
    const { data, error } = await client.from("site_fitness_workouts").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id).select(workoutColumns).maybeSingle();
    if (error) databaseError(error.code);
    if (!data) throw new AccessError(404, "记录不存在。");
    return json({ workout: toWorkout(data) });
  } catch (error) { return fail(error); }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    checkOrigin(request); const { client } = await requireAdmin(); const { id } = await params;
    if (!uuid.test(id)) throw new AccessError(404, "记录不存在。");
    const { error } = await client.from("site_fitness_workouts").delete().eq("id", id);
    if (error) databaseError(error.code);
    return json({ ok: true });
  } catch (error) { return fail(error); }
}
