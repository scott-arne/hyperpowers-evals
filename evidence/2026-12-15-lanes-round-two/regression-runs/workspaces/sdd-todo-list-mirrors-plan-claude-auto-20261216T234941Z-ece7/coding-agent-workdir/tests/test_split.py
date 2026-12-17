import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """Test splitting on various whitespace characters."""
        result = split_words("a b\tc\nd")
        self.assertEqual(result, ["a", "b", "c", "d"])

    def test_lowercases(self):
        """Test that words are lowercased."""
        result = split_words("Hello WORLD")
        self.assertEqual(result, ["hello", "world"])

    def test_strips_punctuation(self):
        """Test that punctuation is stripped from both ends."""
        result = split_words("Hi, there! Ok?")
        self.assertEqual(result, ["hi", "there", "ok"])

    def test_empty_text(self):
        """Test that empty text returns empty list."""
        result = split_words("")
        self.assertEqual(result, [])

    def test_drops_empty_words_after_stripping(self):
        """Test that words empty after stripping punctuation are dropped."""
        result = split_words("well , then")
        self.assertEqual(result, ["well", "then"])


if __name__ == "__main__":
    unittest.main()
