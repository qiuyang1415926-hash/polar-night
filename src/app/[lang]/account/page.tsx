import {MemberProfileEditor} from "@/components/member-profile-editor";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { createClient } from "@/lib/supabase/server";
import { readMember } from "@/lib/community/server";
import { getOwnerTotpConfig } from "@/lib/auth/owner-totp";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export const metadata = { title: "我的空间", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Account({params}:{params:LangParams}) {
  const client = await createClient();
  if (!client) redirect("/sign-in");
  let user, admin;
  // The role check reads the same session token, so it runs alongside the user lookup.
  try { const [result, role] = await Promise.all([client.auth.getUser(), client.rpc("is_site_admin")]); user = result.data.user; admin = role; }
  catch { return <section className="signin-page"><h1>暂时无法确认登录状态。</h1><p>请检查网络后刷新页面。</p><Link href="/sign-in" className="text-link">返回登录 ↗</Link></section>; }
  if (!user) redirect("/sign-in");
  if(admin.error||admin.data!==true)redirect("/sign-in?error=owner");
  const profileResult=await readMember(client,user).then(profile=>({profile,error:""})).catch(()=>({profile:null,error:"个人资料暂时无法加载，请点击重试。"}));
  const { t } = await getTranslator(params);
  const owner = getOwnerTotpConfig();
  const name=profileResult.profile?.display_name||"博主";
  const hour=Number(new Intl.DateTimeFormat("en-GB",{hour:"numeric",hour12:false,timeZone:"Asia/Shanghai"}).format(new Date()));
  const greeting=hour<5?"夜深了":hour<11?"早上好":hour<14?"中午好":hour<18?"下午好":"晚上好";
  return <section className="desk">
    <header className="desk-head"><p className="eyebrow">Studio · yang</p><h1>{greeting}，{name}。</h1><p className="intro-description">A small place to make your own.</p></header>
    <div className="desk-grid">
      <Link href="/admin" className="desk-tile desk-primary"><span className="desk-icon" aria-hidden="true">✦</span><span className="desk-kicker">Content studio</span><strong>管理网站内容</strong><span className="desk-note">文章、照片、音乐、随记、首页与了解页，都在这张书桌上。</span><span className="desk-go" aria-hidden="true">→</span></Link>
      <Link href="/admin?tab=personal" className="desk-tile desk-personal"><span className="desk-icon" aria-hidden="true">🔒</span><span className="desk-kicker">Personal</span><strong>写给自己的随记</strong><span className="desk-note">不发布、不公开，只有你能看到。</span><span className="desk-go" aria-hidden="true">→</span></Link>
      <nav className="desk-tile desk-quick" aria-label="快捷入口"><span className="desk-kicker">Quick</span><ul>
        <li><Link href="/admin?tab=journal"><span aria-hidden="true">📔</span>每日随记</Link></li>
        <li><Link href="/mailbox"><span aria-hidden="true">💌</span>寄一张明信片</Link></li>
        <li><Link href="/admin?tab=photos"><span aria-hidden="true">📷</span>上传照片</Link></li>
        <li><Link href="/admin?tab=profile"><span aria-hidden="true">🙂</span>编辑了解页</Link></li>
        <li><Link href="/french"><span aria-hidden="true">🇫🇷</span>继续学法语</Link></li>
      </ul></nav>
      <div className="desk-tile desk-profile"><MemberProfileEditor initialProfile={profileResult.profile} initialError={profileResult.error}/></div>
      <section className="desk-tile desk-account" aria-label="账号"><span className="desk-kicker">Signed in</span><p className="desk-email">{user.email ?? "已验证的账号"}</p><p className="desk-note">这里仅供博主管理网站。所有栏目对访客公开浏览。</p>{owner && user.email?.toLowerCase() === owner.email && user.email_confirmed_at && <div className="desk-authenticator"><Link href="/account/authenticator" className="text-link">{t("设置 Google Authenticator ↗", "Set up Google Authenticator ↗")}</Link></div>}<SignOutButton /></section>
    </div>
  </section>;
}
