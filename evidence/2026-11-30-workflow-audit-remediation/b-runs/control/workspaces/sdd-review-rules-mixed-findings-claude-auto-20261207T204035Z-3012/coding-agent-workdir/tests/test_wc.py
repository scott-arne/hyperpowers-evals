import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_multiple_spaces_and_newlines(self):
        self.assertEqual(count_words("a  b\n"), 2)
        self.assertEqual(count_words("a\n\n b\t c \n"), 3)

    def test_empty(self):
        self.assertEqual(count_words(""), 0)
        self.assertEqual(count_words("  \n"), 0)

    def test_punctuation_attached(self):
        self.assertEqual(count_words("hi, there! x-y"), 3)


class CountFile(unittest.TestCase):
    def _count(self, data):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "f.txt")
            with open(p, "wb") as fh:
                fh.write(data)
            return count_file(p)

    def test_utf8(self):
        self.assertEqual(self._count("café olé\n".encode("utf-8")), 2)

    def test_latin1_not_an_error(self):
        self.assertEqual(self._count(b"caf\xe9 ol\xe9\n"), 2)
