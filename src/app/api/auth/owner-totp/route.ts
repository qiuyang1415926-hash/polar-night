import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { getOwnerTotpConfig, ownerTotpName, parseTotpCode } from "@/lib/auth/owner-totp";
import { checkOrigin, fail, json } from "@/lib/cms/http";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const rejected = () => json({ error: "credentials" }, 401);
const unavailable = () => json({ error: "unavailable" }, 503);
const limited = () => json({ error: "rate-limit" }, 429);

export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const owner = getOwnerTotpConfig();
    const config = getSupabaseConfig();
    if (!owner || !config) return unavailable();

    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = parseTotpCode(body?.code);
    if (email !== owner.email || !code) return rejected();

    // Keep the password session isolated from browser cookies until MFA and admin checks pass.
    const isolated = createSupabaseClient(config.url, config.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const login = await isolated.auth.signInWithPassword(owner);
    if (login.error) return login.error.status === 429 ? limited() : unavailable();

    let signedIn = false;
    try {
      const factors = await isolated.auth.mfa.listFactors();
      if (factors.error) return unavailable();
      const factor = factors.data.totp.find(item => item.friendly_name === ownerTotpName);
      if (!factor) return unavailable();

      const attempt = await isolated.rpc("claim_site_author_totp_attempt");
      if (attempt.error) return unavailable();
      if (attempt.data !== true) return limited();

      const verified = await isolated.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
      if (verified.error) {
        if (verified.error.status === 429) return limited();
        return verified.error.code === "mfa_verification_failed" ? rejected() : unavailable();
      }

      const admin = await isolated.rpc("is_site_admin");
      if (admin.error) return unavailable();
      if (admin.data !== true) return rejected();

      const client = await createClient();
      if (!client) return unavailable();
      const { access_token, refresh_token } = verified.data;
      const session = await client.auth.setSession({ access_token, refresh_token });
      if (session.error || !session.data.session) return unavailable();
      signedIn = true;
      return json({ ok: true });
    } finally {
      if (!signedIn) await isolated.auth.signOut({ scope: "local" }).catch(() => {});
    }
  } catch (error) {
    return fail(error);
  }
}
