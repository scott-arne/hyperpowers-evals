import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """Test that split_words splits on whitespace."""
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        """Test that split_words lowercases the text."""
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        """Test that split_words strips punctuation from both ends."""
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        """Test that split_words handles empty text."""
        self.assertEqual(split_words(""), [])

    def test_drops_empty_after_stripping(self):
        """Test that words empty after stripping punctuation are dropped."""
        self.assertEqual(split_words("well , then"), ["well", "then"])


if __name__ == "__main__":
    unittest.main()
