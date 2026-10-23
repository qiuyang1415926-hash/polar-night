import { NextResponse, type NextRequest } from "next/server";
import { AccessError } from "./admin";
import { InputError } from "./validation";
export function checkOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  // Browser mutations must be same-origin; no cross-site credentialed requests.
  if (!origin || new URL(origin).host !== host || request.headers.get("sec-fetch-site") === "cross-site") throw new AccessError(403,"请求来源不正确。");
}
export function json(data: unknown, status = 200) { return NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}}); }
export function fail(error: unknown) {
  if(error instanceof AccessError) return json({error:error.message},error.status);
  if(error instanceof InputError || error instanceof SyntaxError) return json({error:error instanceof InputError ? error.message : "提交内容格式不正确。"},400);
  return json({error:"操作未完成，请稍后重试。"},500);
}
export function databaseError(code?: string): never {
  if(code === "23505") throw new AccessError(409,"这个文章网址已被使用，请更换。");
  if(code === "42501") throw new AccessError(403,"当前账号没有写入权限。");
  throw new AccessError(503,"保存失败，请检查连接后重试。");
}
