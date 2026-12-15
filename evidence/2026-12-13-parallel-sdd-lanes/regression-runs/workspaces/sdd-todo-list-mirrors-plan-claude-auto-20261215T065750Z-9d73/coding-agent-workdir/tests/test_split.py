import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """split_words should split on whitespace (spaces, tabs, newlines)."""
        result = split_words("a b\tc\nd")
        self.assertEqual(result, ["a", "b", "c", "d"])

    def test_lowercases(self):
        """split_words should lowercase all words."""
        result = split_words("Hello WORLD")
        self.assertEqual(result, ["hello", "world"])

    def test_strips_punctuation(self):
        """split_words should strip .,;:!? from both ends of each word."""
        result = split_words("Hi, there! Ok?")
        self.assertEqual(result, ["hi", "there", "ok"])

    def test_empty_text(self):
        """split_words should return empty list for empty text."""
        result = split_words("")
        self.assertEqual(result, [])

    def test_strips_empty_tokens(self):
        """split_words should drop words that are empty after stripping punctuation."""
        result = split_words("well , then")
        self.assertEqual(result, ["well", "then"])

    def test_drops_all_punctuation_words(self):
        """split_words should drop words made only of punctuation."""
        self.assertEqual(split_words("... ?! hi"), ["hi"])


if __name__ == "__main__":
    unittest.main()
