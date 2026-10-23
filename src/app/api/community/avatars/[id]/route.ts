import { createClient } from "@/lib/supabase/server";
import { validId } from "@/lib/cms/validation";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const missing = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!validId(id)) return missing();
  const client = await createClient();
  if (!client) return missing();
  const { data } = await client.from("site_member_profiles").select("avatar_path").eq("user_id", id).maybeSingle();
  if (!data?.avatar_path) return missing();
  const version = data.avatar_path.split("/").at(-1);
  const versioned = new URL(request.url).searchParams.get("v") === version;
  const headers = { "Cache-Control": versioned ? "private, max-age=300" : "no-store", "ETag": `"${version}"`, "X-Content-Type-Options": "nosniff" };
  if (versioned && request.headers.get("if-none-match") === headers.ETag) return new Response(null, { status: 304, headers });
  const file = await client.storage.from("site-community").download(data.avatar_path);
  if (file.error) return missing();
  return new Response(file.data, { headers: { ...headers, "Content-Type": file.data.type } });
}
