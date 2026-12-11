import sys
from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report


def main():
    """Read stdin and print word and line counts."""
    text = sys.stdin.read()
    report = format_report(count_words(text), count_lines(text))
    print(report)


if __name__ == "__main__":
    main()
