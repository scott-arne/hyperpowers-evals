import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """split_words should split on whitespace."""
        result = split_words("a b\tc\nd")
        self.assertEqual(result, ["a", "b", "c", "d"])

    def test_lowercases(self):
        """split_words should lowercase all words."""
        result = split_words("Hello WORLD")
        self.assertEqual(result, ["hello", "world"])

    def test_strips_punctuation(self):
        """split_words should strip punctuation from both ends."""
        result = split_words("Hi, there! Ok?")
        self.assertEqual(result, ["hi", "there", "ok"])

    def test_empty_text(self):
        """split_words should return empty list for empty string."""
        result = split_words("")
        self.assertEqual(result, [])

    def test_drops_empty_words_after_stripping(self):
        """split_words should drop words that become empty after stripping punctuation."""
        result = split_words("hello , , world")
        self.assertEqual(result, ["hello", "world"])


if __name__ == "__main__":
    unittest.main()
