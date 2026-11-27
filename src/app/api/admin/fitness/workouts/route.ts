import type { NextRequest } from "next/server";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { toWorkout, workoutRow, workoutColumns } from "@/lib/fitness";

export async function POST(request: NextRequest) {
  try {
    checkOrigin(request); const { client } = await requireAdmin();
    if (Number(request.headers.get("content-length")) > 10000) throw new AccessError(413, "内容过大。");
    const row = workoutRow(await request.json());
    const { data, error } = await client.from("site_fitness_workouts").insert(row).select(workoutColumns).single();
    if (error) databaseError(error.code);
    return json({ workout: toWorkout(data) }, 201);
  } catch (error) { return fail(error); }
}
