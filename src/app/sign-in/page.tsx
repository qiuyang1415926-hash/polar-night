import {safeReturnTo} from "@/lib/auth/paths";
import { getOwnerTotpConfig } from "@/lib/auth/owner-totp";
import { SignInForm } from "@/components/sign-in-form";
import { getTranslator } from "@/lib/i18n-server";
export async function generateMetadata(){const {t}=await getTranslator();return {title:t("博主登录","Author Sign-in")};}
export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string; next?:string }> }) {
  const [params,{t}] = await Promise.all([searchParams,getTranslator()]);
  return <section className="signin-page"><span className="eyebrow">Behind the pages</span><h1>{t("博主登录","Author sign-in")}</h1><p className="muted">{t("在这里，整理新的文字与光影。","Where new words and light get arranged.")}</p><SignInForm next={safeReturnTo(params.next)} callbackFailed={params.error === "callback"} ownerOnly={params.error === "owner"} totpEnabled={Boolean(getOwnerTotpConfig())} /></section>;
}
