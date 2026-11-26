import {safeReturnTo} from "@/lib/auth/paths";
import { getOwnerTotpConfig } from "@/lib/auth/owner-totp";
import { SignInForm } from "@/components/sign-in-form";
export const metadata = { title: "yang", robots: { index: false, follow: false } };
export default async function SignIn({searchParams}:{searchParams: Promise<{ error?: string; next?:string }> }) {
  const query = await searchParams;
  return <section className="signin-page"><h1>yang</h1><SignInForm next={safeReturnTo(query.next)} callbackFailed={query.error === "callback"} ownerOnly={query.error === "owner"} totpEnabled={Boolean(getOwnerTotpConfig())} /></section>;
}
