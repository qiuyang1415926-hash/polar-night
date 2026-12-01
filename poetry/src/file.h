/*
 * file.h —— 读文件。
 *
 * 头文件（.h）只写"有哪些函数、怎么调用"，具体实现写在同名的 .c 里。
 * 下面的 #ifndef / #define / #endif 叫"头文件保护"：
 * 同一个 .c 里即使间接 #include 了两次，内容也只会出现一次。
 */
#ifndef FILE_H
#define FILE_H

/*
 * 把 path 指向的文件整个读进 buffer。
 *   buffer   ：调用者准备好的一块内存（char 数组）
 *   capacity ：这块内存有多大（字节）
 * 返回读到的字节数；打不开或文件太大时返回 -1。
 * 读完后会在末尾补一个 '\0'，所以最多读 capacity - 1 个字节。
 */
int read_file(const char *path, char *buffer, int capacity);

#endif
