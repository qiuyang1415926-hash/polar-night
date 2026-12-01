/*
 * main.c —— 程序入口。从这里开始读。
 *
 * 这个程序做的事：
 *   1. 读入一个纯文本语料文件（你的文章）；
 *   2. 把文字变成一串"字的编号"；
 *   3. 统计"前面几个字 → 下一个字"出现了多少次，变成概率；
 *   4. 按概率一个字一个字地抽，拼出一句话。
 *
 * 两种用法：
 *   ./build/poetry 语料.txt [句数] [上下文长度] [随机种子]    在终端里打印几句
 *   ./build/poetry 语料.txt --json 输出.json                  批量生成，写给网站用
 */
#include <stdio.h>   /* printf、fprintf：往屏幕输出 */
#include <stdlib.h>  /* atoi：把字符串 "12" 变成整数 12 */
#include <string.h>  /* strcmp：比较两个字符串 */
#include <time.h>    /* time：取当前时间，用作随机种子 */

#include "file.h"
#include "text.h"
#include "random.h"
#include "model.h"
#include "batch.h"

/* 语料文件最多读多少字节。4 MB 足够放几百篇文章。 */
#define MAX_FILE_BYTES (4 * 1024 * 1024)

/*
 * 这两个大数组放在函数外面（"全局变量"），而不是放在 main 里面。
 * 函数里的局部变量放在"栈"上，栈一般只有几 MB，放几 MB 的数组会溢出崩溃。
 * 写在外面的变量在程序启动时就分配好，大小不受栈限制。
 * static 的意思是：只有本文件能看到它们。
 */
static char file_bytes[MAX_FILE_BYTES];
static Corpus corpus;

/* 函数要先声明再使用。print_usage 写在文件最后，这里先告诉编译器它长什么样。 */
static void print_usage(const char *program);

/*
 * argc：命令行一共有几个词（包括程序名自己）。
 * argv：这些词本身，argv[0] 是程序名，argv[1] 是第一个参数……
 * 例如  ./build/poetry data/corpus.txt 5 2
 *   argc = 4, argv[1] = "data/corpus.txt", argv[2] = "5", argv[3] = "2"
 */
int main(int argc, char *argv[])
{
    if (argc < 2) {
        print_usage(argv[0]);
        return 1;   /* 返回非 0 表示"出错了" */
    }

    /* ---- 第 1 步：把整个文件读进内存 ---- */
    const char *corpus_path = argv[1];
    int byte_count = read_file(corpus_path, file_bytes, MAX_FILE_BYTES);
    if (byte_count < 0) {
        fprintf(stderr, "读不了语料文件：%s\n", corpus_path);
        return 1;
    }

    /* ---- 第 2 步：把字节变成"字的编号"序列 ---- */
    /* &corpus 是 corpus 的地址。传地址，函数才能修改它，而且不用复制这个大结构体。 */
    corpus_load(&corpus, file_bytes, byte_count);
    printf("语料：%d 个字，其中不同的字 %d 个\n", corpus.length, corpus.vocab_size);
    if (corpus.length < 10) {
        fprintf(stderr, "语料太短了，至少需要几句话。\n");
        return 1;
    }

    /* ---- 网站模式：批量生成，写成 JSON ---- */
    if (argc >= 4 && strcmp(argv[2], "--json") == 0) {
        unsigned int seed = (unsigned int) time(NULL);
        return write_batch_json(&corpus, argv[3], seed) == 0 ? 0 : 1;
    }

    /* ---- 终端模式：读可选参数，没给就用默认值 ---- */
    int count = (argc >= 3) ? atoi(argv[2]) : 5;
    int order = (argc >= 4) ? atoi(argv[3]) : 2;
    unsigned int seed = (argc >= 5) ? (unsigned int) atoi(argv[4]) : (unsigned int) time(NULL);

    if (count < 1 || count > 100 || order < 1 || order > MAX_ORDER) {
        print_usage(argv[0]);
        return 1;
    }

    Rng rng;
    rng_seed(&rng, seed);
    printf("上下文长度 %d，随机种子 %u\n\n", order, seed);

    /* ---- 第 3、4 步：一句一句地生成并打印 ---- */
    int line[MAX_LINE];                 /* 一句话：字的编号 */
    char text[MAX_LINE * 4 + 1];        /* 同一句话：UTF-8 文字。一个字最多 4 字节，+1 放结尾的 '\0' */

    for (int i = 0; i < count; i++) {
        int length = generate_line(&corpus, order, &rng, line, MAX_LINE);
        ids_to_utf8(&corpus, line, length, text, sizeof text);

        printf("%2d. %s", i + 1, text);
        if (corpus_contains(&corpus, line, length)) {
            printf("    （原文里就有这句）");
        }
        printf("\n");
    }
    return 0;   /* 返回 0 表示"正常结束" */
}

static void print_usage(const char *program)
{
    fprintf(stderr,
            "用法：\n"
            "  %s 语料.txt [句数 1-100] [上下文长度 1-%d] [随机种子]\n"
            "  %s 语料.txt --json 输出.json\n",
            program, MAX_ORDER, program);
}
