/*
 * text.h —— 把文字变成数字。
 *
 * 计算机只认识数字。我们给语料里出现过的每个不同的字一个编号：
 *   第一个见到的字是 0 号，第二个不同的字是 1 号……
 * 所有不同的字合在一起叫"词表"（vocabulary）。
 * 整篇语料就变成一串编号，比如 "我看见光" → 0 1 2 3。
 *
 * 线性代数的视角：如果词表有 V 个字，第 i 号字可以看成一个 V 维向量，
 * 只有第 i 个位置是 1，其余都是 0，这叫 one-hot 向量。model.c 里会用到这个想法。
 */
#ifndef TEXT_H
#define TEXT_H

#define MAX_CHARS 400000   /* 语料最多多少个字 */
#define MAX_VOCAB 8000     /* 最多多少个不同的字 */

/*
 * struct 把几个相关的变量捆成一个整体；typedef 给它起个短名字，
 * 之后写 Corpus 就行，不用每次写 struct Corpus。
 */
typedef struct {
    int ids[MAX_CHARS];            /* 整篇语料：每个位置放一个字的编号 */
    int length;                    /* ids 里实际有几个字 */
    unsigned int vocab[MAX_VOCAB]; /* 编号 → 这个字的 Unicode 码点，比如 vocab[3] = 0x5149（"光"） */
    int vocab_size;                /* 词表里实际有几个字 */
} Corpus;

/* 把 UTF-8 字节解码成字，填进 corpus。超出上限的部分会被丢掉。 */
void corpus_load(Corpus *corpus, const char *bytes, int byte_count);

/* 这个字是不是一句话的结尾（。！？!? 或换行）。 */
int is_sentence_end(unsigned int code);

/* 把一串编号变回 UTF-8 文字，写进 out（最多 capacity 字节，含结尾 '\0'）。返回写了几个字节。 */
int ids_to_utf8(const Corpus *corpus, const int *ids, int count, char *out, int capacity);

#endif
