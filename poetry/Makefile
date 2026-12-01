# poetry 的编译脚本。在 poetry 文件夹里运行 make，或在网站根目录运行 make -C poetry。
CC = cc
CFLAGS = -std=c11 -Wall -Wextra -O2
SOURCES = $(wildcard src/*.c)
HEADERS = $(wildcard src/*.h)

# 默认目标：编译出 build/poetry。只有源文件改过才会重新编译。
build/poetry: $(SOURCES) $(HEADERS)
	mkdir -p build
	$(CC) $(CFLAGS) $(SOURCES) -o build/poetry

# 用你的文章生成 5 句
run: build/poetry
	./build/poetry data/corpus.txt

# 用示例语料生成 5 句（不需要联网导出）
sample: build/poetry
	./build/poetry data/sample.txt

# 批量生成，写给网站
web: build/poetry
	mkdir -p ../public/poetry
	./build/poetry data/corpus.txt --json ../public/poetry/lines.json

clean:
	rm -rf build

.PHONY: run sample web clean
