import unittest

from wc_tool import count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two  three\n"), 3)

    def test_empty(self):
        self.assertEqual(count_words(""), 0)

    def test_whitespace_only(self):
        self.assertEqual(count_words("  \n\t "), 0)

    def test_punctuation_attached(self):
        self.assertEqual(count_words("don't stop."), 2)
