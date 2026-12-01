/*
 * file.c —— 读文件的实现。
 */
#include <stdio.h>
#include "file.h"

int read_file(const char *path, char *buffer, int capacity)
{
    /* fopen 打开文件，"rb" = 只读、按原始字节读。失败时返回 NULL（空指针）。 */
    FILE *file = fopen(path, "rb");
    if (file == NULL) {
        return -1;
    }

    /*
     * fread(放到哪里, 每块几个字节, 最多几块, 从哪个文件)
     * 返回实际读到了几块。这里每块 1 字节，所以就是字节数。
     */
    size_t count = fread(buffer, 1, (size_t) capacity - 1, file);

    /* 如果把空间读满了，文件可能还没读完：当作"太大"处理，不默默截断。 */
    int too_big = (count == (size_t) capacity - 1) && fgetc(file) != EOF;
    fclose(file);   /* 打开的文件用完要关掉 */
    if (too_big) {
        return -1;
    }

    buffer[count] = '\0';   /* C 字符串以 '\0' 结尾 */
    return (int) count;
}
