import unittest
from wordtool.words import count_words


class CountWordsTest(unittest.TestCase):
    def test_counts_words(self):
        """Test that count_words counts words correctly."""
        self.assertEqual(count_words("the quick brown fox"), 4)

    def test_ignores_bare_punctuation(self):
        """Test that bare punctuation is ignored."""
        self.assertEqual(count_words("well , then"), 2)

    def test_empty_text(self):
        """Test that count_words returns 0 for empty text."""
        self.assertEqual(count_words("   "), 0)


if __name__ == "__main__":
    unittest.main()
