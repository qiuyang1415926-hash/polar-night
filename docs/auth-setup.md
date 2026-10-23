# 邮箱与 GitHub 登录配置

当前本地项目与正式网站 `https://blog.yangplanet.top` 已连接 Supabase，并已启用 GitHub 登录；Google 保持关闭。配置位于项目根目录 `.env.local`，不是 `docs/.env.local`；正式部署的环境变量已在 Vercel 单独配置。下方说明用于复查配置或迁移部署，不要把配置值发到聊天或提交到 Git。未配置的部署会显示“登录暂未开放”。

## 当前实现

- 邮箱验证码登录：发送验证码、验证登录，首次验证自动创建账号，不需要密码。
- Google / GitHub OAuth：授权后通过 `/auth/callback` 交换 PKCE code。
- `/account`：服务端验证身份，未登录访客跳转到登录页。
- 退出当前设备、顶部登录状态，以及服务端会话刷新。
- 法语进度仍保存到浏览器，并支持手动导出与导入；**登录不等于云同步**。
- 已实现仅管理员可访问的 `/admin` 内容后台；普通登录用户不能编辑网站。详见 [外观与更新指南](appearance-and-updates.md)。
- 首页和信箱公开阅读；写作、影像、法语、趣味、资料、了解和每日随记需要登录。
- 登录用户可在“我的空间”编辑公开昵称与头像，在信箱用同一个发布框发送文字、图片或图文，也可撤回自己的留言。
- 信箱与会员读取权限迁移 `20261023_members_and_mailbox.sql` 已于 2026-10-23 在当前项目执行成功，三种发布方式与撤回后的图片权限均已实际验证。

## 一、在本地填写项目配置

准备好自己的 Supabase 项目后，在项目目录将 `.env.example` 复制为 `.env.local`，在本机编辑：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=填写你的项目URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=填写你的项目公开publishable key
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
NEXT_PUBLIC_AUTH_GITHUB_ENABLED=true
```

公开 publishable key 用于客户端访问；不要在这里放 `service_role` 或 secret key。`.env.local` 已被 Git 忽略；不需要把配置值发到聊天中。更改配置后重启开发服务器；正式部署时也需要填写环境变量并重新构建。

仅填写项目 URL 与公开 key 就能开启邮箱入口。Google 和 GitHub 需要分别完成下述提供方配置后再启用。

## 二、设置站点网址

在 Supabase 的 Authentication → URL Configuration：

- 当前正式 Site URL：`https://blog.yangplanet.top`
- 正式 Redirect URL：`https://blog.yangplanet.top/auth/callback`
- 本地 Redirect URL：`http://localhost:3000/auth/callback`
- 如果使用 `127.0.0.1` 预览，另外登记 `http://127.0.0.1:3000/auth/callback`。
- 线上部署后，把 Site URL 改为自己的正式域名，添加该域名的 `/auth/callback`。

开始登录和接收回调时应使用同一个域名。`localhost` 和 `127.0.0.1` 属于不同的 cookie 域；不要在一次授权流程中混用。

## 三、启用邮箱验证码

在 Authentication 的 Email 登录提供方中启用邮箱登录。如果希望新访客可注册，需要允许创建新用户。

网站使用**输入数字验证码**的方式。请在 Authentication → Email Templates 的 **Magic Link** 模板中，把邮件正文改为含 `{{ .Token }}` 的内容，例如：

```html
<h2>登录星球的极夜</h2>
<p>你的登录验证码是：</p>
<p><strong>{{ .Token }}</strong></p>
<p>如果这不是你本人发起的请求，可以忽略此邮件。</p>
```

首次注册的邮件模板（Confirm signup）也应包含 `{{ .Token }}`。页面支持 6–10 位数字验证码。不要只保留跳转链接，否则页面虽能发邮件，却没有可输入的验证码。

邮件发送方式、允许的收件人、发送频率与验证码有效期以项目实际配置为准。Supabase 默认邮件服务有收件人和发送额度限制；本地测试可先使用允许的邮箱。对公众开放邮箱登录前需要完成适合自己的邮件发送配置，本次没有接入额外服务或产生费用。

## 四、Google 登录（目前关闭）

1. 在 Google Cloud 的 OAuth 配置中创建 Web application 客户端，并设置应用名称、受众与测试用户等必要信息。
2. 将 Supabase Google 提供方设置页给出的回调地址（通常为 `https://项目标识.supabase.co/auth/v1/callback`）填为 Google 的 Authorized redirect URI。这里填的是 **Supabase 的回调地址**。
3. 把 Google Client ID 和 Client Secret 填在 **Supabase 控制台的 Google 提供方中**。不要放到网站的 `NEXT_PUBLIC_` 环境变量里。
4. 在本地把 `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`，重启开发服务器。

## 五、GitHub 登录

1. 在 GitHub Developer settings → OAuth Apps 创建 OAuth App。
2. Homepage URL 填当前站点地址；Authorization callback URL 填 Supabase GitHub 提供方页面给出的回调地址。
3. 将 Client ID 和 Client Secret 填到 Supabase 的 GitHub 登录提供方设置里，启用提供方。
4. 在本地把 `NEXT_PUBLIC_AUTH_GITHUB_ENABLED=true`，重启开发服务器。

客户端标志只控制网站入口；真正能否登录，仍取决于 Supabase 提供方设置。

## 六、配置后的验收

- 邮箱：发送验证码 → 收到邮件 → 输入验证码 → 到达 `/account`。
- 错误或过期验证码显示错误提示，不显示已登录。
- Google / GitHub：完成授权 → 返回 `/auth/callback` → 到达 `/account`。
- 取消授权或无效回调会回到登录页并提示重新尝试。
- 刷新账号页仍能确认身份，顶部出现“我的空间”。
- 退出后，直接访问 `/account` 会返回登录页。
- 用手机检查登录表单、回调与退出流程。

GitHub 登录和管理员内容流程已在本地项目验证；正式域名的已登录账号页与管理员后台也已正常加载。邮箱收件与验证码仍取决于项目邮件模板及发送配置，需用实际邮箱完成验证。

## 官方参考

- [Supabase 的 Next.js SSR 客户端与会话刷新](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [邮箱 OTP 与 Magic Link](https://supabase.com/docs/guides/auth/auth-email-passwordless)
- [邮件发送配置与默认限制](https://supabase.com/docs/guides/auth/auth-smtp)
- [Google 登录设置](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [GitHub 登录设置](https://supabase.com/docs/guides/auth/social-login/auth-github)
