/*
 * random.h —— 伪随机数。
 *
 * 计算机里的"随机"其实是一个确定的公式：给一个起点（种子），
 * 反复套公式，得到一串看起来没有规律的数。同一个种子 → 同一串数，
 * 所以用同一个种子运行两次，会生成一模一样的句子，方便调试。
 */
#ifndef RANDOM_H
#define RANDOM_H

typedef struct {
    unsigned int state;   /* 当前状态。每取一个数，状态就更新一次。 */
} Rng;

void rng_seed(Rng *rng, unsigned int seed);
unsigned int rng_next(Rng *rng);   /* 0 ~ 4294967295 之间的整数 */
double rng_uniform(Rng *rng);      /* [0, 1) 之间的小数 */
int rng_below(Rng *rng, int n);    /* 0 ~ n-1 之间的整数 */

#endif
