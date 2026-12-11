import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """split_words splits on whitespace (space, tab, newline)."""
        result = split_words("a b\tc\nd")
        self.assertEqual(result, ["a", "b", "c", "d"])

    def test_lowercases(self):
        """split_words converts all words to lowercase."""
        result = split_words("Hello WORLD")
        self.assertEqual(result, ["hello", "world"])

    def test_strips_punctuation(self):
        """split_words strips .,;:!? from both ends of each word."""
        result = split_words("Hi, there! Ok?")
        self.assertEqual(result, ["hi", "there", "ok"])

    def test_empty_text(self):
        """split_words returns empty list for empty text."""
        result = split_words("")
        self.assertEqual(result, [])

    def test_drops_empty_after_stripping(self):
        """split_words drops words that are empty after stripping punctuation."""
        result = split_words("well , then")
        self.assertEqual(result, ["well", "then"])


if __name__ == "__main__":
    unittest.main()
