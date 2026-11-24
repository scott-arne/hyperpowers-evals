import unittest

from wc_tool import count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two  three\n"), 3)
