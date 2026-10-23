# 星球的极夜 · 个人数字空间

Next.js App Router + TypeScript + Tailwind CSS v4，黑白背景、圆润排版、可选日夜外观。首页、音乐和信箱可公开浏览；法语、写作、影像、趣味等会员栏目需要登录。

## 预览与检查

```bash
npm install
npm run dev
```

打开 http://localhost:3000 。按 Ctrl+C 停止。推荐 Node.js 22.18+，项目使用 Webpack 与 Tailwind 官方 PostCSS 插件。

```bash
npm run content:check
npm test
npm run lint
npm run build
npm start
```

`npm start` 预览已构建的生产版本，默认 3000 端口，请先关闭开发服务器。`npm test` 使用 Node 内置测试器与 TypeScript 类型剥离，需要 Node.js 22.18+。

## 现在有什么

- `/`：介绍、可编辑展示图、五个栏目入口、精选文章、音乐与日历小窗。
- `/writing` 与 `/writing/[slug]`：后台与本地 Markdown 文章，主题分类与三种浏览布局，草稿不公开。
- `/aesthetics`：混合照片/视频相册、时间排序、附注详情、自由圆盘与记忆地图。
- `/french`：改编自所提供 Gemini 文件的 25 课，含词汇、对话、选择/听力/填空/排序/自主跟读、发音与语法笔记、词语收藏、本机进度与备份导入导出。
- `/research`：可管理的趣味栏目、问题与想法、Conway 生命游戏，以及后台发布的代码与隔离 HTML 作品。
- `/resources`：可搜索与筛选的公开资料入口。
- `/admin`：管理员文章编辑、Markdown/TXT 导入、照片上传与说明、草稿预览、发布/撤回和可恢复的回收站。数据库与私有存储采用 RLS 限制写入。
- `/sign-in`、`/account`、`/auth/callback`：邮箱 OTP 与 Google/GitHub OAuth 代码、会话验证和退出；没有配置项目时明确显示未开放。

法语朗读使用设备的法语合成语音，没有调用付费语音或 AI 服务，不录音、不声称提供自动发音评分。学习记录只在浏览器保存，登录后也不会自动上传。

## 怎样添加内容

[文章、照片与视频添加指南](docs/content-guide.md)

```bash
npm run new:article -- my-first-note "我的第一篇随笔"
```

- 文章：`content/articles/*.md`，编辑后将 `draft: false`，重启开发服务预览。
- 媒体：复制到 `public/uploads/`，在 `content/media.json` 登记标题、路径和描述。
- `npm run content:check` 检查字段与媒体文件。

日常文章和照片可使用 [私人管理后台 `/admin`](docs/admin-guide.md)，仅已登记的管理员账号可以保存草稿、上传和发布。云端内容在刷新页面时读取，不需要重新部署。视频播放地址可在后台维护，视频文件和原有示例素材仍可通过文件维护。普通登录用户可以发表自己的信箱留言，不能编辑网站栏目内容。

## 怎样启用登录

[Supabase 登录配置说明](docs/auth-setup.md)

当前本地已连接 Supabase，GitHub 登录已启用，Google 保持关闭。根目录 `.env.local` 已忽略提交；新环境参考 `.env.example` 配置项目 URL 与 publishable key。邮箱验证码的收件依赖项目邮件模板及发送设置。不要填写 service_role/secret key。

实际邮箱送达、提供方授权和会话刷新仍需配置后验收。当前无项目状态与失败回调可本地验证。

## 主要结构

- `src/app/`：页面、元数据、回调处理。
- `src/components/`：共用组件，`french/` 为法语学习组件。
- `src/lib/articles.ts`：文章读取与校验；`src/lib/media.ts`：媒体类型。
- `src/lib/french/curriculum.json`：复用 Gemini 参考文件中的字面量课程数据；未执行参考应用代码。
- `src/lib/french/progress.ts`：本机进度与存档验证。
- `src/lib/supabase/` 与 `src/proxy.ts`：登录客户端、服务端客户端和会话刷新。
- `content/`：可编辑文章、图片与视频目录信息。
- `scripts/`：新建文章与内容检查。

## 素材说明

站名为“星球的极夜”。示例文章、照片、视频和研究选题均明确标注。Unsplash 示例照片和 MDN CC0 视频已放在本地，原始来源可在画廊查看。法语课程是学习笔记，仍需人工校订，完成课程不代表等级认证。未复用参考稿中的模拟账号、假云同步或规则式“AI 导师”。

### 网站内容后台

登录管理员账号后，从“我的空间 → 管理网站内容”进入 `/admin`。可管理文章（含 elaina's space）、照片、视频资料、Resources、空间身份介绍。个人介绍位于 `/about`；首页介绍有独立的编辑设置。视频支持编辑 MP4 / WebM 播放地址与说明，暂不支持直接上传本地视频文件。新栏目复用现有 Supabase 权限，不需要额外密钥或重复运行初始化 SQL。详见 [管理指南](docs/admin-guide.md)。

Aesthetics 支持相册集、混合照片 / 视频与按添加时间浏览。后台“相册集”可编辑相册说明、封面、收录与顺序；单项附注在点开影像时展示。详见 [相册使用指南](docs/admin-guide.md)。


字体、日夜外观、音乐、随记、主题、首页图片、记忆地图与研究代码的更新方式见 [外观与更新指南](docs/appearance-and-updates.md)。

## 部署与持续更新

[GitHub、Vercel 与 Cloudflare 部署说明](docs/deployment.md)。日常内容从网站后台发布；功能和样式修改通过私有 GitHub 仓库推送，由 Vercel 自动部署。
