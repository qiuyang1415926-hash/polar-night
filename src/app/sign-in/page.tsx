import {safeReturnTo} from "@/lib/auth/paths";
import { SignInForm } from "@/components/sign-in-form";
export const metadata = { title: "博主登录" };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string; next?:string }> }) {
  const params = await searchParams;
  return <section className="signin-page"><span className="eyebrow">Behind the pages</span><h1>博主登录</h1><p className="muted">在这里，整理新的文字与光影。</p><SignInForm next={safeReturnTo(params.next)} callbackFailed={params.error === "callback"} ownerOnly={params.error === "owner"} /></section>;
}
