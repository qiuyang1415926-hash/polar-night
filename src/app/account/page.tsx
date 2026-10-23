import {MemberProfileEditor} from "@/components/member-profile-editor";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { SignOutButton } from "@/components/sign-out-button";
import { createClient } from "@/lib/supabase/server";
export const metadata = { title: "我的空间", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Account() {
  const client = await createClient();
  if (!client) redirect("/sign-in");
  let user;
  try { const result = await client.auth.getUser(); user = result.data.user; }
  catch { return <section className="signin-page"><h1>暂时无法确认登录状态。</h1><p>请检查网络后刷新页面。</p><Link href="/sign-in" className="text-link">返回登录 ↗</Link></section>; }
  if (!user) redirect("/sign-in");
  const admin=await client.rpc("is_site_admin");
  return <><PageIntro number="∞" english="YOUR SPACE" title="欢迎回来" description="A small place to make your own." /><MemberProfileEditor/><section className="account-details"><span className="eyebrow">已登录账号</span><p>{user.email ?? "已验证的账号"}</p><p className="muted">登录后可以阅读各个栏目、寄信，并设置公开昵称与头像。法语进度仍保存在当前设备。</p><div className="account-actions">{admin.data === true && <Link href="/admin" className="solid-button">管理网站内容 ↗</Link>}<Link href="/french" className="text-link">继续学法语 ↗</Link><Link href="/mailbox" className="text-link">去信箱</Link><SignOutButton /></div></section></>;
}
