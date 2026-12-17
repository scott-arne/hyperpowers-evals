import sys
from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report


def main():
    """Read stdin and print a formatted word and line count report."""
    text = sys.stdin.buffer.read().decode("utf-8", errors="replace")
    words = count_words(text)
    lines = count_lines(text)
    print(format_report(words, lines))


if __name__ == "__main__":
    main()
