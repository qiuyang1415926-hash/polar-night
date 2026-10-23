import {safeReturnTo} from "@/lib/auth/paths";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function localRedirect(destination: string) {
  // Relative redirects preserve the browser's host, including localhost vs 127.0.0.1.
  // Next's internal request URL may use a different host behind a local server/proxy.
  return new NextResponse(null, {
    status: 307,
    headers: { Location: destination, "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: NextRequest) {
  const client = await createClient();
  const code = request.nextUrl.searchParams.get("code");
  // Only fixed same-origin routes are allowed; query parameters cannot change the destination.
  if (client && code && !request.nextUrl.searchParams.has("error")) {
    try {
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) {
        const admin=await client.rpc("is_site_admin");
        if(!admin.error&&admin.data===true)return localRedirect(safeReturnTo(request.nextUrl.searchParams.get("next")));
        await client.auth.signOut({scope:"local"});
        return localRedirect("/sign-in?error=owner");
      }
    } catch { /* Convert authentication failures to a safe, readable status. */ }
  }
  return localRedirect("/sign-in?error=callback");
}
