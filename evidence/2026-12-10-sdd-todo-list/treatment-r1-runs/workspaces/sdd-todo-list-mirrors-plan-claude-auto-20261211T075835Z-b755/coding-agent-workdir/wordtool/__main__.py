import sys
from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report


text = sys.stdin.buffer.read().decode("utf-8", errors="replace")
words = count_words(text)
lines = count_lines(text)
report = format_report(words, lines)
print(report)
