# poetry

用网站上公开的文章当语料，由 C 程序统计"前几个字 → 下一个字"，再按概率一个字一个字地写出短句。网页「趣味」（`/research`）里的 poetry 区块点一下就给一句。

## 原理（字级 n 元马尔可夫链）

1. **文字变数字**：把 UTF-8 解码成字，每个不同的字一个编号（词表，约 2600 个字）。
2. **数数**：前面是某 k 个字时，语料里它们后面出现过哪些字、各几次。
3. **变概率**：每个次数除以总数。k = 1 时，所有这样的行拼起来就是 V×V 的"转移矩阵"，当前字的 one-hot 向量乘这个矩阵，就是下一个字的概率分布。矩阵太大而且几乎全是 0（稀疏），程序只现算需要的那一行。
4. **抽样**：在 [0,1) 里取随机数，按累积概率落在哪个字就选哪个，写到句号、问号或叹号为止。

k（上下文长度）越大越通顺，也越像原文照抄；k 越小越新奇，也越不通顺。

**能力边界**：它只是记住"哪个字后面常跟哪个字"，不懂意思，也不会押韵。它能拼出带你用词习惯的句子，常常不通，有时整句照抄原文（网页上会注明"这句原文里就有"）。网页上的句子是 C 程序**事先批量写好**的（每种 k 各 150 句），点按钮时只是从里面抽一句，不是在你点的那一刻计算的。

## 文件

```
poetry/
  Makefile          编译和运行的命令
  data/sample.txt   示例语料：网站自带的三篇示例文章（不是你写的），不联网也能跑
  data/corpus.txt   你的公开文章，由 npm run poetry:corpus 导出（不提交到 git）
  src/              全部 C 源码
    main.c          程序入口
    file.c/.h       读文件
    text.c/.h       UTF-8 解码、词表、Corpus 结构体
    random.c/.h     随机数
    model.c/.h      计数、概率、抽样、生成（核心）
    batch.c/.h      批量生成，写 JSON 给网站
```

## 编译和运行

在网站根目录：

```bash
npm run poetry:corpus          # 导出公开文章 → poetry/data/corpus.txt
cd poetry
make                           # 编译 → build/poetry
make sample                    # 用示例语料生成 5 句
./build/poetry data/corpus.txt              # 用你的文章生成 5 句
./build/poetry data/corpus.txt 10 3 42      # 10 句，看前 3 个字，随机种子 42（同一种子结果相同）
```

## 接到网站和部署

- `npm run poetry:web` 会编译并把每种 k 的 150 句写进 `public/poetry/lines.json`。
- 网页组件 `src/components/lab/poetry.tsx` 读这个文件，放在 `src/app/[lang]/research/page.tsx`。
- Vercel 不需要编译 C，只发布已经生成好的 `lines.json`。部署方式和网站其他改动一样：提交并推送到 `main`。

## 修改后怎样更新

```bash
npm run poetry:corpus     # 发了新文章时，重新导出语料
npm run poetry:web        # 改了 C 代码或语料后，重新生成句子（会自动重新编译）
npm test                  # 检查 lines.json 格式
git add poetry public/poetry && git commit -m "Update poetry lines" && git push
```

## 阅读顺序

1. `src/main.c`：从 `main` 开始，看整个流程和命令行参数。
2. `src/file.c`：`fopen` / `fread`，数组当缓冲区。
3. `src/text.h` → `src/text.c`：`struct` / `typedef`、指针 `->`、UTF-8 的位运算。
4. `src/random.c`：最短的一个文件，伪随机数。
5. `src/model.h` → `src/model.c`：计数 → 概率 → 抽样 → 生成，矩阵和概率都在这里。
6. `src/batch.c`：二维字符数组、`strcmp` / `strcpy`、写文件。
