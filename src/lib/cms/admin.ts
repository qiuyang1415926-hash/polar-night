import { createClient } from "@/lib/supabase/server";
export class AccessError extends Error { constructor(public status: number, message: string) { super(message); } }
export async function requireAdmin() {
  const client = await createClient();
  if (!client) throw new AccessError(503,"尚未配置登录服务。");
  // Both read the same session; the database checks the admin role from the token itself, so the two
  // round trips run side by side instead of one after the other.
  const [{ data, error }, result] = await Promise.all([client.auth.getUser(), client.rpc("is_site_admin")]);
  if (error || !data.user) throw new AccessError(401,"请先登录。");
  if (result.error) throw new AccessError(503,"内容后台尚未初始化或暂时无法连接。");
  if (result.data !== true) throw new AccessError(403,"此账号没有内容管理权限。");
  return { client, user: data.user };
}
