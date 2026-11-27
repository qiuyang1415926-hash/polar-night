import { requireAdmin } from "@/lib/cms/admin";
import { json, fail, databaseError } from "@/lib/cms/http";
import { toWeight, toWorkout, workoutColumns } from "@/lib/fitness";

/** Everything at once: a personal log stays small enough to sum up in the browser. */
export async function GET() {
  try {
    const { client } = await requireAdmin();
    const [workouts, weights] = await Promise.all([
      client.from("site_fitness_workouts").select(workoutColumns).order("started_at", { ascending: false }).limit(10000),
      client.from("site_fitness_weights").select("day,kg").order("day", { ascending: false }).limit(10000),
    ]);
    if (workouts.error) databaseError(workouts.error.code);
    if (weights.error) databaseError(weights.error.code);
    return json({ workouts: (workouts.data ?? []).map(toWorkout), weights: (weights.data ?? []).map(toWeight) });
  } catch (error) { return fail(error); }
}
