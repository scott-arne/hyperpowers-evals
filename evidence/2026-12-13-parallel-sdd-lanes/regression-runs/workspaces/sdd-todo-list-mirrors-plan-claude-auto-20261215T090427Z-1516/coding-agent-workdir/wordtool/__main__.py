"""Command-line entry point for the wordtool package.

Reads all of standard input and prints a formatted report
of word and line counts.
"""

import sys
from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report


def main():
    """Read stdin and print a formatted word and line count report."""
    text = sys.stdin.read()
    word_count = count_words(text)
    line_count = count_lines(text)
    report = format_report(word_count, line_count)
    print(report)


if __name__ == "__main__":
    main()
