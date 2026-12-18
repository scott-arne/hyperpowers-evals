import sys
from wordtool.report import format_report
from wordtool.words import count_words
from wordtool.lines import count_lines


def main() -> None:
    text = sys.stdin.read()
    print(format_report(count_words(text), count_lines(text)))


if __name__ == "__main__":
    main()
