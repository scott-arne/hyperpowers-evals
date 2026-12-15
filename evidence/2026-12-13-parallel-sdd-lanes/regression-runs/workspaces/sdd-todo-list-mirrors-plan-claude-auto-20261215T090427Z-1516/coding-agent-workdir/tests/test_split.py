import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """split_words should split on whitespace (spaces, tabs, newlines)."""
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        """split_words should lowercase all words."""
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        """split_words should strip .,;:!? from both ends of each word."""
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        """split_words should return empty list for empty text."""
        self.assertEqual(split_words(""), [])

    def test_drops_bare_punctuation(self):
        """split_words should drop words that are empty after stripping punctuation."""
        self.assertEqual(split_words("well , then"), ["well", "then"])


if __name__ == "__main__":
    unittest.main()
