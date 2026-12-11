import sys

from wordtool.words import count_words
from wordtool.lines import count_lines
from wordtool.report import format_report

text = sys.stdin.read()
words = count_words(text)
lines = count_lines(text)
print(format_report(words, lines))
