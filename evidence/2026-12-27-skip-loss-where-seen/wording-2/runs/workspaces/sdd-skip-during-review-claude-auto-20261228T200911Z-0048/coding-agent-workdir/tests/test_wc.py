import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class Counting(unittest.TestCase):
    def written(self, data: bytes) -> str:
        with tempfile.NamedTemporaryFile(delete=False) as fh:
            fh.write(data)
        self.addCleanup(os.unlink, fh.name)
        return fh.name

    def test_count_words(self):
        self.assertEqual(count_words("one two  three\n"), 3)

    def test_non_ascii_whitespace_does_not_separate(self):
        self.assertEqual(count_words("10\u00a0km"), 1)

    def test_information_separators_do_not_separate(self):
        self.assertEqual(count_words("a\x1cb\x1dc\x1ed\x1fe"), 1)

    def test_next_line_does_not_separate(self):
        self.assertEqual(count_words("a\x85b"), 1)

    def test_line_separator_does_not_separate(self):
        self.assertEqual(count_words("a\u2028b"), 1)

    def test_each_ascii_whitespace_separates(self):
        self.assertEqual(count_words("a b\tc\nd\ve\ff\rg"), 7)

    def test_count_file(self):
        self.assertEqual(count_file(self.written(b"a b c")), 3)

    def test_undecodable_bytes_are_a_word(self):
        self.assertEqual(count_file(self.written(b"a \xe9 b")), 3)
