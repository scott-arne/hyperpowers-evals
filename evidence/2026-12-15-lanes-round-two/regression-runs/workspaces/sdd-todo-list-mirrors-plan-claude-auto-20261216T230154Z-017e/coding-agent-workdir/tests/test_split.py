import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """Split words on whitespace (spaces, tabs, newlines)."""
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        """Convert words to lowercase."""
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        """Strip punctuation (.,;:!?) from both ends of words."""
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        """Return empty list for empty string."""
        self.assertEqual(split_words(""), [])


if __name__ == "__main__":
    unittest.main()
