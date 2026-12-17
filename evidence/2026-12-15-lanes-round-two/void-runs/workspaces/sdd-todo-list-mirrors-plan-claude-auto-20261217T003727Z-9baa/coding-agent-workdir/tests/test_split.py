import unittest
from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        """split_words splits on whitespace (space, tab, newline)."""
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        """split_words lowercases all words."""
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        """split_words strips .,;:!? from both ends of each word."""
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        """split_words returns empty list for empty string."""
        self.assertEqual(split_words(""), [])

    def test_drops_bare_punctuation(self):
        """split_words drops words that are empty after stripping punctuation."""
        self.assertEqual(split_words("well , then"), ["well", "then"])

    def test_drops_multi_character_punctuation(self):
        """split_words drops tokens made only of several punctuation marks."""
        self.assertEqual(split_words("wait ... what?!"), ["wait", "what"])


if __name__ == "__main__":
    unittest.main()
