# 网站部署与后续更新

部署目标：GitHub 私有仓库保存源代码，Vercel Hobby 托管 Next.js，Cloudflare Free 管理 DNS。网站目标地址为 `https://blog.yangplanet.top`。只把 `blog` 子域名绑定到本网站；主域名保留原有用途。DNS 接入与实际网站托管是两件事。

## 代码与内容如何更新

- 文章、照片、视频地址、资料、趣味栏目、音乐等日常内容：登录网站 → 我的空间 → 管理内容，发布后刷新网站即可，不需要推送代码。
- 页面样式或功能：在本机修改，运行 `npm run lint`、`npm test`、`npm run build`，再提交并推送到 GitHub 的 `main` 分支。Vercel 连接仓库后会自动创建部署；构建失败时原来的成功部署继续提供服务。
- 网站运行在云端，完成部署后不依赖这台电脑开机，也不依赖 `npm run dev`。

## Vercel 配置

项目类型选择 Next.js，根目录为仓库根目录，构建命令使用 `npm run build`，保留框架默认输出目录。Node.js 使用 22.x。

在 Vercel 项目 Settings → Environment Variables 单独配置以下变量，再部署或重新部署。值从本地根目录 `.env.local` 中取得，不写进仓库：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=自己的Supabase项目URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=自己的公开PublishableKey
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
NEXT_PUBLIC_AUTH_GITHUB_ENABLED=true
```

本项目不需要 Supabase `service_role`、secret key 或数据库密码。`.env.local`、`docs/.env.local`、`.next`、`node_modules` 和 `.vercel` 均不提交。公开 key 仍由 Supabase RLS 限制数据访问。

环境变量更改后需要重新构建，因为 `NEXT_PUBLIC_` 变量在构建时写入客户端代码。预览部署若要测试登录，也必须使用已登记的明确回调地址。

## 子域名与 Cloudflare

1. 先在 Vercel 项目 Domains 中添加自己的 `blog.yangplanet.top`，按该项目实际给出的 DNS 记录配置，不照抄别人的 IP 或 CNAME。
2. Cloudflare 免费 DNS 使用整个根域名作为区域。添加后选择 Free，核对导入的 A、AAAA、CNAME、MX、TXT 等记录，保留原有服务。
3. 在 NameSilo 切换为 Cloudflare 实际分配的两条名称服务器。此操作会把整个域名的权威 DNS 交给 Cloudflare，应在确认现有记录齐全后进行。
4. 只为网站配置 `blog` 的 CNAME。先使用 DNS only 完成 Vercel 验证与 HTTPS；如以后启用 Cloudflare 代理，应另行核对平台兼容性、缓存与证书配置。
5. 不把 `@` 或 `www` 自动指向网站，不添加主域名到子域名的跳转。

DNS 生效需要等待，最终以权威 DNS 查询、Vercel 域名状态、HTTPS 页面和登录回调的实际结果验收。

## 正式域名登录

在 Supabase Authentication → URL Configuration：

- Site URL 设置为 `https://blog.yangplanet.top`。
- Redirect URLs 添加 `https://blog.yangplanet.top/auth/callback`。
- 本地仍需调试时，保留 `http://localhost:3000/auth/callback` 和 `http://127.0.0.1:3000/auth/callback`。

GitHub OAuth App 的授权回调仍是 Supabase 提供的 `https://项目标识.supabase.co/auth/v1/callback`，不是网站自己的 `/auth/callback`。不要因为绑定域名而随意改错这个地址。Google 继续关闭。

上线后检查：首页公开访问、未登录访问会员栏目跳转登录、GitHub 登录返回同一正式域名、管理员后台上传与发布、普通用户不能管理网站。

## 免费套餐

使用 Vercel Hobby 和 Cloudflare Free，不开通 Pro 试用，不登记付款方式。免费服务有额度和使用条件；当前网站按个人非商业用途部署，后续若改变用途或遇到额度限制，应先核对平台规则再决定，不能默认升级付费。

## 官方参考

- [Vercel GitHub 自动部署](https://vercel.com/docs/git/vercel-for-github)
- [Vercel Hobby](https://vercel.com/docs/plans/hobby)
- [Cloudflare 名称服务器接入](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
- [Cloudflare 子域名记录](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-subdomain/)

## 本次接入准备状态（2026-10-23）

- GitHub 私有仓库：`qiuyang1415926-hash/polar-night`。
- 目标地址：`https://blog.yangplanet.top`。
- Cloudflare 区域已选 Free，已保留主域名及 www 的六条 A 记录（DNS only），补回 `_domainconnect` TXT，并添加 `blog` CNAME → `8f62d931046f05cd.vercel-dns-017.com`（DNS only）。原始记录见 `dns-before-cloudflare.json`。
- Cloudflare 分配的名称服务器：`julio.ns.cloudflare.com` 与 `pat.ns.cloudflare.com`。尚未在 NameSilo 切换；原名称服务器仍然有效。
- Vercel Hobby 项目已部署成功，地址为 `https://polar-night.vercel.app`；首页、GitHub 登录入口和匿名权限检查已通过。已配置四项公开环境变量，Google 继续关闭。
- GitHub App 仅连接 `polar-night` 一个仓库，`main` 推送自动部署。
- 已在 Vercel 添加 `blog.yangplanet.top` 并在 Supabase 保留两个本地回调、添加正式回调 `https://blog.yangplanet.top/auth/callback`。名称服务器切换、正式域名 HTTPS 与实际登录仍待完成。
