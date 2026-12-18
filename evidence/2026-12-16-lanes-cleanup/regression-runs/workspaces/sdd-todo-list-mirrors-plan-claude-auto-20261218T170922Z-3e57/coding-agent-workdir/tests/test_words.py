import unittest
from wordtool.words import count_words


class CountWordsTest(unittest.TestCase):
    def test_counts_words(self):
        """count_words should count the number of words returned by split_words"""
        self.assertEqual(count_words("the quick brown fox"), 4)

    def test_ignores_bare_punctuation(self):
        """count_words should ignore bare punctuation that becomes empty after stripping"""
        self.assertEqual(count_words("well , then"), 2)

    def test_empty_text(self):
        """count_words should return 0 for whitespace-only text"""
        self.assertEqual(count_words("   "), 0)


if __name__ == '__main__':
    unittest.main()
