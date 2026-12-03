"""Command line: print the word count of each file, or of stdin."""

import sys

from wc_tool import count_words


def _decode(data: bytes) -> str:
    return data.decode("utf-8", errors="replace")


def main(argv: list[str]) -> int:
    """Print counts.

    :param argv: File paths; stdin when empty.
    :returns: Exit status: 0 on success, 1 if any file could not be read.
    """
    if not argv:
        print(count_words(_decode(sys.stdin.buffer.read())))
        return 0
    status = 0
    for path in argv:
        try:
            with open(path, "rb") as fh:
                data = fh.read()
        except OSError as exc:
            print(f"wc_tool: {path}: {exc.strerror}", file=sys.stderr)
            status = 1
            continue
        print(f"{count_words(_decode(data))} {path}")
    return status


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
