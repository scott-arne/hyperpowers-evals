"""Command line: count the words of the named files, or of stdin."""

import signal
import sys

from wc_tool import count_file, count_words


def main(paths: list[str]) -> int:
    """Print the counts; return 1 if any named file could not be read."""
    if not paths:
        text = sys.stdin.buffer.read().decode("utf-8", errors="replace")
        print(count_words(text))
    status = 0
    for path in paths:
        try:
            count = count_file(path)
        except OSError as error:
            print(f"wc_tool: {path}: {error.strerror}", file=sys.stderr)
            status = 1
        else:
            print(count, path)
    return status


if __name__ == "__main__":
    # End quietly when the reader of a pipe goes away, as other filters do.
    if hasattr(signal, "SIGPIPE"):
        signal.signal(signal.SIGPIPE, signal.SIG_DFL)
    sys.exit(main(sys.argv[1:]))
