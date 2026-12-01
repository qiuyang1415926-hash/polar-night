/*
 * batch.h —— 为网站批量生成句子，写成 JSON 文件。
 */
#ifndef BATCH_H
#define BATCH_H

#include "text.h"

/* 每种上下文长度生成多少句 */
#define LINES_PER_ORDER 150
/* 网站上提供哪几种上下文长度：1、2、3 */
#define WEB_MAX_ORDER 3

/* 生成并写入 path。成功返回 0，失败返回 -1。 */
int write_batch_json(const Corpus *corpus, const char *path, unsigned int seed);

#endif
