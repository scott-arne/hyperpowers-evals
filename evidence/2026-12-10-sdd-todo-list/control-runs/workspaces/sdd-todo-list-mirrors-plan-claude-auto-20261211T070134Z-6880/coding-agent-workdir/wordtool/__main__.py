"""Command-line entry point for wordtool."""

import sys
from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report


def main() -> None:
    text = sys.stdin.read()
    print(format_report(count_words(text), count_lines(text)))


if __name__ == "__main__":
    main()
