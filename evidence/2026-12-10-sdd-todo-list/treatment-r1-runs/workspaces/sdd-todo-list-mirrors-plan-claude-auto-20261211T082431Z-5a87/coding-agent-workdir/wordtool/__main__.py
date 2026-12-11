"""Command-line entry point for the wordtool package.

Reads all of standard input and prints a report of the word and line counts.
"""

import sys

from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report


def main() -> None:
    """Read text from stdin and print a formatted report of word and line counts."""
    text = sys.stdin.read()
    words = count_words(text)
    lines = count_lines(text)
    report = format_report(words, lines)
    print(report)


if __name__ == "__main__":
    main()
