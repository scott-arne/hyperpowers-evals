"""Command line interface: python3 -m wc_tool [FILE ...]."""

import sys

from wc_tool import count_file, count_words


def main(paths: list[str]) -> None:
    if not paths:
        print(count_words(sys.stdin.buffer.read().decode("utf-8", errors="replace")))
        return
    failed = False
    for path in paths:
        try:
            count = count_file(path)
        except OSError as e:
            print(f"wc_tool: {path}: {e.strerror}", file=sys.stderr)
            failed = True
            continue
        print(count, path)
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1:])
