import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """split_words splits on all whitespace characters."""
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        """split_words lowercases all words."""
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        """split_words strips .,;:!? from both ends of words."""
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        """split_words returns empty list for empty text."""
        self.assertEqual(split_words(""), [])

    def test_drops_empty_words_after_stripping(self):
        """split_words drops words that become empty after stripping punctuation."""
        self.assertEqual(split_words("well , then"), ["well", "then"])


if __name__ == "__main__":
    unittest.main()
