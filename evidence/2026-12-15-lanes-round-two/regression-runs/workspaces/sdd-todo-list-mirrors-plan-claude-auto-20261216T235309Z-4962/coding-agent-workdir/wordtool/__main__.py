import sys

from wordtool.report import format_report
from wordtool.words import count_words
from wordtool.lines import count_lines


if __name__ == "__main__":
    text = sys.stdin.read()
    report = format_report(count_words(text), count_lines(text))
    print(report)
