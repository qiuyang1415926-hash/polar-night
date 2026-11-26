import type { NextRequest } from "next/server";
import { getOwnerTotpConfig, ownerTotpName, parseTotpCode } from "@/lib/auth/owner-totp";
import { requireAdmin } from "@/lib/cms/admin";
import { checkOrigin, fail, json } from "@/lib/cms/http";

export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const { client, user } = await requireAdmin();
    const owner = getOwnerTotpConfig();
    if (!owner || user.email?.toLowerCase() !== owner.email || !user.email_confirmed_at) {
      return json({ error: "unavailable" }, 403);
    }

    const session = await client.auth.getClaims();
    // GitHub OAuth (older sessions) or a session already verified by the paired authenticator.
    const claims = session.data?.claims;
    if (!claims || !(claims.aal === "aal2" || claims.amr?.some(entry => (typeof entry === "string" ? entry : entry.method) === "oauth"))) {
      return json({ error: "sign-in-again" }, 403);
    }

    // This RPC returns false for OAuth and MFA sessions. Its presence ensures the
    // migration protecting the admin role is installed before creating a password.
    const migration = await client.rpc("claim_site_author_totp_attempt");
    if (migration.error) return json({ error: "migration" }, 503);

    const body = await request.json();
    const factor = user.factors?.find(item => item.factor_type === "totp" && item.friendly_name === ownerTotpName);

    if (body?.action === "enroll") {
      if (factor?.status === "verified") return json({ error: "already-paired" }, 409);
      if (factor) {
        const removed = await client.auth.mfa.unenroll({ factorId: factor.id });
        if (removed.error) return json({ error: "unavailable" }, 503);
      }
      const enrolled = await client.auth.mfa.enroll({ factorType: "totp", friendlyName: ownerTotpName, issuer: "Yang Planet" });
      if (enrolled.error) return json({ error: "unavailable" }, 503);
      const { qr_code, secret } = enrolled.data.totp;
      return json({ id: enrolled.data.id, qrCode: qr_code, secret });
    }

    const code = parseTotpCode(body?.code);
    if (body?.action !== "verify" || !code) return json({ error: "credentials" }, 400);
    if (!factor || body.id !== factor.id) return json({ error: "pairing-expired" }, 409);

    const verified = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
    if (verified.error) {
      if (verified.error.status === 429) return json({ error: "rate-limit" }, 429);
      if (verified.error.code === "mfa_verification_failed") return json({ error: "credentials" }, 401);
      return json({ error: "unavailable" }, 503);
    }

    const saved = await client.auth.updateUser({ password: owner.password });
    if (saved.error && saved.error.code !== "same_password") {
      return json({ error: saved.error.code === "reauthentication_needed" ? "sign-in-again" : "password-setup" }, 503);
    }

    const linked = await client.rpc("link_site_author_totp", { target_factor: factor.id });
    if (linked.error || linked.data !== true) return json({ error: "unavailable" }, 503);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
