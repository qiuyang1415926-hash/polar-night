# 网站部署与后续更新

网站已上线：`https://blog.yangplanet.top`。GitHub 私有仓库保存源代码，Vercel Hobby 托管 Next.js，NameSilo 保留域名与 DNS 管理。只把 `blog` 子域名绑定到本网站；主域名保留原有用途。DNS 接入与实际网站托管是两件事。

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

## 子域名与 NameSilo DNS

当前选择保留 NameSilo 的 `ns1.dnsowl.com`、`ns2.dnsowl.com`、`ns3.dnsowl.com`，不切换到 Cloudflare。只新增以下记录，主域名和 `www` 原有记录不变：

| 类型 | 名称 | 目标 | TTL |
| --- | --- | --- | --- |
| CNAME | blog | 8f62d931046f05cd.vercel-dns-017.com | 3600 |

这是本 Vercel 项目实际分配的目标；换项目或平台提示更新时，重新核对 Vercel Domains 中的值。不要将目标改成浏览器页面链接。Vercel 中只关联 `blog.yangplanet.top` 到 Production，没有添加主域名跳转。

Cloudflare Free 区域虽然已准备，但没有更改 NameSilo 名称服务器，因此当前不负责这个域名的解析。暂时无需操作 Cloudflare，也无需购买 NameSilo 的付费 DNS、SSL 或托管套餐。迁移前的七条记录保存在 `dns-before-cloudflare.json`。

DNS 更新需要传播，最终以 NameSilo 权威 DNS 查询、Vercel 域名状态、HTTPS 页面和登录回调的实际结果验收。

## 在 VS Code 中修改与发布

1. 用 VS Code 打开当前项目，执行 `npm run dev` 在本机预览。
2. 修改完成后，在“源代码管理”检查更改并提交。
3. 点击“同步更改 / 推送”，将 `main` 更新到自己的私有仓库。
4. Vercel 自动构建部署；在项目的 Deployments 页面查看结果。无需在 Cloudflare 或 NameSilo 重新上传代码。

## 正式域名登录

在 Supabase Authentication → URL Configuration：

- Site URL 设置为 `https://blog.yangplanet.top`。
- Redirect URLs 添加 `https://blog.yangplanet.top/auth/callback`。
- 本地仍需调试时，保留 `http://localhost:3000/auth/callback` 和 `http://127.0.0.1:3000/auth/callback`。

GitHub OAuth App 的授权回调仍是 Supabase 提供的 `https://项目标识.supabase.co/auth/v1/callback`，不是网站自己的 `/auth/callback`。不要因为绑定域名而随意改错这个地址。Google 继续关闭。

上线后检查：首页公开访问、未登录访问会员栏目跳转登录、GitHub 登录返回同一正式域名、管理员后台上传与发布、普通用户不能管理网站。

## 免费套餐

使用 Vercel Hobby，未开通 Pro 试用或登记付款方式。域名续费仍按原有 NameSilo 购买安排，Cloudflare Free 区域未启用解析。免费服务有额度和使用条件；当前网站按个人非商业用途部署，后续若改变用途或遇到额度限制，应先核对平台规则再决定，不能默认升级付费。

## 官方参考

- [Vercel GitHub 自动部署](https://vercel.com/docs/git/vercel-for-github)
- [Vercel Hobby](https://vercel.com/docs/plans/hobby)
- [Cloudflare 名称服务器接入](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
- [Cloudflare 子域名记录](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-subdomain/)

## 本次接入状态（2026-10-23）

- GitHub 私有仓库：`qiuyang1415926-hash/polar-night`。
- 正式地址：`https://blog.yangplanet.top`，HTTPS 已生效，Vercel 显示 Valid Configuration。
- Cloudflare 区域已选 Free，已保留主域名及 www 的六条 A 记录（DNS only），补回 `_domainconnect` TXT，并添加 `blog` CNAME → `8f62d931046f05cd.vercel-dns-017.com`（DNS only）。原始记录见 `dns-before-cloudflare.json`。
- Cloudflare 分配的名称服务器：`julio.ns.cloudflare.com` 与 `pat.ns.cloudflare.com`。用户选择暂不切换，已关闭未提交的编辑；原名称服务器继续有效。
- Vercel Hobby 项目已部署成功，地址为 `https://polar-night.vercel.app`；首页、GitHub 登录入口和匿名权限检查已通过。已配置四项公开环境变量，Google 继续关闭。
- GitHub App 仅连接 `polar-night` 一个仓库，`main` 推送自动部署。
- 已在 Vercel 添加 `blog.yangplanet.top` 并在 Supabase 保留两个本地回调、添加正式回调 `https://blog.yangplanet.top/auth/callback`。已将 Supabase Site URL 设为正式子域名。
- 正式站首页与登录页返回 200；匿名访问写作栏目跳转登录，匿名访问后台接口返回 401。浏览器已确认正式域名账号页的管理员入口与 `/admin` 各栏目正常加载；没有为验收发布测试内容。邮箱验证码收件仍需用实际邮箱验证。
- NameSilo 已保存 `blog` 的上述 CNAME；原来的七条记录与三个名称服务器均保留。
