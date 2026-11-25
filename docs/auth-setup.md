# 博主登录配置

当前网站采用“公开浏览，仅博主登录”。不提供访客注册、邮箱验证码或 Google 登录。所有栏目、搜索、日历、音乐和公开信箱均无需登录；后台、草稿、回收站及编辑上传只对已登记博主开放。

## 博主如何登录

打开网站右上角“博主登录”，使用现有 GitHub 博主账号授权。回调会验证 `is_site_admin()`，只有 `site_admins` 中登记的账号才能进入管理页面。不是第一个注册的人，也不是任意同名邮箱；其他账号会退出当前网站会话并被拒绝。

已在 Supabase 关闭 Allow new users to sign up 和 Email provider，GitHub 保持开启，Google 关闭。已有访客账号未被删除；其旧会话也不能编辑、上传或发布信箱内容。

## 环境变量

本地配置在项目根目录 `.env.local`，不是 `docs/.env.local`。正式环境已在 Vercel 单独配置。

```dotenv
NEXT_PUBLIC_SUPABASE_URL=自己的项目URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=自己的公开PublishableKey
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
NEXT_PUBLIC_AUTH_GITHUB_ENABLED=true
```

不要把 service_role、secret key、数据库密码或 GitHub Client Secret 放进网站客户端或仓库。

## 正式域名与回调

Supabase Authentication → URL Configuration：

- Site URL：`https://blog.yangplanet.top`
- 正式回调：`https://blog.yangplanet.top/auth/callback`
- 保留本地回调：`http://localhost:3000/auth/callback`、`http://127.0.0.1:3000/auth/callback`

GitHub OAuth App 的回调仍是 Supabase 提供的 `https://项目标识.supabase.co/auth/v1/callback`。不要改为网站自己的回调。

## 数据库权限

在原有迁移之后执行 `supabase/migrations/20261023_public_site_owner_login.sql`。当前项目已于 2026-10-23 执行成功。它只让状态为 published 的内容公开读取，并将账号资料、信箱和附件写入收紧到博主；保留已有管理员、用户、文章、照片与文件，不删除内容。新项目必须按文件顺序完成迁移，不能只移除前端登录限制。

信箱保留公开阅读，由博主发布和管理。日常内容通过博主后台更新，无需推送代码。邮箱发信服务不再接入。

## 验收

- 无登录浏览写作、影像、法语、趣味、资料、了解与每日随记。
- 无登录可以搜索、查看日历和播放已发布音乐。
- 匿名访问后台跳转博主登录，管理和账号接口拒绝匿名请求。
- GitHub 博主账号授权后可进入后台；其他账号不能管理。
- 草稿、回收内容和隐藏信箱附件不公开。

## 官方参考

- [Supabase 的 Next.js SSR 客户端与会话刷新](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [GitHub 登录设置](https://supabase.com/docs/guides/auth/social-login/auth-github)
- [数据库行级权限](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 邮箱验证码登录（博主专用）

登录页除 GitHub 外，还可以用博主邮箱收一次性验证码登录。

1. **只认一个邮箱**：在 Vercel → Settings → Environment Variables 添加 `SITE_OWNER_EMAIL`（仅服务端变量，不要加 `NEXT_PUBLIC_` 前缀），值为博主邮箱；本地写在 `.env.local`。其他地址会被 `/api/auth/email-code` 直接拒绝，邮箱地址也不会出现在前端代码里。
2. **让邮件里出现验证码**：Supabase → Authentication → Email Templates → **Magic Link**，在正文中加入 `{{ .Token }}`，例如：`<p>你的登录验证码：<strong>{{ .Token }}</strong></p>`。邮件里的链接（`{{ .ConfirmationURL }}`）也可以保留，点链接同样能登录。
3. **账号要是同一个**：验证码登录使用 `shouldCreateUser: false`，不会新建账号。博主邮箱必须是 GitHub 博主账号已验证的邮箱（Supabase 会把同一邮箱的登录方式归到同一个用户）；登录后仍要通过 `is_site_admin` 检查。如果收不到验证码或提示账号不存在，到 Supabase → Authentication → Users 确认该用户的邮箱就是这个地址。
