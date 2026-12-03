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
            with open(path, encoding="utf-8", errors="replace") as fh:
                text = fh.read()
        except OSError as exc:
            print(f"wc_tool: {path}: {exc.strerror}", file=sys.stderr)
            status = 1
            continue
        print(f"{count_words(text)} {path}")
    return status


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
