/*
 * model.h —— 文字生成模型：n 元马尔可夫链（n-gram）。
 *
 * 想法：只看前面 k 个字（k 叫"上下文长度"），去语料里找所有一样的 k 个字，
 * 统计它们后面分别跟着什么字，按出现的比例随机选一个。然后往后挪一格，重复。
 *
 * 例：k = 2，前面是"光线"。语料里"光线"后面跟过 斜 ×2、落 ×1、里 ×1，
 *     那么下一个字是"斜"的概率 2/4 = 0.5，"落" 0.25，"里" 0.25。
 */
#ifndef MODEL_H
#define MODEL_H

#include "text.h"
#include "random.h"

#define MAX_ORDER 4    /* 上下文最多看几个字 */
#define MAX_LINE 48    /* 一句话最多几个字 */

/*
 * 统计 context（k 个字）后面每个字出现的次数，换算成概率写进 probs。
 * probs 是长度为词表大小的数组，probs[i] = 下一个字是 i 号字的概率。
 * 返回一共找到几次；0 表示这 k 个字后面从没出现过任何字。
 */
int next_char_distribution(const Corpus *corpus, const int *context, int k, double *probs);

/* 按 probs 给出的概率抽一个编号。 */
int sample_index(const double *probs, int count, Rng *rng);

/* 生成一句话，编号写进 line（最多 max_len 个），返回这句有几个字。 */
int generate_line(const Corpus *corpus, int order, Rng *rng, int *line, int max_len);

/* 这一串字是不是原封不动地出现在语料里。是返回 1，否则 0。 */
int corpus_contains(const Corpus *corpus, const int *ids, int count);

#endif
