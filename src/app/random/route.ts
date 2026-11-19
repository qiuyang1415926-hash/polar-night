import { NextResponse, type NextRequest } from "next/server";
import { getSiteIndex } from "@/lib/cms/site-index";
import { pickRandom, toSkyItems } from "@/lib/explore";
/** A random published piece: a small door for wandering. */
export async function GET(request: NextRequest) {
  const items = toSkyItems(await getSiteIndex()).filter(item => !item.external && item.url.startsWith("/"));
  const choice = pickRandom(items);
  const response = NextResponse.redirect(new URL(choice?.url ?? "/explore", request.url), 307);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
