import unittest
from wordtool.words import count_words


class CountWordsTest(unittest.TestCase):
    def test_counts_words(self):
        """count_words should count the number of words in text."""
        result = count_words("the quick brown fox")
        self.assertEqual(result, 4)

    def test_ignores_bare_punctuation(self):
        """count_words should ignore bare punctuation."""
        result = count_words("well , then")
        self.assertEqual(result, 2)

    def test_empty_text(self):
        """count_words should return 0 for empty text."""
        result = count_words("   ")
        self.assertEqual(result, 0)


if __name__ == "__main__":
    unittest.main()
