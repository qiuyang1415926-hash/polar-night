import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { toWeight, weightInput } from "@/lib/fitness";

/** One weight per day: saving again replaces it, an empty value removes it. */
export async function PUT(request: NextRequest) {
  try {
    checkOrigin(request); const { client } = await requireAdmin();
    const { day, kg } = weightInput(await request.json());
    if (kg === null) {
      const { error } = await client.from("site_fitness_weights").delete().eq("day", day);
      if (error) databaseError(error.code);
      return json({ weight: null, day });
    }
    const { data, error } = await client.from("site_fitness_weights").upsert({ day, kg, updated_at: new Date().toISOString() }, { onConflict: "day" }).select("day,kg").single();
    if (error) databaseError(error.code);
    return json({ weight: toWeight(data), day });
  } catch (error) { return fail(error); }
}
