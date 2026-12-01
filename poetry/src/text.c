/*
 * text.c —— UTF-8 解码、建词表、编号变回文字。
 *
 * 关于 UTF-8：文件里存的是字节（0~255）。英文字母 1 个字节，
 * 常见汉字 3 个字节。比如"光"是 E5 85 89 这三个字节。
 * 第一个字节的开头几位告诉我们这个字一共占几个字节：
 *   0xxxxxxx                    → 1 字节（ASCII）
 *   110xxxxx 10xxxxxx           → 2 字节
 *   1110xxxx 10xxxxxx 10xxxxxx  → 3 字节（大部分汉字）
 *   11110xxx 10xxxxxx ×3        → 4 字节（emoji 等）
 * 把所有 x 拼起来，就是这个字的 Unicode 码点。
 */
#include "text.h"

/* static 函数只在本文件里用，外面看不到。 */
static unsigned int decode_utf8(const unsigned char *s, int n, int *pos);
static int encode_utf8(unsigned int code, char *out);
static int find_or_add(Corpus *corpus, unsigned int code);

void corpus_load(Corpus *corpus, const char *bytes, int byte_count)
{
    /* 用 -> 访问"指针指向的结构体"的成员。corpus->length 等于 (*corpus).length。 */
    corpus->length = 0;
    corpus->vocab_size = 0;

    /* 当作无符号字节来读，这样 0xE5 是 229，而不是负数。 */
    const unsigned char *s = (const unsigned char *) bytes;
    int pos = 0;                  /* 当前读到第几个字节 */
    unsigned int previous = '\n'; /* 上一个保留下来的字 */

    while (pos < byte_count && corpus->length < MAX_CHARS) {
        /* 把 pos 的地址传进去，decode_utf8 读完一个字会把 pos 往后挪 */
        unsigned int code = decode_utf8(s, byte_count, &pos);

        if (code == 0 || code == '\r' || code == 0xFEFF) continue; /* 坏字节、Windows 换行的 \r、文件头标记：跳过 */
        if (code == '\n' && previous == '\n') continue;            /* 连续空行只留一个换行 */

        int id = find_or_add(corpus, code);
        if (id < 0) continue;     /* 词表满了：这个字丢掉 */

        corpus->ids[corpus->length] = id;
        corpus->length++;
        previous = code;
    }
}

int is_sentence_end(unsigned int code)
{
    /* 0x3002 是"。"，0xFF01 是"！"，0xFF1F 是"？"。单引号里的英文符号就是它们的 ASCII 值。 */
    return code == '\n' || code == 0x3002 || code == 0xFF01 || code == 0xFF1F || code == '!' || code == '?';
}

int ids_to_utf8(const Corpus *corpus, const int *ids, int count, char *out, int capacity)
{
    int written = 0;
    for (int i = 0; i < count; i++) {
        char bytes[4];
        int n = encode_utf8(corpus->vocab[ids[i]], bytes);
        if (written + n + 1 > capacity) break;   /* 留一个位置给 '\0' */
        for (int j = 0; j < n; j++) {
            out[written] = bytes[j];
            written++;
        }
    }
    out[written] = '\0';
    return written;
}

/* ---------------- 以下是本文件内部用的小函数 ---------------- */

/* 在词表里找这个字；找不到就加到词表末尾。返回它的编号；词表满了返回 -1。 */
static int find_or_add(Corpus *corpus, unsigned int code)
{
    /* 从头到尾一个个比较。几千个字时足够快；以后可以换成"哈希表"来加速。 */
    for (int i = 0; i < corpus->vocab_size; i++) {
        if (corpus->vocab[i] == code) return i;
    }
    if (corpus->vocab_size >= MAX_VOCAB) return -1;
    corpus->vocab[corpus->vocab_size] = code;
    corpus->vocab_size++;
    return corpus->vocab_size - 1;
}

/* 从 s[*pos] 开始解码一个字，返回码点，并把 *pos 移到下一个字。坏字节返回 0。 */
static unsigned int decode_utf8(const unsigned char *s, int n, int *pos)
{
    unsigned int first = s[*pos];
    unsigned int code;
    int extra;   /* 后面还跟着几个 10xxxxxx 字节 */

    /* & 是"按位与"：first & 0x1F 只保留最低 5 位。 */
    if (first < 0x80)      { code = first;        extra = 0; }
    else if (first >= 0xF0) { code = first & 0x07; extra = 3; }
    else if (first >= 0xE0) { code = first & 0x0F; extra = 2; }
    else if (first >= 0xC0) { code = first & 0x1F; extra = 1; }
    else { *pos += 1; return 0; }   /* 10xxxxxx 不该出现在开头 */

    *pos += 1;
    for (int i = 0; i < extra; i++) {
        if (*pos >= n || (s[*pos] & 0xC0) != 0x80) return 0;
        /* << 6 是左移 6 位，给新来的 6 位腾地方；| 是"按位或"，把它们拼上。 */
        code = (code << 6) | (s[*pos] & 0x3F);
        *pos += 1;
    }
    return code;
}

/* 把码点编码成 UTF-8，写进 out，返回用了几个字节。就是上面解码的反过程。 */
static int encode_utf8(unsigned int code, char *out)
{
    if (code < 0x80) {
        out[0] = (char) code;
        return 1;
    }
    if (code < 0x800) {
        out[0] = (char) (0xC0 | (code >> 6));
        out[1] = (char) (0x80 | (code & 0x3F));
        return 2;
    }
    if (code < 0x10000) {
        out[0] = (char) (0xE0 | (code >> 12));
        out[1] = (char) (0x80 | ((code >> 6) & 0x3F));
        out[2] = (char) (0x80 | (code & 0x3F));
        return 3;
    }
    out[0] = (char) (0xF0 | (code >> 18));
    out[1] = (char) (0x80 | ((code >> 12) & 0x3F));
    out[2] = (char) (0x80 | ((code >> 6) & 0x3F));
    out[3] = (char) (0x80 | (code & 0x3F));
    return 4;
}
