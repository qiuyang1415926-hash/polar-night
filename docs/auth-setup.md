# 博主登录配置

网站公开浏览，后台、草稿、回收站及编辑上传只对已登记博主开放。登录页（右上角 “yang”）只有两种方式：常用设备上的指纹 / Face ID（Supabase passkey），以及邮箱## 博主如何登录

- **动态码**：输入博主邮箱和 Google Authenticator 上的 6 位码。验证器已在之前配对；如需重新配对，用动态码登录后进入“我的空间 → 设置 Google Authenticator”。
- **指纹 / Face ID**：先用动态码登录，在“我的空间”点击“在这台设备开启指纹登录”，按一次指纹。以后在这台设备（或通过 iCloud 钥匙串 / Google 密码管理器同步的设备）上点“指纹登录”即可。用过指纹的设备会把动态码表单收起。

安全规则（在数据库 `is_site_admin()` 中执行）：只有从动态码会话中登记并确认过的指纹才算博主。Supabase 不记录登录用的是哪一把 passkey，所以只要账号上存在一把未确认的 passkey，指纹登录就整体暂停，直到在“我的空间”移除它。这样即使服务器密码泄露，也无法自己造一把“指纹”。

若手机和所有指纹设备都丢失：在 Supabase 后台移除该用户旧的 MFA factor，然后临时打开 GitHub provider（`/auth/callback` 和数据库对 OAuth 会话的支持仍保留），重新配对后再关闭。

## 启用指纹登录

1. Supabase Dashboard → Authentication → **Passkeys**，打开 **Enable Passkey authentication**。Relying Party ID 填 `blog.yangplanet.top`，Origins 填 `https://blog.yangplanet.top`（本地测试可再加 `http://localhost:3000`）。之后不要再改 RP ID，否则已登记的指纹全部失效。
2. 在 SQL Editor 执行 `supabase/migrations/20261126_owner_passkeys.sql`。
3. 用动态码登录 → 我的空间 → “在这台设备开启指纹登录”。退出后用无痕窗口试一次“指纹登录”。

Supabase passkey 目前标注为实验功能，接口以后可能调整。

ub 登录，在 Supabase 项目后台移除该用户旧的 MFA factor 后重新配对。

## 环境变量

本地配置在项目根目录 `.env.local`。正式环境在 Vercel 单独配置。

```dotenv
NEXT_PUBLIC_SUPABASE_URL=自己的项目URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=自己的公开PublishableKey
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
NEXT_PUBLIC_AUTH_GITHUB_ENABLED=true
SITE_OWNER_EMAIL=现有博主用户的已验证邮箱
SITE_OWNER_AUTH_PASSWORD=生成的随机密码
```

`SITE_OWNER_EMAIL` 和 `SITE_OWNER_AUTH_PASSWORD` 只配置在服务端。可用以下命令生成随机密码，并将生成值填入环境变量。使用同一个 Supabase 项目的本地和 Vercel 环境应使用同一个值。完成配对时，网站会把此值设为现有博主用户的 Supabase 密码。日常使用动态码登录只需填写邮箱和 6 位码。

```sh
node -e 'console.log("Aa1-" + require("node:crypto").randomBytes(32).toString("hex"))'
```

## 启用动态码登录

1. 在 Supabase SQL Editor 执行 `supabase/migrations/20261125_owner_totp.sql`。后台允许 GitHub OAuth 会话和通过博主已配对验证器验证的会话进入。仅完成邮箱密码、邮件链接或密码找回的会话没有管理权限。
2. 在 Supabase Authentication 确认现有 GitHub 博主用户的已验证邮箱和 `SITE_OWNER_EMAIL` 一致。保持 **Allow new users to sign up** 关闭，开启 **Email provider** 供网站服务器建立初始会话，并确认 **TOTP MFA** 可配对和验证。继续启用 GitHub，保持 Google OAuth 关闭。
3. 在网站环境中填写上述变量，重启本地服务或重新部署 Vercel。用 GitHub 登录，再到“我的空间 → 设置 Google Authenticator”配对。若 Supabase 要求较新的会话，重新通过 GitHub 登录后再完成设置。
4. 使用无痕窗口输入博主邮箱和当前 6 位码。确认能打开后台，再用错误的动态码检查登录会被拒绝。尝试过多时，可以使用 GitHub 登录。

## 正式域名与回调

Supabase Authentication → URL Configuration：

- Site URL：`https://blog.yangplanet.top`
- 正式回调：`https://blog.yangplanet.top/auth/callback`
- 保留本地回调：`http://localhost:3000/auth/callback`、`http://127.0.0.1:3000/auth/callback`

GitHub OAuth App 的回调仍是 Supabase 提供的 `https://项目标识.supabase.co/auth/v1/callback`。不要改为网站自己的回调。

## 数据库权限

在原有迁移之后执行 `supabase/migrations/20261023_public_site_owner_login.sql`。当前项目已于 2026-10-23 执行成功。它只让状态为 published 的内容公开读取，并将账号资料、信箱和附件写入收紧到博主；保留已有管理员、用户、文章、照片与文件，不删除内容。新项目必须按文件顺序完成迁移，不能只移除前端登录限制。

信箱保留公开阅读，由博主发布和管理。日常内容通过博主后台更新，无需推送代码。

## 验收

- 无登录浏览写作、影像、法语、趣味、资料、了解与每日随记。
- 无登录可以搜索、查看日历和播放已发布音乐。
- 匿名访问后台跳转博主登录，管理和账号接口拒绝匿名请求。
- GitHub 博主账号授权后可进入后台；其他账号不能管理。
- 配对完成后，正确邮箱和 Google Authenticator 动态码可进入后台，错误动态码无会话。
- 草稿、回收内容和隐藏信箱附件不公开。

## 官方参考

- [Supabase 的 Next.js SSR 客户端与会话刷新](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [GitHub 登录设置](https://supabase.com/docs/guides/auth/social-login/auth-github)
- [验证器动态码设置](https://supabase.com/docs/guides/auth/auth-mfa/totp)
- [数据库行级权限](https://supabase.com/docs/guides/database/postgres/row-level-security)
