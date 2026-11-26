import { redirect } from "next/navigation";
import { OwnerAuthenticator } from "@/components/owner-authenticator";
import { requireMemberPage } from "@/lib/auth/member";
import { getOwnerTotpConfig, ownerTotpName } from "@/lib/auth/owner-totp";

export const metadata = { title: "Google Authenticator", robots: { index: false, follow: false } };

export default async function AuthenticatorPage() {
  const { user } = await requireMemberPage("/account/authenticator");
  const config = getOwnerTotpConfig();
  if (!config || user.email?.toLowerCase() !== config.email || !user.email_confirmed_at) redirect("/account");
  const paired = user.factors?.find(factor => factor.factor_type === "totp" && factor.friendly_name === ownerTotpName && factor.status === "verified");

  return <section className="signin-page">
    <h1>Google Authenticator</h1>
    <p className="muted">Set up code sign-in.</p>
    <OwnerAuthenticator pairedFactorId={paired?.id ?? null} />
  </section>;
}
