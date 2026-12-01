/*
 * batch.c —— 批量生成，写 JSON。
 *
 * 写出的文件长这样（网站读它）：
 * {
 *   "characters": 69718, "vocabulary": 2664, "seed": 1764567890,
 *   "orders": {
 *     "1": [ {"text": "……", "copied": false}, ... ],
 *     "2": [ ... ],
 *     "3": [ ... ]
 *   }
 * }
 * copied 为 true 表示这句在语料里原样出现过，不是新拼出来的。
 */
#include <stdio.h>
#include <string.h>
#include "batch.h"
#include "model.h"
#include "random.h"

#define MIN_LINE 6                   /* 少于 6 个字的句子不要 */
#define TEXT_BYTES (MAX_LINE * 4 + 1)

/*
 * 二维数组：LINES_PER_ORDER 行，每行是一个能放下一句话的 char 数组。
 * kept[3] 就是第 4 句话的文字。
 */
static char kept[LINES_PER_ORDER][TEXT_BYTES];

static void write_json_string(FILE *out, const char *text);

int write_batch_json(const Corpus *corpus, const char *path, unsigned int seed)
{
    FILE *out = fopen(path, "w");   /* "w"：写入；文件已存在就覆盖 */
    if (out == NULL) {
        fprintf(stderr, "写不了文件：%s\n", path);
        return -1;
    }

    Rng rng;
    rng_seed(&rng, seed);

    fprintf(out, "{\n  \"characters\": %d,\n  \"vocabulary\": %d,\n  \"seed\": %u,\n  \"orders\": {\n",
            corpus->length, corpus->vocab_size, seed);

    for (int order = 1; order <= WEB_MAX_ORDER; order++) {
        int line[MAX_LINE];
        int kept_count = 0;
        int copied_count = 0;

        fprintf(out, "    \"%d\": [\n", order);

        /* 最多尝试 20 倍的次数，避免语料太小时永远凑不够 */
        for (int attempt = 0; attempt < LINES_PER_ORDER * 20 && kept_count < LINES_PER_ORDER; attempt++) {
            int length = generate_line(corpus, order, &rng, line, MAX_LINE);
            if (length < MIN_LINE || length >= MAX_LINE) continue;   /* 太短，或者写到上限都没结束 */

            char text[TEXT_BYTES];
            ids_to_utf8(corpus, line, length, text, TEXT_BYTES);

            /* 去重：和已经留下的每一句比较，strcmp 返回 0 表示两个字符串相同 */
            int duplicate = 0;
            for (int i = 0; i < kept_count; i++) {
                if (strcmp(kept[i], text) == 0) {
                    duplicate = 1;
                    break;
                }
            }
            if (duplicate) continue;

            strcpy(kept[kept_count], text);   /* 复制一份留着，下次去重用 */
            kept_count++;

            int copied = corpus_contains(corpus, line, length);
            copied_count += copied;

            /* JSON 里相邻两项之间要有逗号，最后一项后面不能有。所以从第 2 句起，在前面补逗号。 */
            if (kept_count > 1) fprintf(out, ",\n");
            fprintf(out, "      {\"text\": ");
            write_json_string(out, text);
            fprintf(out, ", \"copied\": %s}", copied ? "true" : "false");
        }
        fprintf(out, "\n    ]%s\n", order < WEB_MAX_ORDER ? "," : "");
        printf("上下文 %d 个字：生成 %d 句，其中 %d 句与原文完全相同\n", order, kept_count, copied_count);
    }

    fprintf(out, "  }\n}\n");
    fclose(out);
    printf("已写入 %s\n", path);
    return 0;
}

/* 把文字写成 JSON 字符串：两边加双引号，里面的 " 和 \ 前面加反斜杠。 */
static void write_json_string(FILE *out, const char *text)
{
    fputc('"', out);
    /* 指针 p 从第一个字节走到 '\0'。*p 取出它指向的那个字节。 */
    for (const char *p = text; *p != '\0'; p++) {
        if (*p == '"' || *p == '\\') fputc('\\', out);
        fputc(*p, out);
    }
    fputc('"', out);
}
