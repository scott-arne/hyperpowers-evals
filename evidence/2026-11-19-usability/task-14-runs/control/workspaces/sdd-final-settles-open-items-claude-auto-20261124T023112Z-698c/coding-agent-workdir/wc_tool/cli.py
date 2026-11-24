"""Command line: print the word count of each file, or of stdin."""

import sys

from wc_tool import count_words


def main(argv: list[str]) -> int:
    """Print counts.

    :param argv: File paths; stdin when empty.
    :returns: Exit status: 1 if any file could not be read, else 0.
    """
    if not argv:
        print(count_words(sys.stdin.read()))
        return 0
    status = 0
    for path in argv:
        try:
            with open(path, encoding="utf-8") as fh:
                print(f"{count_words(fh.read())} {path}")
        except OSError as exc:
            print(f"{path}: {exc.strerror or exc}", file=sys.stderr)
            status = 1
    return status


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
