"""Command line interface: count words in the named files, or in stdin."""

import sys

from wc_tool import count_file, count_words


def main(paths: list[str]) -> None:
    for path in paths:
        print(count_file(path), path)
    if not paths:
        print(count_words(sys.stdin.buffer.read().decode("utf-8", errors="replace")))


if __name__ == "__main__":
    main(sys.argv[1:])
