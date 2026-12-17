import unittest
from wordtool.words import count_words


class CountWordsTest(unittest.TestCase):
    def test_counts_words(self):
        result = count_words("the quick brown fox")
        self.assertEqual(result, 4)

    def test_ignores_bare_punctuation(self):
        result = count_words("well , then")
        self.assertEqual(result, 2)

    def test_empty_text(self):
        result = count_words("   ")
        self.assertEqual(result, 0)


if __name__ == "__main__":
    unittest.main()
