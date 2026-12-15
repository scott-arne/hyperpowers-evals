"""Tests for word counting functionality."""

import unittest
from wordtool.words import count_words


class CountWordsTest(unittest.TestCase):
    """Test suite for count_words function."""

    def test_counts_words(self):
        """Test that count_words returns correct count."""
        self.assertEqual(count_words("the quick brown fox"), 4)

    def test_ignores_bare_punctuation(self):
        """Test that bare punctuation is ignored."""
        self.assertEqual(count_words("well , then"), 2)

    def test_empty_text(self):
        """Test that empty text returns 0."""
        self.assertEqual(count_words("   "), 0)


if __name__ == "__main__":
    unittest.main()
