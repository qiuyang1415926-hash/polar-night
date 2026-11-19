import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {ownerPath} from "@/lib/auth/paths";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { LOCALE_COOKIE, LOCALE_MAX_AGE } from "@/lib/i18n";

/** /en/... and /zh/... are shareable language links: remember the choice, keep one set of URLs. */
function languageLink(request: NextRequest) {
  const match = /^\/(en|zh)(?=\/|$)/.exec(request.nextUrl.pathname);
  if (!match) return null;
  const target = request.nextUrl.clone();
  target.pathname = request.nextUrl.pathname.slice(match[0].length) || "/";
  const response = NextResponse.redirect(target);
  response.cookies.set(LOCALE_COOKIE, match[1], { path: "/", maxAge: LOCALE_MAX_AGE, sameSite: "lax" });
  return response;
}

export async function proxy(request: NextRequest) {
  const language = languageLink(request);
  if (language) return language;
  const config = getSupabaseConfig();
  if (!config) {if(ownerPath(request.nextUrl.pathname))return NextResponse.redirect(new URL(`/sign-in?next=${encodeURIComponent(request.nextUrl.pathname+request.nextUrl.search)}`,request.url));return NextResponse.next();}
  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Verify signed claims here; pages and write APIs still perform their own
  // getUser / RLS checks. Avoid a second remote user lookup on every navigation.
  try { const {data,error}=await client.auth.getClaims();if(ownerPath(request.nextUrl.pathname)&&(error||!data?.claims?.sub)){const target=new URL('/sign-in',request.url);target.searchParams.set('next',request.nextUrl.pathname+request.nextUrl.search);const redirected=NextResponse.redirect(target);for(const cookie of response.cookies.getAll())redirected.cookies.set(cookie);return redirected;} }
  catch { /* Account page independently verifies identity and handles network failures. */ }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = { matcher: ["/en", "/en/:path*", "/zh", "/zh/:path*", "/mailbox/:path*", "/sign-in", "/api/account/:path*", "/api/mailbox/:path*", "/account/:path*", "/auth/:path*", "/admin/:path*", "/api/admin/:path*"] };
