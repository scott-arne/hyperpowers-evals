"""Command line: count words in the named files, or in stdin."""

import sys

from wc_tool import count_file, count_words


def main(paths: list[str]) -> None:
    if not paths:
        text = sys.stdin.buffer.read().decode("utf-8", errors="replace")
        print(count_words(text))
    for path in paths:
        print(f"{count_file(path)} {path}")


if __name__ == "__main__":
    main(sys.argv[1:])
