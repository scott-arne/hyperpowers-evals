import sys

from wordtool.lines import count_lines
from wordtool.report import format_report
from wordtool.words import count_words


def main() -> None:
    text = sys.stdin.read()
    print(format_report(count_words(text), count_lines(text)))


if __name__ == "__main__":
    main()
