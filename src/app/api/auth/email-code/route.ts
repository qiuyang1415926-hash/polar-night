import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeReturnTo } from "@/lib/auth/paths";

/**
 * Email sign-in for the author: a one-time code (and link) goes only to SITE_OWNER_EMAIL.
 * The address lives in a server-only variable, so it never ships to the browser, and
 * shouldCreateUser:false means no new account can ever be made this way. The session is still
 * checked against is_site_admin after the code is entered (see sign-in-form.tsx and auth/callback).
 */
const reply = (status: number, message: string) => NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  const owner = process.env.SITE_OWNER_EMAIL?.trim().toLowerCase();
  if (!owner) return reply(503, "邮箱登录尚未配置。|Email sign-in isn’t configured yet.");
  let body: { email?: unknown; next?: unknown };
  try { body = await request.json(); } catch { return reply(400, "请求格式不正确。|Malformed request."); }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return reply(400, "请填写有效的邮箱地址。|Please enter a valid email address.");
  if (email !== owner) return reply(403, "这个邮箱不能登录。只有博主邮箱可以收到验证码。|This address can’t sign in. Only the author’s email receives codes.");
  const client = await createClient();
  if (!client) return reply(503, "登录服务暂未配置。|Sign-in isn’t configured.");
  const next = safeReturnTo(body.next);
  const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${request.nextUrl.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
  if (error) return reply(error.status === 429 ? 429 : 502, error.status === 429 ? "发送太频繁了，请一分钟后再试。|Too many codes. Please wait a minute." : "验证码暂时发不出去，请稍后再试。|The code couldn’t be sent. Please try again later.");
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
