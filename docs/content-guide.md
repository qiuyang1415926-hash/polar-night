## 当前推荐：后台上传与发布

- **照片**：`/admin` →「照片」→「上传照片」，可一次选择多张。浏览器自动生成最长边不超过 1920px、每张不超过 350 KB 的展示副本，电脑中的原图不变。支持 JPEG、PNG、WebP；每张原图不超过 40 MB。上传后是私人草稿，打开照片补充说明并发布后，才会出现在影像、日历和相册选择中。
- **数量与空间**：照片库分批读取，不受单次查询默认 1000 条的限制；前台每次展示 48 项，点击「加载更多影像」继续。后台可以查看照片、音乐、信箱附件的空间占用。Supabase 免费方案目前有 1 GB 文件存储，按每张 300 KB 估算约三千张，实际取决于图片大小及其他文件占用，不能保证无限上传。回收站仍保留文件和空间占用。请保存本地原图备份。
- **视频**：后台「视频」中填写 HTTPS 网址。MP4 / WebM 直链使用站内播放器；B 站、YouTube 等普通页面链接会在新窗口打开，不占本站存储空间。没有启用 R2 或新增付费存储。
- **写作与 Elaina’s space**：后台「文章」中写作，选择分类 `elaina's space` 会发布到对应空间。普通分类发布到写作。正文支持 Markdown、LaTeX 公式与配图；图片可从已发布照片库插入，或使用 HTTPS 的 JPEG / PNG / WebP 图片直链。
- **资料**：后台「资料」可发布外部网址，也可直接写图文正文；二者至少填写一个。有正文的资料会打开站内详情页，并可另附外部网址；纯链接资料直接跳转外站。支持导入 `.md` / `.txt` 正文、插图与预览。

正文示例（代码围栏中的内容可粘贴到编辑器）：

```markdown
## 一段笔记

**重点**、*斜体*、[参考链接](https://example.com/)。

行内公式：$E=mc^2$

$$
\int_0^1 x^2\,dx = \frac{1}{3}
$$

| 项目 | 说明 |
| --- | --- |
| 公式 | 支持 LaTeX 数学公式 |
```

图片可通过编辑器的「从照片库插入图片」添加，插入后可移动到任意段落。导入 Markdown 中的本地相对图片路径不会自动上传，请上传照片后替换图片地址。支持 Markdown 和数学公式，不执行原始 HTML 或完整 LaTeX 文档。

