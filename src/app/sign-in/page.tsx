import {safeReturnTo} from "@/lib/auth/paths";
import { SignInForm } from "@/components/sign-in-form";
export const metadata = { title: "登录" };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string; next?:string }> }) {
  const params = await searchParams;
  return <section className="signin-page"><span className="eyebrow">A place to return to</span><h1>欢迎回来。<br />让探索接着发生。</h1><p className="muted">以邮箱或常用账号，打开你的个人空间。</p><SignInForm next={safeReturnTo(params.next)} callbackFailed={params.error === "callback"} /></section>;
}
