import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        self.assertEqual(split_words(""), [])

    def test_drops_empty_words_after_stripping(self):
        """Words that are empty after stripping punctuation are dropped."""
        self.assertEqual(split_words("well , then"), ["well", "then"])

    def test_preserves_non_target_punctuation(self):
        """Characters outside .,;:!? are preserved."""
        self.assertEqual(split_words('"hi" (x)'), ['"hi"', "(x)"])


if __name__ == "__main__":
    unittest.main()