额度参考：[Supabase 免费方案](https://supabase.com/docs/guides/platform/billing-on-supabase)。

---

> 日常更新请优先使用 `/admin`：文章、照片、视频资料、Resources、空间身份介绍均可管理。视频在后台填写网址即可。详见 [后台使用指南](admin-guide.md)。

# 以后怎样添加文章、照片和视频

日常更新文章和照片，现在推荐使用 [私人管理后台](admin-guide.md)：登录后进入 `/admin`，保存草稿、预览并发布。只有管理员可以操作，普通登录用户没有编辑或上传权限。

以下文件方式仍适用于维护原来的示例内容、视频，以及离线编辑。不需要修改现有页面组件。

## 1. 写一篇文章

在终端进入项目目录，执行：

```bash
npm run new:article -- a-walk-in-autumn "秋日散步"
```

这会创建 `content/articles/a-walk-in-autumn.md`，并默认设为草稿。打开它，你会看到：

```markdown
---
title: 秋日散步
category: 生活随笔
date: 2026.10.22
excerpt: 在一条熟悉的路上，看见季节留下的新痕迹。
example: false
draft: false
---

第一段正文。

第二段正文。每段之间留一个空行。

## 午后的光线

小标题下面的正文。

> 一段想单独留下的话。

- 一个观察
- 另一个观察
```

- `title`：页面上显示的标题。
- `category`：例如“生活随笔”“摄影手记”“科研札记”。
- `date`：使用 `年.月.日`，列表会按日期从新到旧排序。
- `excerpt`：一两句摘要，显示在列表和首页精选中。
- `example: false`：表示自己的正式作品，不显示“示例文章”。
- `draft: true`：不在网站展示；准备好后改为 `false`。
- 英文文件名决定网址，例如 `/writing/a-walk-in-autumn`。

正文目前支持自然段、`##` / `###` 标题、`>` 引用和 `-` 列表。行内加粗、链接、图片和 HTML 暂未作为 Markdown 语法实现；请先使用上述格式。阅读时间会自动估算。首页文字精选会自动选取最新的已发布文章。

**编辑文章、增加或删除文件后，停止并重启 `npm run dev` 查看更新。** 内容在构建时读取，重启可避免模块缓存影响预览。

## 2. 添加照片

1. 打开项目里的 `public/uploads/` 文件夹，把照片复制进去。例如 `autumn-lake.jpg`。建议使用英文小写文件名，避免空格。
2. 打开 `content/media.json`。
3. 在 `photos` 列表中增加一个对象：

```json
{
  "src": "/uploads/autumn-lake.jpg",
  "title": "湖边的秋天",
  "english": "AUTUMN BY THE LAKE",
  "alt": "午后的湖面与岸边金黄色的树木",
  "note": "风把树影，推到更远的水面上。",
  "example": false
}
```

把它和其他照片对象用逗号分开，最后一项后不要加逗号。保存后画廊会按列表顺序展示，点击可查看大图。`alt` 是给无法看到图片的访客和读屏软件的具体画面描述。自己的照片可省略 `source`；使用别人的素材时可填写原始 HTTPS 来源链接。

建议先导出适合网页的 JPEG 或 WebP，例如长边 1600–2400 像素，并按观感压缩。无需把相机原始文件放进网站。

## 3. 添加视频

1. 在剪辑软件中导出兼容浏览器的 MP4（H.264 视频，若含音频则使用 AAC）。先用 1080p 和适中的码率即可。
2. 把文件复制到 `public/uploads/`，例如 `rainy-afternoon.mp4`。
3. 可另存一张封面图 `rainy-afternoon.jpg`。
4. 在 `content/media.json` 的 `videos` 列表添加：

```json
{
  "src": "/uploads/rainy-afternoon.mp4",
  "poster": "/uploads/rainy-afternoon.jpg",
  "title": "雨停之前",
  "description": "一个雨天的短片，记录窗边的光线与街道的声音。",
  "example": false
}
```

封面图 `poster` 是可选的。若有对白，建议添加 WebVTT 字幕文件，并加上 `"captions": "/uploads/rainy-afternoon.vtt"`。视频通过原生播放器展示，支持播放、暂停和全屏。

`public` 是网站公开目录：`public/uploads/a.mp4` 对应网址 `/uploads/a.mp4`。不要把不打算公开的文件放进去。此方案适合第一阶段的少量短片；长视频和大量素材以后再接对象存储或专门的媒体服务，目前无需购买或接入服务。

## 4. 检查与上线

```bash
npm run content:check
npm run lint
npm run build
npm run dev
```

第一条会检查文章字段、媒体路径及文件是否存在。打开 http://localhost:3000 ，查看文字、图片大图和视频播放。

本机保存文件只更新本机预览；网站部署后，需要把这些内容一起提交到代码仓库并重新部署，线上访客才会看到。文件方式的修改仍需重新部署；通过 `/admin` 发布的云端文章和照片会在下次访问或刷新时读取，无需重新部署。当前尚未配置线上部署。

## 5. 想调整其他内容时

- 栏目名称与介绍：`src/lib/content.ts`
- 首页介绍与短句：`src/app/page.tsx`
- 资源链接：`src/components/resource-list.tsx`
- 科研问题与论文入口：`src/app/research/page.tsx`
- 法语课程内容：`src/lib/french/curriculum.json`
- 法语中文课程名：`src/lib/french/data.ts`

你也可以把文章、照片或视频文件直接交给 Codex，说明标题、简介与展示顺序，由 Codex 放入以上目录并完成检查。


字体、日夜外观、音乐、随记、主题、首页图片、记忆地图与研究代码的更新方式见 [外观与更新指南](appearance-and-updates.md)。
