/*
 * random.c —— xorshift32 随机数发生器。
 * 只用到"异或"(^) 和"移位"(<< >>)，三行就能产生质量不错的随机数。
 */
#include "random.h"

void rng_seed(Rng *rng, unsigned int seed)
{
    /* 状态为 0 时 xorshift 会一直输出 0，所以换一个非零的数。 */
    rng->state = (seed == 0) ? 2463534242u : seed;
}

unsigned int rng_next(Rng *rng)
{
    unsigned int x = rng->state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    rng->state = x;
    return x;
}

double rng_uniform(Rng *rng)
{
    /* 4294967296.0 = 2 的 32 次方。整数除以它，就落在 [0, 1) 里。 */
    return rng_next(rng) / 4294967296.0;
}

int rng_below(Rng *rng, int n)
{
    return (int) (rng_uniform(rng) * n);
}
