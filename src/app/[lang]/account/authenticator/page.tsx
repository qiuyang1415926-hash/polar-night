import { redirect } from "next/navigation";
import { OwnerAuthenticator } from "@/components/owner-authenticator";
import { requireMemberPage } from "@/lib/auth/member";
import { getOwnerTotpConfig, ownerTotpName } from "@/lib/auth/owner-totp";
import {getTranslator,type LangParams} from "@/lib/i18n-server";

export const metadata = { title: "Google Authenticator", robots: { index: false, follow: false } };

export default async function AuthenticatorPage({params}:{params:LangParams}) {
  const { user } = await requireMemberPage("/account/authenticator");
  const config = getOwnerTotpConfig();
  if (!config || user.email?.toLowerCase() !== config.email || !user.email_confirmed_at) redirect("/account");
  const { t } = await getTranslator(params);
  const paired = user.factors?.find(factor => factor.factor_type === "totp" && factor.friendly_name === ownerTotpName && factor.status === "verified");

  return <section className="signin-page">
    <h1>Google Authenticator</h1>
    <p className="muted">{t("为博主账号设置动态码登录。", "Set up authenticator sign-in for your author account.")}</p>
    <OwnerAuthenticator pairedFactorId={paired?.id ?? null} />
  </section>;
}
