import type { SupabaseClient } from "@supabase/supabase-js";
import { articles } from "@/lib/articles";
import { applyExampleArticleStates, exampleArticleCategory } from "./example-articles";
import { databaseError } from "./http";

export async function readExampleArticles(client: SupabaseClient) {
  const { data, error } = await client.from("site_posts").select("slug,body").eq("category", exampleArticleCategory).eq("status", "published");
  if (error) databaseError(error.code);
  return applyExampleArticleStates(articles, data);
}
