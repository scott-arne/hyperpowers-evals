import unittest

from wordtool.split import split_words


class SplitWordsTest(unittest.TestCase):
    def test_splits_on_whitespace(self):
        self.assertEqual(split_words("a b\tc\nd"), ["a", "b", "c", "d"])

    def test_lowercases(self):
        self.assertEqual(split_words("Hello WORLD"), ["hello", "world"])

    def test_strips_punctuation(self):
        self.assertEqual(split_words("Hi, there! Ok?"), ["hi", "there", "ok"])

    def test_empty_text(self):
        self.assertEqual(split_words(""), [])

    def test_drops_bare_punctuation(self):
        self.assertEqual(split_words("well , then"), ["well", "then"])

    def test_strips_leading_punctuation_keeps_interior(self):
        self.assertEqual(split_words("!wow... e.g."), ["wow", "e.g"])


if __name__ == "__main__":
    unittest.main()
