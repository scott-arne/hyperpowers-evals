import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """Test that split_words splits on whitespace (space, tab, newline)."""
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        """Test that split_words lowercases all words."""
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        """Test that split_words strips .,;:!? from both ends of words."""
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        """Test that split_words returns empty list for empty input."""
        self.assertEqual(split_words(""), [])

    def test_strips_empty_words(self):
        """Test that words that are empty after stripping punctuation are dropped."""
        self.assertEqual(split_words("well , then"), ["well", "then"])


if __name__ == "__main__":
    unittest.main()
