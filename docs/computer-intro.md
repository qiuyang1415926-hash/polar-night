# 计算机入门——从设计一个自己的网站开始

> 以「星球的极夜」（blog.yangplanet.top）为样本，把一个真实网站拆开，顺着它认识计算机。
> 零基础可读。每个新词第一次出现时加粗并解释。文中代码大多取自本仓库。

---

## 目录

0. [一次访问背后发生了什么](#0-一次访问背后发生了什么)
1. [计算机：一台只认 0 和 1 的机器](#1-计算机一台只认-0-和-1-的机器)
2. [编程语言：人和机器之间的翻译](#2-编程语言人和机器之间的翻译)
3. [程序怎样运行](#3-程序怎样运行)
4. [操作系统：管理一切的程序](#4-操作系统管理一切的程序)
5. [网页三件套：HTML、CSS、JavaScript](#5-网页三件套htmlcssjavascript)
6. [框架：React 与 Next.js](#6-框架react-与-nextjs)
7. [前端与后端](#7-前端与后端)
8. [计算机网络](#8-计算机网络)
9. [服务器与云](#9-服务器与云)
10. [数据库与安全](#10-数据库与安全)
11. [Git 与部署](#11-git-与部署)
12. [工程质量：包、类型、测试](#12-工程质量包类型测试)
13. [多种语言如何协作](#13-多种语言如何协作)
14. [人工智能：从数字到「会写字」](#14-人工智能从数字到会写字)
15. [知识地图与术语表](#15-知识地图与术语表)

---

## 0. 一次访问背后发生了什么

在浏览器地址栏输入 `blog.yangplanet.top/writing`，按回车。不到一秒，页面出现。这一秒里：

```mermaid
flowchart LR
  A[你的浏览器] -->|1 问：域名对应哪台机器？| B[DNS]
  B -->|2 答：一个 IP 地址| A
  A -->|3 加密连接 + 请求页面| C[Vercel 边缘节点]
  C -->|4 取已生成的页面 / 运行代码| D[Next.js 程序]
  D -->|5 需要数据时查询| E[(Supabase 数据库)]
  E --> D --> C
  C -->|6 返回 HTML/CSS/JS| A
  A -->|7 解析、排版、绘制| F[屏幕上的页面]
```

这张图里的每个方框，都是本讲义的一章。网站只是入口；读完后你会知道每一步「为什么这样设计」。

| 步骤 | 涉及知识 | 章节 |
| --- | --- | --- |
| 浏览器把文字画到屏幕 | HTML/CSS/JS、渲染 | 5 |
| 域名 → IP | DNS | 8 |
| 加密传输 | TCP、TLS、HTTPS | 8 |
| 服务器生成页面 | Next.js、Node.js、服务器 | 6、7、9 |
| 读取文章 | 数据库、SQL | 10 |
| 代码如何上线 | Git、CI/CD | 11 |

---

## 1. 计算机：一台只认 0 和 1 的机器

### 1.1 为什么是二进制

计算机由数十亿个**晶体管**组成。晶体管是一个电控开关：通电 / 断电，只有两种状态。用 1 和 0 表示这两种状态，就是**二进制**。

- 一个 0 或 1 叫 **位（bit）**。
- 8 位叫 **字节（byte）**，能表示 2⁸ = 256 种情况。
- 1 KB ≈ 1000 字节，1 MB ≈ 100 万字节，1 GB ≈ 10 亿字节。

| 十进制 | 二进制 | 十六进制 |
| --- | --- | --- |
| 0 | 0000 0000 | 00 |
| 5 | 0000 0101 | 05 |
| 255 | 1111 1111 | FF |

**十六进制**（0–9、A–F）是二进制的简写：每 4 位正好对应 1 个十六进制数字。CSS 里的颜色 `#FFFFFF`（白）就是三个字节：红 255、绿 255、蓝 255。

### 1.2 一切都是数字

| 东西 | 如何变成数字 |
| --- | --- |
| 文字 | 每个字符一个编号（编码） |
| 颜色 | 红、绿、蓝三个 0–255 的数 |
| 图片 | 由像素组成，每个像素一个颜色 |
| 声音 | 每秒采样几万次空气振动的强度 |
| 程序 | 一串指令，每条指令也是数字 |

**文字编码**：**Unicode** 给世界上几乎所有字符一个编号，比如「星」是 U+661F。**UTF-8** 规定这个编号怎样存成字节：英文 1 字节，汉字通常 3 字节。

```
"星"  →  Unicode 编号 0x661F  →  UTF-8 字节 E6 98 9F
```

本站 `poetry/src/text.c` 写诗前的第一步，就是把 UTF-8 字节解码成字符编号——机器处理文字，本质是处理数字。

### 1.3 计算机的组成

```mermaid
flowchart LR
  CPU[CPU 处理器<br/>做计算] <--> RAM[内存 RAM<br/>快、断电即失]
  RAM <--> Disk[硬盘 SSD<br/>慢、永久保存]
  CPU <--> GPU[GPU 显卡<br/>大量并行计算]
  IO[键盘 / 屏幕 / 网卡] <--> CPU
```

| 部件 | 作用 | 类比 |
| --- | --- | --- |
| **CPU**（中央处理器） | 一条条执行指令：加法、比较、跳转 | 厨师 |
| **内存**（RAM） | 存正在用的数据，速度快，断电清空 | 操作台 |
| **硬盘**（SSD） | 长期保存文件，速度慢 | 冰箱 |
| **GPU**（图形处理器） | 成千上万个小核同时算简单题 | 一群帮厨 |
| **网卡** | 与其他计算机交换数据 | 送餐员 |

速度差距很大：CPU 读内存约 100 纳秒，读 SSD 约 100 微秒（慢 1000 倍），跨洋网络往返约 150 毫秒（再慢 1000 倍）。**后面很多设计（缓存、CDN、预加载）都是为了躲开慢的那一层。**

### 1.4 CPU 怎样工作

CPU 只会做极简单的事，但每秒做几十亿次。它反复执行一个循环：

```
取指令 → 解码（这条要做什么） → 执行 → 写回结果 → 下一条
```

一条 **机器指令** 可能是「把内存某处的数放进寄存器」「两个寄存器相加」「如果结果为 0，跳到某处」。**寄存器**是 CPU 内部极少量、极快的存储格子。

所有复杂软件——浏览器、数据库、AI——最终都被拆成这样的指令。

---

## 2. 编程语言：人和机器之间的翻译

### 2.1 从机器码到高级语言

直接写 0 和 1 太难，于是有了一层层抽象：

| 层级 | 例子 | 特点 |
| --- | --- | --- |
| 机器码 | `10110000 01100001` | CPU 直接执行，人几乎无法读写 |
| 汇编 | `mov al, 0x61` | 机器码的助记符，一条对一条 |
| 系统语言 | C、Rust | 接近硬件，快，需要自己管理内存 |
| 应用语言 | Java、Go、C# | 自动管理内存，适合大型服务 |
| 脚本语言 | Python、JavaScript | 写得快，生态丰富 |
| 声明式语言 | SQL、HTML、CSS | 描述「要什么」，不写「怎么做」 |

**抽象**：隐藏细节，只暴露需要的部分。你开车不需要懂发动机，写 Python 也不需要知道寄存器。

### 2.2 编译与解释

CPU 只懂机器码，所以高级语言必须被翻译。翻译有两种方式：

```mermaid
flowchart TB
  subgraph 编译
    S1[源代码 .c] --> C1[编译器] --> B1[可执行文件<br/>机器码] --> R1[直接运行]
  end
  subgraph 解释
    S2[源代码 .py] --> I2[解释器<br/>边读边执行] --> R2[运行]
  end
```

| | 编译型 | 解释型 |
| --- | --- | --- |
| 比喻 | 整本书译好再出版 | 同声传译 |
| 何时翻译 | 运行之前一次性 | 运行时逐句 |
| 速度 | 快 | 较慢 |
| 出错发现 | 编译时就能发现很多错误 | 运行到那一行才报错 |
| 代表 | C、C++、Rust、Go | Python、Ruby、早期 JavaScript |

现代语言常常混合：

- **JIT（即时编译）**：JavaScript 引擎 V8 先解释执行，发现某段代码被反复运行，就当场把它编译成机器码。兼得启动快和运行快。
- **字节码**：Java、Python 先编译成一种中间格式，再由**虚拟机**执行。
- **转译（transpile）**：把一种高级语言翻成另一种。TypeScript → JavaScript 就是转译。

本站两种都有：

```bash
# 编译：C 程序 → 机器码
cc -std=c11 -O2 poetry/src/*.c -o poetry/build/poetry

# 解释 / JIT：Node.js 直接运行 JavaScript
node scripts/check-content.mjs
```

### 2.3 本站用到的语言

打开仓库，你会发现一个「个人网站」里有 9 种语言：

| 语言 | 文件 | 在本站做什么 | 类型 |
| --- | --- | --- | --- |
| TypeScript / TSX | `src/**/*.ts(x)` | 页面、组件、接口——主体 | 带类型的 JS |
| JavaScript | `scripts/*.mjs` | 小工具脚本 | 解释 + JIT |
| CSS | `src/app/*.css` | 外观、动画 | 声明式样式 |
| HTML | 由 TSX 生成 | 页面结构 | 标记语言 |
| SQL | `supabase/migrations/*.sql` | 建表、权限 | 声明式查询 |
| C | `poetry/src/*.c` | 写诗模型 | 编译型 |
| Makefile | `poetry/Makefile` | 描述如何编译 C | 构建脚本 |
| JSON | `content/media.json` 等 | 数据交换 | 数据格式 |
| Markdown | `content/articles/*.md` | 文章，本讲义 | 轻量标记 |

### 2.4 怎样选语言

没有最好的语言，只有最合适的。

| 需求 | 常见选择 | 原因 |
| --- | --- | --- |
| 网页交互 | JavaScript / TypeScript | 浏览器只原生执行 JS（和 WebAssembly） |
| 网站后端 | TypeScript、Python、Go、Java | 生态、团队熟悉度 |
| 数据分析、AI | Python | 库最多（NumPy、PyTorch） |
| 操作系统、嵌入式 | C、Rust | 贴近硬件、无额外开销 |
| 高性能计算 | C++、CUDA | 速度 |
| iOS / Android | Swift / Kotlin | 平台官方 |
| 查数据 | SQL | 数据库的通用语言 |

本站选 TypeScript 全栈：前端、后端一种语言，类型检查减少错误。写诗模型选 C：为了贴近底层、看清每一步计算。

### 2.5 同一件事，不同语言

「把 1 到 100 相加」：

```c
// C：要声明类型，编译后运行
#include <stdio.h>
int main(void) {
    int sum = 0;
    for (int i = 1; i <= 100; i++) sum += i;
    printf("%d\n", sum);
    return 0;
}
```

```python
# Python：简洁，解释执行
print(sum(range(1, 101)))
```

```ts
// TypeScript：类型标注 + 函数式写法
const sum: number = Array.from({ length: 100 }, (_, i) => i + 1).reduce((a, b) => a + b, 0);
console.log(sum);
```

```sql
-- SQL：不写循环，只描述结果
select sum(n) from generate_series(1, 100) as n;
```

结果都是 5050。差别在于：你需要告诉机器多少细节。

---

## 3. 程序怎样运行

### 3.1 程序的基本元素

无论哪种语言，核心概念都相同：

| 概念 | 含义 | 例子 |
| --- | --- | --- |
| **变量** | 有名字的存储格子 | `let count = 0` |
| **类型** | 数据是什么种类 | 数字、字符串、布尔值 |
| **条件** | 根据情况走不同分支 | `if (kg === null) ...` |
| **循环** | 重复执行 | `for (...)` |
| **函数** | 打包好、可复用的一段逻辑 | `weightInput(data)` |
| **数据结构** | 组织数据的方式 | 数组、对象、表 |

本站真实例子——校验体重输入（`src/lib/fitness.ts`）：

```ts
export function weightInput(input: unknown) {
  const data = record(input);
  const day = typeof data.day === "string" ? data.day : "";
  if (!isDay(day)) throw new InputError("日期格式不正确。");   // 条件 + 报错
  const kg = number(data, "kg", "体重（kg）", 20, 300);          // 只接受 20–300
  return { day, kg: kg === null ? null : Math.round(kg * 100) / 100 };
}
```

### 3.2 算法与复杂度

**算法**：解决问题的明确步骤。写诗模型的抽样（`poetry/src/model.c`）：

```c
/* 把 [0,1) 按概率切成小段，随机扔一个点，落在哪段就选哪个字 */
double r = rng_uniform(rng);
double cumulative = 0.0;
for (int j = 0; j < count; j++) {
    cumulative += probs[j];
    if (r < cumulative) return j;
}
```

**时间复杂度**描述「数据变多时，耗时怎样增长」，用 **O(·)** 表示：

| 复杂度 | 含义 | 例子 |
| --- | --- | --- |
| O(1) | 与数据量无关 | 按编号取数组元素 |
| O(log n) | 数据翻倍，只多一步 | 二分查找、数据库索引 |
| O(n) | 线性增长 | 上面的抽样循环 |
| O(n²) | 平方增长 | 两两比较所有元素 |

数据库为 `started_at` 建**索引**（第 10 章），就是把 O(n) 的查找变成 O(log n)。

### 3.3 内存：栈与堆

程序运行时，内存分区使用：

| 区域 | 存什么 | 特点 |
| --- | --- | --- |
| **栈**（stack） | 函数的局部变量 | 自动分配、自动释放，快 |
| **堆**（heap） | 大小不定、长期存在的数据 | 需要管理 |

- C 语言：用 `malloc` 申请堆内存，用 `free` 归还。忘了归还叫**内存泄漏**，归还后再用叫**悬垂指针**——许多安全漏洞的来源。
- JavaScript、Python：**垃圾回收（GC）** 自动找出不再使用的数据并释放。方便，代价是偶尔的停顿。
- Rust：编译器在编译时检查所有权，既不需要 GC，也不怕泄漏。

### 3.4 同步与异步

网络请求要等上百毫秒。如果程序原地等，界面就会卡死。JavaScript 的方案是**事件循环**：发出请求后先去做别的，结果回来时再接着处理。

```mermaid
sequenceDiagram
  participant 代码
  participant 事件循环
  participant 网络
  代码->>网络: fetch("/poetry/lines.json")
  代码->>事件循环: 先去处理别的（点击、动画）
  网络-->>事件循环: 数据到了
  事件循环->>代码: 从 await 处继续
```

本站 `src/components/lab/poetry.tsx`：

```ts
async function write() {
  batch.current ??= fetch("/poetry/lines.json").then(r => r.json()); // 只下载一次
  const pool = (await batch.current).orders["2"];                      // await：等结果，但不卡界面
}
```

`async/await` 让异步代码读起来像顺序代码。

---

## 4. 操作系统：管理一切的程序

### 4.1 为什么需要操作系统

一台电脑上同时运行浏览器、编辑器、音乐。谁用 CPU？内存怎么分？文件存哪？**操作系统（OS）** 就是负责分配和隔离的「管家」。

```mermaid
flowchart TB
  App[应用程序<br/>浏览器 / VS Code / Node.js] --> SC[系统调用]
  SC --> K[内核 Kernel]
  K --> HW[硬件 CPU · 内存 · 硬盘 · 网卡]
```

| 职责 | 说明 |
| --- | --- |
| **进程管理** | 每个运行中的程序是一个进程，OS 轮流给它们分配 CPU 时间（每次几毫秒，快到像同时运行） |
| **内存管理** | 每个进程有自己的虚拟地址空间，互相看不见，一个崩溃不影响别人 |
| **文件系统** | 把硬盘上的字节组织成文件和文件夹 |
| **设备驱动** | 统一操作各种硬件 |
| **权限** | 谁能读写哪个文件 |

**内核**是 OS 的核心，拥有最高权限。普通程序要读文件、发网络包，都要通过**系统调用**请内核代办。

常见系统：macOS 与 Linux 同属 Unix 家族；Windows 另成一系；绝大多数服务器跑 Linux。

### 4.2 进程与线程

- **进程**：一个运行中的程序，拥有独立内存。运行 `npm run dev` 就启动了一个 Node.js 进程。
- **线程**：进程内的执行流，共享同一份内存。浏览器用多个线程分别负责解析、绘制、运行 JS。

### 4.3 终端与 Shell

**终端**是输入文字命令的窗口，**Shell**（如 zsh、bash）是解释这些命令的程序。

```bash
cd ~/Documents/personal-website   # 进入目录
ls                                # 列出文件
npm run dev                       # 启动开发服务器
cat package.json                  # 查看文件内容
```

图形界面适合浏览，命令行适合自动化：命令能写进脚本反复执行，这是第 11 章自动部署的基础。

### 4.4 文件、路径与环境变量

- **路径**：`/Users/.../personal-website/src/app/layout.tsx`，从根目录 `/` 一层层往下。
- **环境变量**：OS 给进程的一组「键=值」配置。本站把数据库地址放在 `.env.local`：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

为什么不写进代码？代码会公开到仓库；配置因环境（本机 / 线上）而不同。**代码与配置分离**是工程常识。`.env.local` 被写进 `.gitignore`，不会上传。

---

## 5. 网页三件套：HTML、CSS、JavaScript

浏览器只认三种东西，各管一件事：

| 语言 | 管什么 | 类比 |
| --- | --- | --- |
| **HTML** | 结构与内容 | 房子的骨架 |
| **CSS** | 外观 | 装修 |
| **JavaScript** | 行为、交互 | 水电 |

### 5.1 HTML：结构

HTML 用**标签**标出每段内容的身份：

```html
<!DOCTYPE html>
<html lang="zh">
  <head>
    <title>星球的极夜</title>
  </head>
  <body>
    <article>
      <h1>简单规则之后，世界开始生长</h1>
      <p>生命游戏没有传统意义上的玩家。</p>
      <a href="/writing">← 返回全部文字</a>
    </article>
  </body>
</html>
```

`<h1>` 是标题，`<p>` 是段落，`<a>` 是链接。用对标签叫**语义化**：读屏软件、搜索引擎靠它理解页面。

### 5.2 CSS：样式

CSS 由「**选择器** + 规则」组成：

```css
:root { --round: "Resource Han Rounded", sans-serif; }  /* 变量 */
body  { font-family: var(--round); background: #000; color: #fff; }
.poetry-line { font-size: 1.25rem; line-height: 1.8; }
@media (max-width: 640px) { .poetry-line { font-size: 1rem; } }  /* 小屏幕 */
```

- **CSS 变量**：本站所有文字统一用 `var(--round)` 圆体。
- **媒体查询**：屏幕窄时换一套规则，这叫**响应式设计**。
- **Tailwind CSS**：把常用规则做成短类名（`flex`、`p-4`），直接写在 HTML 上。

**字体分片**：中文字体有上万字，整包几十 MB。本站把圆体切成 `public/fonts/resource-rounded/400-0.woff2 … 400-58.woff2` 等几十片，浏览器只下载页面实际用到的字所在的那几片。

### 5.3 JavaScript：交互

```js
const button = document.querySelector("button");
button.addEventListener("click", () => {
  document.querySelector(".poetry-line").textContent = "新的一句";
});
```

浏览器把 HTML 解析成一棵树，叫 **DOM**（文档对象模型）。JS 通过修改 DOM 来改变页面。

### 5.4 浏览器怎样画出页面

```mermaid
flowchart LR
  H[HTML] --> DOM[DOM 树]
  C[CSS] --> CSSOM[样式树]
  DOM --> RT[渲染树]
  CSSOM --> RT
  RT --> L[布局<br/>算位置大小] --> P[绘制<br/>填像素] --> CP[合成<br/>图层叠加] --> S[屏幕]
  JS[JavaScript] -.修改.-> DOM
```

**性能要点**：改宽高会触发重新布局，代价高；只改 `transform`、`opacity` 只需重新合成，可交给 GPU，很便宜。本站相册封面的滚动入场动画就专门改成了「只动 transform/opacity」，以保持流畅（见提交记录 3c65123）。

---

## 6. 框架：React 与 Next.js

### 6.1 为什么需要框架

页面一复杂，手动改 DOM 就会失控：一个数据变了，要记得更新五处界面。**框架**提供一套约定和工具，把重复问题统一解决。

| 层次 | 名称 | 解决什么 |
| --- | --- | --- |
| **库**（library） | React | 你调用它：描述界面 |
| **框架**（framework） | Next.js | 它调用你：路由、渲染、构建、部署都按它的规则 |

### 6.2 React：界面 = 函数(数据)

React 的核心思想：**界面是数据的函数**。你只描述「数据是这样时，界面长这样」，数据变了 React 自动更新 DOM。

- **组件**：返回界面的函数，可以像积木一样组合。
- **JSX / TSX**：在 JS 里写类似 HTML 的语法。
- **状态（state）**：组件记住的、会变化的数据。

本站写诗组件（精简）：

```tsx
"use client";                                   // 这个组件在浏览器运行
import { useState } from "react";

export function Poetry() {
  const [line, setLine] = useState<string | null>(null);   // 状态
  async function write() {
    const data = await fetch("/poetry/lines.json").then(r => r.json());
    const pool = data.orders["2"];
    setLine(pool[Math.floor(Math.random() * pool.length)].text); // 改状态 → 界面自动刷新
  }
  return (
    <section>
      <p>{line ?? "……"}</p>
      <button onClick={write}>写一句</button>
    </section>
  );
}
```

### 6.3 Next.js：文件即路由

Next.js 在 React 之上加了：路由、服务端渲染、接口、构建优化。**文件夹结构就是网址结构**：

| 文件 | 网址 |
| --- | --- |
| `src/app/[lang]/page.tsx` | `/` |
| `src/app/[lang]/writing/page.tsx` | `/writing` |
| `src/app/[lang]/writing/[slug]/page.tsx` | `/writing/simple-rules` |
| `src/app/api/mailbox/route.ts` | `/api/mailbox`（接口） |

方括号 `[slug]` 是**动态段**：一个文件服务所有文章，`slug` 是网址里那段文字。

文章页（精简）：

```tsx
export default async function Article({ params }) {
  const { slug } = await params;
  const articles = await getPublishedArticles();       // 在服务器上读数据
  const article = articles.find(a => a.slug === slug);
  if (!article) notFound();                             // 404
  return <article><h1>{article.title}</h1><ArticleBody body={article.body} /></article>;
}
```

### 6.4 页面在哪里生成

同一个页面可以在不同时间、不同地点生成：

| 方式 | 何时生成 | 适合 | 本站 |
| --- | --- | --- | --- |
| **静态生成 SSG** | 构建时 | 内容少变 | 各栏目页，中英文各生成一份 |
| **服务端渲染 SSR** | 每次请求时 | 个性化、实时 | 后台 `/admin` |
| **客户端渲染 CSR** | 在浏览器里 | 强交互 | 写诗、生命游戏 |
| **增量缓存** | 首次生成后缓存一段时间 | 内容会更新 | 公开文章列表 |

Next.js 把组件分成两类：

| | 服务端组件（默认） | 客户端组件（`"use client"`） |
| --- | --- | --- |
| 在哪运行 | 服务器 | 浏览器 |
| 能做什么 | 读数据库、读文件 | 响应点击、使用状态 |
| 是否发给浏览器 | 只发结果 HTML | 连代码一起发 |

原则：能放服务器就放服务器，浏览器下载的 JS 越少，页面越快。

### 6.5 中英双语怎么做

`next.config.ts` 用**重写（rewrite）**规则：地址保持 `/writing`，按 cookie 悄悄取 `/zh/writing` 或 `/en/writing`：

```ts
const choices = [
  [[{ type: "cookie", key: "site-lang", value: "en" }], "en"],
  [[{ type: "cookie", key: "site-lang", value: "zh" }], "zh"],
  [[], "en"],                                  // 默认英文
];
```

**cookie**：服务器让浏览器保存的小段文字，之后每次请求都带上，用来记住语言、登录状态等。

---

## 7. 前端与后端

### 7.1 分工

```mermaid
flowchart LR
  subgraph 前端 · 浏览器
    UI[页面 · 按钮 · 表单]
  end
  subgraph 后端 · 服务器
    API[接口 API] --> Logic[校验 · 权限 · 业务逻辑]
  end
  subgraph 数据层
    DB[(数据库)]
    Store[(文件存储)]
  end
  UI -->|HTTP 请求 JSON| API
  API -->|JSON 响应| UI
  Logic --> DB
  Logic --> Store
```

| | 前端 | 后端 |
| --- | --- | --- |
| 运行在 | 用户的浏览器 | 服务器 |
| 关心 | 好看、好用、快 | 正确、安全、可靠 |
| 能否信任 | **不能**——用户可以随意修改 | 可以——代码在你手里 |
| 本站 | `src/components/` | `src/app/api/`、`src/lib/` |

**核心原则：永远不要信任前端传来的数据。** 前端的输入框限制只是体验，真正的校验必须在后端。

### 7.2 API 与 HTTP

**API**（应用程序接口）：程序之间约定好的对话方式。网站 API 一般基于 **HTTP**：

```http
PUT /api/admin/fitness/weights HTTP/1.1
Content-Type: application/json

{"day": "2026-12-01", "kg": 60.5}
```

| HTTP 方法 | 含义 | 本站例子 |
| --- | --- | --- |
| GET | 读取 | 打开文章 |
| POST | 新建 | 信箱发一条新留言 |
| PUT | 整体替换 | 保存当天体重 |
| PATCH | 部分修改 | 改文章标题 |
| DELETE | 删除 | 删除一条运动记录 |

响应带一个**状态码**：

| 状态码 | 含义 |
| --- | --- |
| 200 | 成功 |
| 301 / 308 | 永久搬家，去新地址 |
| 400 | 你发的数据有问题 |
| 401 | 没登录 |
| 403 | 登录了但没权限 |
| 404 | 不存在 |
| 500 | 服务器出错 |

**JSON** 是前后端交换数据的通用格式：

```json
{ "weight": { "day": "2026-12-01", "kg": 60.5 } }
```

### 7.3 一个真实接口的完整流程

`src/app/api/admin/fitness/weights/route.ts`：

```ts
export async function PUT(request: NextRequest) {
  try {
    checkOrigin(request);                         // 1. 请求来自本站吗（防跨站伪造）
    const { client } = await requireAdmin();      // 2. 是博主本人吗
    const { day, kg } = weightInput(await request.json()); // 3. 数据合法吗
    const { data, error } = await client
      .from("site_fitness_weights")
      .upsert({ day, kg }, { onConflict: "day" }) // 4. 写库：当天已有就覆盖
      .select("day,kg").single();
    if (error) databaseError(error.code);
    return json({ weight: toWeight(data), day }); // 5. 返回结果
  } catch (error) { return fail(error); }         // 任何一步失败 → 统一错误响应
}
```

**来源 → 身份 → 数据 → 存储 → 响应**，几乎所有后端接口都是这五步。

### 7.4 Proxy：请求的门卫

`src/proxy.ts` 在请求到达页面之前运行（Next.js 16 起叫 proxy，旧版叫 middleware）：

```ts
export async function proxy(request) {
  // 访问 /admin 等私有路径但没登录 → 跳去登录页
  if (ownerPath(request.nextUrl.pathname) && !loggedIn) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();       // 放行
}
```

---

## 8. 计算机网络

### 8.1 分层模型

网络通信太复杂，于是分层，每层只关心自己的事：

| 层 | 协议 | 解决什么 | 类比：寄信 |
| --- | --- | --- | --- |
| 应用层 | HTTP、DNS | 说什么内容 | 信的内容 |
| 安全层 | TLS | 防偷看、防篡改 | 密封信封 |
| 传输层 | TCP、UDP | 可靠送达、对应哪个程序 | 挂号、收件人 |
| 网络层 | IP | 跨网络找路 | 邮编地址 |
| 链路 / 物理层 | Wi-Fi、以太网、光纤 | 相邻设备间传比特 | 卡车、飞机 |

发送时每层加一个「信封」，接收时每层拆一个。

### 8.2 IP 与 DNS

- **IP 地址**：网络上每台机器的编号，如 `76.76.21.21`（IPv4），或更长的 IPv6。
- **域名**：人类好记的名字，如 `blog.yangplanet.top`。
- **DNS**：把域名翻译成 IP 的全球分布式「电话簿」。

```mermaid
flowchart LR
  B[浏览器] -->|blog.yangplanet.top?| R[本地 DNS 解析器]
  R -->|.top 归谁管?| Root[根服务器]
  R -->|yangplanet.top 归谁管?| TLD[.top 服务器]
  R -->|blog 是什么?| NS[NameSilo 名称服务器]
  NS -->|CNAME → Vercel 地址| R
  R -->|最终 IP| B
```

本站的 DNS 只加了一条记录（`docs/deployment.md`）：

| 类型 | 名称 | 指向 |
| --- | --- | --- |
| CNAME | blog | Vercel 分配的地址 |

| 记录类型 | 作用 |
| --- | --- |
| A | 域名 → IPv4 |
| AAAA | 域名 → IPv6 |
| CNAME | 域名 → 另一个域名（别名） |
| TXT | 任意文字，常用于验证所有权 |
| MX | 邮件服务器 |

用 CNAME 而不是 A 记录的好处：Vercel 换 IP 时你不用改任何东西。结果会被各级缓存，缓存时长叫 **TTL**——所以改 DNS 后要等它「传播」。

### 8.3 TCP：可靠传输

数据被切成**数据包**分别发送，可能丢失、乱序。**TCP** 负责：

1. **三次握手**建立连接：「能听到吗」「能，你呢」「能」。
2. 给每个包编号，接收方确认，没确认的重发。
3. 按编号重新排序，交给应用。

**UDP** 不保证送达，但更快，适合视频通话、游戏。新一代 HTTP/3 基于 UDP 上的 QUIC，自己实现可靠性，握手更少。

**端口**：一台机器上有很多程序，端口号区分交给谁。HTTP 默认 80，HTTPS 默认 443，本地开发服务器用 3000（`localhost:3000`）。

### 8.4 HTTPS 与 TLS

HTTP 是明文，路过的任何设备都能看到、修改。**HTTPS = HTTP + TLS 加密**。

TLS 的两个关键技术：

| 技术 | 原理 | 用途 |
| --- | --- | --- |
| **非对称加密** | 一对钥匙：公钥加密，只有私钥能解 | 安全地商量出一把临时密钥 |
| **对称加密** | 同一把钥匙加解密，速度快 | 加密后续所有数据 |
| **证书** | 权威机构签名证明「这个公钥确实属于这个域名」 | 防止有人冒充网站 |

Vercel 自动为 `blog.yangplanet.top` 申请和续期证书，所以地址栏有小锁。

### 8.5 CDN 与边缘

光在光纤里绕地球半圈也要约 100 毫秒。**CDN**（内容分发网络）在全球放很多副本节点，用户连最近的那个。

本站 `next.config.ts` 的注释写道：页面按语言提前生成，放在 Vercel 的边缘节点，「靠近访客，而不是每次都在大洋彼岸的服务器上现做」。

### 8.6 完整的一次请求

```mermaid
sequenceDiagram
  participant B as 浏览器
  participant D as DNS
  participant E as Vercel 边缘
  participant F as 函数（服务器代码）
  participant S as Supabase
  B->>D: blog.yangplanet.top 的 IP?
  D-->>B: IP
  B->>E: TCP 握手 + TLS 握手
  B->>E: GET /writing（带 cookie: site-lang=zh）
  E->>E: 重写为 /zh/writing，查缓存
  alt 缓存命中
    E-->>B: 直接返回 HTML
  else 未命中
    E->>F: 运行 Next.js
    F->>S: 查询已发布文章
    S-->>F: 数据
    F-->>E: HTML（并缓存）
    E-->>B: HTML
  end
  B->>E: 再请求 CSS、JS、字体、图片
```

---

## 9. 服务器与云

### 9.1 服务器是什么

**服务器**就是一台一直开着、联网、等待请求的计算机。它和你的电脑没有本质区别，只是通常没有屏幕，跑 Linux，放在机房。

「服务器」也指**服务器程序**：监听某个端口、收到请求就回应的程序。`npm run dev` 就在你的电脑上启动了一个服务器程序。

### 9.2 托管方式的演变

| 方式 | 你负责 | 平台负责 | 例子 |
| --- | --- | --- | --- |
| 自己的物理机 | 一切 | 无 | 家里的旧电脑 |
| 云虚拟机 IaaS | 系统、软件、程序 | 硬件、机房 | AWS EC2、阿里云 ECS |
| 容器 | 程序及其依赖 | 运行环境 | Docker、Kubernetes |
| 平台 PaaS / Serverless | 只写代码 | 服务器、扩容、证书 | **Vercel**、Cloudflare |
| 后端即服务 BaaS | 只写规则 | 数据库、登录、存储 | **Supabase**、Firebase |

- **虚拟机**：在一台物理机上用软件模拟出多台独立电脑。
- **容器**：比虚拟机更轻，共享内核，只打包程序和依赖。解决「在我电脑上能跑」的问题。
- **Serverless（无服务器）**：仍然有服务器，只是你看不见。代码平时不运行，有请求时才启动一个**函数**，按次计费。

本站的架构：

```mermaid
flowchart LR
  U[访客] --> V[Vercel<br/>托管 Next.js]
  V --> SB[Supabase<br/>Postgres 数据库 · 登录 · 文件]
  V --> IK[ImageKit<br/>图片处理与分发]
  N[NameSilo<br/>域名] -.DNS.-> V
  G[GitHub<br/>源代码] -.推送触发部署.-> V
```

个人网站不需要租一台服务器，几个免费套餐组合起来就够了。

### 9.3 构建（build）

开发时写的代码不能直接上线。`npm run build` 会：

1. 把 TypeScript 转成 JavaScript。
2. 把成百个文件**打包**成少量文件，删掉没用到的代码。
3. **压缩**：去空格、缩短变量名。
4. 提前生成静态页面。

开发模式（`npm run dev`）为改了立刻看到效果而优化；生产构建为用户访问快而优化。

注意：`NEXT_PUBLIC_` 开头的环境变量在构建时被写进发给浏览器的代码，所以改了必须重新构建，而且**绝不能放秘密**。

---

## 10. 数据库与安全

### 10.1 为什么需要数据库

文章可以放在 `content/articles/*.md` 文件里，但当你需要：

- 在手机后台随时发布，不改代码；
- 多人同时写入而不互相覆盖；
- 「按日期找最近 10 条运动记录」这样的快速查询；
- 精确控制谁能读、谁能写——

就需要**数据库**：专门存储、查询、保护数据的软件。

| 类型 | 数据形态 | 代表 | 适合 |
| --- | --- | --- | --- |
| **关系型** | 表格，行与列，表之间有关系 | PostgreSQL、MySQL、SQLite | 结构清晰的业务数据 |
| 文档型 | JSON 文档 | MongoDB | 结构多变 |
| 键值型 | 键 → 值 | Redis | 缓存、计数 |
| 向量数据库 | 高维向量 | pgvector | AI 语义搜索 |

本站用 Supabase 提供的 **PostgreSQL**。

### 10.2 表、行、列

运动记录表就像一张 Excel：

| id | started_at | activity | duration_min | kcal |
| --- | --- | --- | --- | --- |
| 3f2a… | 2026-11-30 07:10 | 跑步 | 32.5 | 310 |
| 8c1d… | 2026-12-01 18:40 | 游泳 | 45.0 | 420 |

- **主键**：唯一标识一行，不能重复（`id`）。
- **约束**：数据库层面的规则，坏数据根本写不进去。
- **索引**：额外的排序结构，让查询从「翻遍全表」变成「直接定位」。

### 10.3 SQL

**SQL** 是关系型数据库的语言。建表（`supabase/migrations/20261129_fitness.sql`，精简）：

```sql
create table public.site_fitness_workouts (
  id           uuid primary key default gen_random_uuid(),
  started_at   timestamptz not null,
  activity     text not null check (length(trim(activity)) between 1 and 40),
  duration_min numeric(6,1) not null check (duration_min > 0 and duration_min <= 1440),
  avg_hr       smallint check (avg_hr between 20 and 250)
);
create index on public.site_fitness_workouts (started_at desc);
```

增删改查（**CRUD**）：

```sql
insert into site_fitness_workouts (started_at, activity, duration_min) values (now(), '跑步', 30);
select activity, sum(duration_min) from site_fitness_workouts
  where started_at >= '2026-11-01' group by activity;            -- 本月每项运动总时长
update site_fitness_workouts set duration_min = 35 where id = '...';
delete from site_fitness_workouts where id = '...';
```

注意 `check (avg_hr between 20 and 250)`：后端 TypeScript 已经校验过，数据库再校验一次。**多层防御**——任何一层出错，下一层兜底。

### 10.4 事务与迁移

- **事务**：一组操作要么全部成功，要么全部撤销。迁移文件开头 `begin;` 结尾 `commit;` 就是一个事务，不会出现「建了一半」的状态。
- **迁移（migration）**：用带日期的 SQL 文件记录数据库结构的每一次变化（`20261022_…` 到 `20261202_…`）。按顺序执行，任何一台新数据库都能复现同样的结构。它就是数据库的版本历史。

### 10.5 行级安全 RLS

本站的浏览器代码直接持有一把**公开**的数据库钥匙。那为什么别人不能删光数据？因为 **RLS（行级安全）**：数据库对每一行检查「当前用户有没有权限」。

```sql
alter table site_fitness_workouts enable row level security;
create policy "admin manages workouts" on site_fitness_workouts
  for all to authenticated
  using (public.is_site_admin())           -- 读：必须是博主
  with check (public.is_site_admin());     -- 写：必须是博主

-- is_site_admin()：当前登录用户是否在管理员名单里
select exists (select 1 from site_admins where user_id = auth.uid());
```

于是：接口代码有 bug、甚至有人绕过网站直连数据库，没有权限的请求依然被拒。**权限放在离数据最近的地方。**

### 10.6 登录：证明「我是我」

| 概念 | 回答的问题 |
| --- | --- |
| **认证**（Authentication） | 你是谁？ |
| **授权**（Authorization） | 你能做什么？ |

本站博主登录支持两种方式，都不需要密码：

| 方式 | 原理 |
| --- | --- |
| **Passkey（指纹）** | 设备生成一对密钥，公钥交给网站，私钥锁在设备的安全芯片里。登录时网站出一道随机题，设备用私钥签名（指纹解锁私钥），网站用公钥验证。私钥从不离开设备，所以无法被钓鱼 |
| **动态码（TOTP）** | 网站和手机 App 共享一个密钥。双方都计算 `HMAC(密钥, 当前时间 ÷ 30 秒)` 取 6 位数字，结果一致即通过。每 30 秒一换 |

**哈希（hash）**：把任意数据压缩成固定长度「指纹」的单向函数，无法反推原文，原文改一个字指纹就完全不同。HMAC 是带密钥的哈希。密码存储、Git 提交编号、TLS 都依赖它。

登录成功后，服务器发一个签名过的**令牌**存进 cookie，之后的请求凭它证明身份（第 7.4 节的 proxy 就在检查它）。

---

## 11. Git 与部署

### 11.1 Git：代码的时光机

**版本控制**：记录文件的每一次修改，随时回到任意版本、看清谁改了什么。**Git** 是最流行的版本控制工具。

| 概念 | 含义 |
| --- | --- |
| **仓库** repository | 被 Git 管理的项目文件夹（含 `.git` 历史） |
| **提交** commit | 一张快照 + 说明，有唯一编号（哈希） |
| **分支** branch | 一条独立的开发线，`main` 是主线 |
| **远程** remote | 放在服务器上的仓库副本，如 GitHub |
| **推送** push / **拉取** pull | 上传 / 下载提交 |
| **合并** merge | 把一条分支的修改并入另一条 |

```bash
git status                       # 改了什么
git diff                         # 具体改了哪几行
git add src/components/lab/poetry.tsx
git commit -m "Add poetry to the curiosity lab"
git push                         # 推到 GitHub
git log --oneline                # 查看历史
```

本站的历史（`git log --oneline`）：

```
822114d Add poetry to the curiosity lab: a C character n-gram model ...
3c65123 Smoother album covers: compositor-only scroll-in animation ...
6b6a059 Albums take draft photos: upload straight into an album ...
```

好的提交说明写「做了什么、为什么」，半年后的你会感谢现在的你。

```mermaid
gitGraph
  commit id: "初始"
  commit id: "文章页"
  branch feature-poetry
  commit id: "C 模型"
  commit id: "网页组件"
  checkout main
  commit id: "修复样式"
  merge feature-poetry
  commit id: "上线"
```

### 11.2 CI/CD：推送即上线

**CI**（持续集成）：每次提交自动构建、检查。**CD**（持续部署）：通过后自动上线。

```mermaid
flowchart LR
  A[本机修改] --> B[npm run lint<br/>npm test<br/>npm run build]
  B --> C[git commit + push]
  C --> D[GitHub main 分支]
  D -->|Webhook 通知| E[Vercel 拉取代码]
  E --> F{构建成功?}
  F -->|是| G[新版本上线<br/>blog.yangplanet.top]
  F -->|否| H[保留旧版本<br/>继续服务]
```

**Webhook**：一个服务在某事件发生时主动通知另一个服务的 HTTP 请求。

关键设计：构建失败时，旧版本继续服务——网站永远不会因一次坏提交而挂掉。每个部署都保留，出问题可一键回滚。

### 11.3 代码和内容分开更新

| 改什么 | 怎么改 | 是否需要部署 |
| --- | --- | --- |
| 样式、功能 | 改代码 → push | 是 |
| 文章、照片、运动记录 | 网站后台 `/admin` | 否，写入数据库，刷新即见 |
| 写诗句库 | `npm run poetry:web` 重新生成 JSON → push | 是 |

把「常变的内容」放数据库、「少变的逻辑」放代码，是大多数网站的基本结构。

---

## 12. 工程质量：包、类型、测试

### 12.1 包管理

没人从零写一切。**包**是别人写好、可复用的代码；**包管理器** npm 负责下载和管理。

`package.json` 是项目的清单：

```json
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack",
    "test": "node --experimental-strip-types --test tests/*.test.mjs"
  },
  "dependencies": {
    "next": "16.4.6",
    "react": "19.3.0",
    "@supabase/supabase-js": "^2.118.0",
    "katex": "^0.19.0"
  }
}
```

- `dependencies`：运行时需要的包。`devDependencies`：只在开发时用（TypeScript、ESLint）。
- **版本号** `主.次.补丁`：`^2.118.0` 表示接受 2.x 中更新的版本，不接受 3.0（主版本变化可能不兼容）。这叫**语义化版本**。
- `package-lock.json`：锁定每个包的精确版本，保证所有机器装出来一模一样。
- `node_modules/`：下载下来的包，体积巨大，不提交到 Git，随时可用 `npm install` 重建。

### 12.2 类型系统

JavaScript 不检查类型，`"5" + 1` 得到 `"51"`。**TypeScript** 在 JS 上加类型标注，在运行前发现错误：

```ts
type Line = { text: string; copied: boolean };

function show(line: Line) { return line.text.toUpperCase(); }
show({ text: "星", copied: false });  // ✓
show({ txt: "星" });                  // ✗ 编辑器立刻标红：缺少 text
```

类型只在开发时存在。转成 JavaScript 时类型被擦掉——本站测试命令里的 `--experimental-strip-types` 就是让 Node.js 直接剥掉类型后运行。

| | 静态类型 | 动态类型 |
| --- | --- | --- |
| 何时检查 | 运行前 | 运行时 |
| 代表 | TypeScript、C、Rust、Java | JavaScript、Python |
| 优点 | 错误早发现，编辑器提示好 | 写起来快 |

### 12.3 测试与检查

| 工具 | 命令 | 检查什么 |
| --- | --- | --- |
| 类型检查 | `tsc` / 构建时 | 类型是否匹配 |
| **Lint** | `npm run lint` | 可疑写法、风格问题 |
| **单元测试** | `npm test` | 函数输出是否符合预期 |
| 内容检查 | `npm run content:check` | 文章字段、媒体文件是否齐全 |
| 构建 | `npm run build` | 整个项目能否生成 |

一个单元测试长这样：

```js
import { test } from "node:test";
import assert from "node:assert";
import { weightInput } from "../src/lib/fitness.ts";

test("体重保留两位小数", () => {
  assert.deepEqual(weightInput({ day: "2026-12-01", kg: 60.456 }), { day: "2026-12-01", kg: 60.46 });
});
test("拒绝不合理的体重", () => {
  assert.throws(() => weightInput({ day: "2026-12-01", kg: 999 }));
});
```

本站 `tests/` 有 19 个测试文件。测试的价值不在今天，而在三个月后你改了别处时，它告诉你有没有弄坏旧功能。

---

## 13. 多种语言如何协作

### 13.1 协作的关键：约定好的接口

不同语言不能直接调用彼此的变量，它们通过**共同理解的格式**交流：文件、JSON、HTTP、SQL。

本站的写诗功能横跨 5 种语言：

```mermaid
flowchart LR
  A[(数据库<br/>SQL)] -->|已发布文章| B[poetry-corpus.mjs<br/>JavaScript]
  B -->|corpus.txt<br/>纯文本| C[poetry<br/>C 程序]
  M[Makefile] -.编译.-> C
  C -->|lines.json<br/>JSON| D[public/poetry/]
  D -->|HTTP GET| E[poetry.tsx<br/>TypeScript + React]
  E -->|HTML + CSS| F[浏览器]
```

| 环节 | 语言 | 交接格式 |
| --- | --- | --- |
| 存文章 | SQL | 数据库表 |
| 导出语料 | JavaScript | UTF-8 文本文件 |
| 统计 + 生成 | C | JSON 文件 |
| 展示 | TypeScript / CSS | HTTP + JSON |

C 写的 JSON 和 TypeScript 读的 JSON，必须对上同一个结构：

```ts
type Batch = { characters: number; vocabulary: number; orders: Record<string, Line[]> };
```

这个类型就是两种语言之间的「合同」。

**设计决定**：句子由 C **事先批量生成**（每种 k 150 句），网页只是抽一句。好处是 Vercel 不需要编译 C、访客点按钮时零计算。代价是句子有限。这类「提前算 vs 现场算」的取舍在计算机里随处可见（缓存、静态生成、AI 预计算）。

### 13.2 其他常见协作方式

| 方式 | 原理 | 例子 |
| --- | --- | --- |
| 文件 / JSON | 一方写，一方读 | 本站 poetry |
| HTTP API | 网络请求 | 前端 ↔ 后端，网站 ↔ Supabase |
| 数据库 | 共享存储 | Python 分析脚本读网站数据 |
| **FFI** 外部函数接口 | 一种语言直接调用另一种编译好的函数 | Python 的 NumPy 内核是 C |
| **WebAssembly** | 把 C/Rust 编译成浏览器能跑的格式 | 浏览器里跑图像处理、甚至跑 poetry |
| 命令行 + 管道 | 一个程序的输出作为另一个的输入 | `cat corpus.txt \| ./poetry` |

一个规律：**上层用好写的语言（Python、TS）组织逻辑，底层用快的语言（C、C++、CUDA）做重计算。** AI 是最典型的例子。

---

## 14. 人工智能：从数字到「会写字」

### 14.1 从本站的写诗模型说起

`poetry/` 是一个**字级 n 元马尔可夫链**，只做三件事：

1. **数数**：前面是「光线」时，语料里后面跟过 斜 ×2、落 ×1、里 ×1。
2. **变概率**：斜 0.5，落 0.25，里 0.25。
3. **抽样**：按概率随机选一个，往后挪一格，重复。

```
k = 2   光线 → 斜(0.5) | 落(0.25) | 里(0.25)
```

用矩阵看：词表约 2600 个字，k = 1 时，所有「当前字 → 下一字」的概率排成一张 2600 × 2600 的**转移矩阵**。当前字用一个只有一位是 1 的向量（**one-hot**）表示，乘这个矩阵，就得到下一个字的概率分布。

**这已经是语言模型的核心任务：给定前文，预测下一个字的概率。** ChatGPT、Claude 做的是同一件事，只是做得好得多。

### 14.2 n-gram 的局限

| 问题 | 表现 |
| --- | --- |
| 看得太短 | 只看前 k 个字，写不出连贯的长句 |
| k 一大就照抄 | 前 4 个字在语料里只出现过一次，只能照原文接 |
| 不懂意思 | 「猫」和「狗」在它眼里毫无关系 |
| 存储爆炸 | k 每加 1，可能的组合乘以 2600 |

### 14.3 神经网络：从数数到学习

**神经网络**不再查表，而是用一个可调参数的函数来**近似**「前文 → 下一个字的概率」：

```
输入（前文的数字表示） → [ 矩阵乘法 → 非线性函数 ] × 很多层 → 每个字的概率
```

- **参数**：矩阵里的数字，一开始随机。
- **训练**：拿真实文本，让模型预测下一个字；猜错了，就计算每个参数该往哪个方向调一点（**梯度**），调一调（**梯度下降**）。重复几万亿次。
- **嵌入（embedding）**：每个字/词变成一个几千维的向量。训练之后，意思相近的词向量也相近——「猫」和「狗」终于有了关系。

### 14.4 Transformer 与大语言模型

2017 年的 **Transformer** 架构解决了「看得太短」：它的**注意力机制**让每个位置都能直接参考前文的所有位置，并自己学会该重点看哪里。

| | 本站 poetry | 大语言模型（LLM） |
| --- | --- | --- |
| 任务 | 预测下一个字 | 预测下一个 **token**（字或词的片段） |
| 方法 | 统计次数 | 神经网络（Transformer） |
| 上下文 | 1–4 个字 | 数十万 token |
| 参数 | 一张计数表 | 数十亿到上万亿个浮点数 |
| 训练数据 | 本站几篇文章 | 互联网规模的文本 |
| 「理解」 | 无 | 在向量空间里学到了词义、语法和大量知识的统计结构 |
| 运行 | 一台笔记本，毫秒级 | 数据中心的 GPU 集群 |
| 生成方式 | 按概率抽样，一个字一个字 | **相同** |

大语言模型的回答，也是一个 token 一个 token 抽出来的。所谓「温度」参数，就是调节抽样时概率分布的平滑程度：温度高更随机，温度低更保守——和 poetry 里 k 的取舍是同一类问题。

### 14.5 底层计算：为什么 AI 需要 GPU

神经网络的计算几乎全是**矩阵乘法**：

```
[1 × 4096] 的向量 × [4096 × 4096] 的矩阵 = 约 1600 万次乘加
```

一个大模型生成一个 token，要做几千亿次这样的乘加。关键在于：这些乘法**互不依赖，可以同时算**。

| | CPU | GPU |
| --- | --- | --- |
| 核心数 | 几个到几十个 | 上万个 |
| 每个核心 | 强大，擅长复杂逻辑与分支 | 简单，只擅长算术 |
| 擅长 | 一件复杂的事做得快 | 一万件简单的事同时做 |
| 类比 | 几位教授 | 一万名小学生 |

GPU 原本为游戏画面设计——每个像素的颜色也要同时计算——恰好适合 AI。之后还有专为矩阵运算设计的 **TPU** 等芯片。

**浮点数**：计算机表示小数的方式（类似科学计数法）。训练常用 16 位，推理常压缩到 8 位甚至 4 位（**量化**），以更少内存换取几乎不变的效果。

**语言协作再次出现**：研究者用 Python 写模型（PyTorch），PyTorch 把运算交给 C++ 内核，内核再调用 GPU 上用 CUDA 写的矩阵乘法程序。上层好写，底层飞快——正是第 13 章的规律。

### 14.6 训练与推理

| | 训练 | 推理 |
| --- | --- | --- |
| 做什么 | 调整参数 | 用固定参数生成回答 |
| 频率 | 一次（数周到数月） | 每次提问 |
| 成本 | 成千上万块 GPU | 每次请求一小部分 GPU 时间 |
| 本站对应 | `make` + 统计计数 | 点「写一句」 |

### 14.7 AI 与网站开发

AI 已经是开发流程的一部分：解释报错、生成代码、写测试、审查改动。用好它的前提，恰恰是本讲义的内容——你需要知道前端后端、数据库权限、部署流程，才能判断 AI 给的方案对不对、安不安全。

---

## 15. 知识地图与术语表

### 15.1 全书地图

```mermaid
flowchart TB
  HW[硬件<br/>晶体管 · CPU · 内存 · GPU] --> OS[操作系统<br/>进程 · 文件 · 权限]
  HW --> LANG[编程语言<br/>编译 · 解释 · 类型]
  OS --> RUN[程序运行<br/>内存 · 异步 · 算法]
  LANG --> RUN
  RUN --> WEB[网页<br/>HTML · CSS · JS]
  WEB --> FW[框架<br/>React · Next.js]
  FW --> FB[前后端<br/>API · HTTP · JSON]
  FB --> NET[网络<br/>DNS · TCP · TLS · CDN]
  FB --> DB[数据库<br/>SQL · RLS · 认证]
  NET --> CLOUD[服务器与云<br/>Serverless · 构建]
  DB --> CLOUD
  CLOUD --> GIT[Git 与部署<br/>CI/CD]
  RUN --> AI[人工智能<br/>概率 · 矩阵 · GPU]
```

### 15.2 学习路线建议

| 阶段 | 做什么 | 对应本站 |
| --- | --- | --- |
| 1 | 写一个纯 HTML + CSS 页面，用浏览器打开 | 理解第 5 章 |
| 2 | 加 JavaScript 交互（按钮、计数器） | `poetry.tsx` 的简化版 |
| 3 | 学 Git，推到 GitHub，用 Vercel 部署 | 第 11 章 |
| 4 | 用 React / Next.js 重写，加几个页面 | `src/app/` |
| 5 | 接数据库，做一个留言板 | 信箱 `mailbox` |
| 6 | 加登录与权限 | 第 10 章 RLS |
| 7 | 用 C 或 Python 写一个小模型，把结果接进网站 | `poetry/` |
| 8 | 读一门课：操作系统、网络、数据库、机器学习任选其一深入 | 全书 |

### 15.3 术语表

| 术语 | 一句话解释 |
| --- | --- |
| 位 / 字节 | 0 或 1 / 8 个位 |
| UTF-8 | 把 Unicode 字符存成字节的规则 |
| CPU / GPU | 通用处理器 / 并行计算处理器 |
| 编译 / 解释 | 运行前整体翻译 / 运行时逐句翻译 |
| JIT | 运行中把热点代码编译成机器码 |
| 进程 / 线程 | 运行中的程序 / 程序内的执行流 |
| 栈 / 堆 | 自动管理的内存 / 手动或 GC 管理的内存 |
| 事件循环 | JS 处理异步任务的调度机制 |
| DOM | 浏览器里的页面树 |
| 组件 | 可复用的界面单元 |
| 路由 | 网址 → 页面的对应关系 |
| SSG / SSR / CSR | 构建时 / 请求时 / 浏览器里生成页面 |
| API | 程序之间的约定接口 |
| HTTP / HTTPS | 网页传输协议 / 加密版 |
| JSON | 通用的数据交换格式 |
| IP / DNS | 机器地址 / 域名翻译系统 |
| TCP / UDP | 可靠传输 / 快速传输 |
| TLS / 证书 | 加密协议 / 身份证明 |
| CDN / 边缘 | 全球分布的就近副本 |
| Serverless | 按请求运行代码，无需管理服务器 |
| 环境变量 | 进程外部传入的配置 |
| 构建 / 打包 | 把源码处理成可上线文件 |
| SQL | 关系型数据库的查询语言 |
| 主键 / 索引 | 唯一标识 / 加速查询的结构 |
| 事务 | 全部成功或全部撤销的一组操作 |
| 迁移 | 数据库结构的版本记录 |
| RLS | 数据库按行检查权限 |
| 认证 / 授权 | 你是谁 / 你能做什么 |
| 哈希 | 单向、定长的数据指纹 |
| Passkey / TOTP | 公钥签名登录 / 时间动态码 |
| Git commit / branch | 一次快照 / 一条开发线 |
| CI/CD | 自动检查 / 自动上线 |
| 语义化版本 | 主.次.补丁 的版本号规则 |
| n-gram | 用前 n 个字统计下一个字 |
| 神经网络 / 参数 | 可学习的函数 / 其中的数字 |
| 嵌入 | 把词变成表示含义的向量 |
| Transformer / 注意力 | LLM 架构 / 让每个位置参考全部前文 |
| token | 模型处理文本的最小单位 |
| 训练 / 推理 | 调参数 / 用参数生成 |
| 量化 | 用更少位数存参数 |

---

> 计算机的每一层都在做同一件事：**把复杂藏在简单的接口后面**。晶体管藏在指令后面，指令藏在语言后面，服务器藏在 `git push` 后面，几千亿次乘法藏在一句回答后面。学计算机，就是学会在需要时揭开其中任意一层。
