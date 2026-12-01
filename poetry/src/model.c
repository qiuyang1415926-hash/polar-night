/*
 * model.c —— 统计、概率、抽样、生成。
 *
 * 【和矩阵的关系】先看最简单的 k = 1：只看前一个字。
 * 词表有 V 个字，就可以画一张 V × V 的表 C（计数矩阵）：
 *     C[i][j] = 语料里"i 号字后面紧跟 j 号字"出现了几次。
 * 把第 i 行每个数除以这一行的总和，这一行就变成一个"概率分布"（加起来等于 1），
 * 整张表叫"转移矩阵" P。"前一个字是 i 时，下一个字的概率"就是 P 的第 i 行。
 * 用 one-hot 向量 e_i（第 i 位是 1，其余是 0）写出来：  下一个字的分布 = e_i × P。
 *
 * 我们的词表有两千多个字，V × V 是几百万个格子，而且几乎全是 0（"稀疏矩阵"）。
 * 所以程序不把整张表存下来，而是每次只现算需要的那一行：扫一遍语料，数一数。
 * k = 2、3 时道理一样，只是"行"由前 k 个字一起决定。
 */
#include "model.h"

/* 每次算概率都要用的计数数组。很大，所以放在函数外面。 */
static int counts[MAX_VOCAB];

int next_char_distribution(const Corpus *corpus, const int *context, int k, double *probs)
{
    int V = corpus->vocab_size;

    /* 1. 计数清零 */
    for (int j = 0; j < V; j++) {
        counts[j] = 0;
    }

    /* 2. 扫描语料：位置 i 开始的 k 个字如果和 context 完全一样，就记下第 i+k 个字 */
    int total = 0;
    for (int i = 0; i + k < corpus->length; i++) {
        int same = 1;
        for (int t = 0; t < k; t++) {
            if (corpus->ids[i + t] != context[t]) {
                same = 0;
                break;
            }
        }
        if (same) {
            counts[corpus->ids[i + k]]++;
            total++;
        }
    }

    /* 3. 归一化：每个次数除以总数，得到概率。这就是转移矩阵的一行。 */
    for (int j = 0; j < V; j++) {
        probs[j] = (total > 0) ? (double) counts[j] / total : 0.0;
    }
    return total;
}

int sample_index(const double *probs, int count, Rng *rng)
{
    /*
     * 想象把 [0, 1) 这段线按概率切成很多小段：0 号字占 probs[0] 那么长，1 号字接着占 probs[1]……
     * 随便扔一个点 r，落在哪一段就选哪个字。概率越大，段越长，越容易被选中。
     * 实现方法：从左往右累加（"累积分布"），第一次超过 r 的位置就是答案。
     */
    double r = rng_uniform(rng);
    double cumulative = 0.0;
    int last = 0;
    for (int j = 0; j < count; j++) {
        if (probs[j] <= 0.0) continue;
        cumulative += probs[j];
        last = j;
        if (r < cumulative) return j;
    }
    return last;   /* 小数相加有误差，万一没返回，就选最后一个可能的字 */
}

/* 随机挑一个句子开头，把它的前 order 个字放进 line。返回放了几个字（失败返回 0）。 */
static int pick_start(const Corpus *corpus, int order, Rng *rng, int *line)
{
    for (int attempt = 0; attempt < 1000; attempt++) {
        int p = rng_below(rng, corpus->length);

        /* 往前退，直到句首：前一个字是句号、问号、换行等 */
        while (p > 0 && !is_sentence_end(corpus->vocab[corpus->ids[p - 1]])) {
            p--;
        }
        /* 跳过句首的空格和不该打头的标点：， 、 ； ： ” ’ ） — */
        while (p < corpus->length) {
            unsigned int code = corpus->vocab[corpus->ids[p]];
            if (code != ' ' && code != 0xFF0C && code != 0x3001 && code != 0xFF1B && code != 0xFF1A &&
                code != 0x201D && code != 0x2019 && code != 0xFF09 && code != 0x2014) break;
            p++;
        }
        if (p + order >= corpus->length) continue;

        /* 开头这 order 个字里不能已经有句末标点 */
        int ok = 1;
        for (int t = 0; t < order; t++) {
            if (is_sentence_end(corpus->vocab[corpus->ids[p + t]])) ok = 0;
        }
        if (!ok) continue;

        for (int t = 0; t < order; t++) {
            line[t] = corpus->ids[p + t];
        }
        return order;
    }
    return 0;
}

int generate_line(const Corpus *corpus, int order, Rng *rng, int *line, int max_len)
{
    static double probs[MAX_VOCAB];   /* 下一个字的概率分布（一个 V 维向量） */

    int length = pick_start(corpus, order, rng, line);
    if (length == 0) return 0;

    while (length < max_len) {
        /*
         * 上下文 = 这句话最后 k 个字。line + length - k 是指针运算：
         * 指向 line 数组里第 (length - k) 个元素，从那里开始的 k 个数就是上下文。
         * 万一这 k 个字后面在语料里没有跟过任何字（比如在全文最末尾），就少看一个字再试（"回退"）。
         */
        int k = order;
        int total = 0;
        while (k > 0) {
            total = next_char_distribution(corpus, line + length - k, k, probs);
            if (total > 0) break;
            k--;
        }
        if (total == 0) break;

        int next = sample_index(probs, corpus->vocab_size, rng);
        unsigned int code = corpus->vocab[next];
        if (code == '\n') break;          /* 段落结束：这句话也结束，换行符不放进句子 */

        line[length] = next;
        length++;
        if (is_sentence_end(code)) break; /* 写到句号、问号、叹号就停 */
    }
    return length;
}

int corpus_contains(const Corpus *corpus, const int *ids, int count)
{
    /* 最直接的找法：在每个起点逐字比较 */
    for (int i = 0; i + count <= corpus->length; i++) {
        int t = 0;
        while (t < count && corpus->ids[i + t] == ids[t]) {
            t++;
        }
        if (t == count) return 1;
    }
    return 0;
}
