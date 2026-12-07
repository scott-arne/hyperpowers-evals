import argparse
import sys

from wc_tool import count_file, count_words


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="wc_tool", description="Count words.")
    parser.add_argument("files", nargs="*", help="files to count (stdin if none)")
    args = parser.parse_args(argv)

    if not args.files:
        text = sys.stdin.buffer.read().decode("utf-8", errors="replace")
        print(count_words(text))
        return 0

    status = 0
    for path in args.files:
        try:
            count = count_file(path)
        except OSError as exc:
            print("wc_tool: %s: %s" % (path, exc.strerror or exc), file=sys.stderr)
            status = 1
            continue
        print("%d %s" % (count, path))
    return status


if __name__ == "__main__":
    sys.exit(main())
