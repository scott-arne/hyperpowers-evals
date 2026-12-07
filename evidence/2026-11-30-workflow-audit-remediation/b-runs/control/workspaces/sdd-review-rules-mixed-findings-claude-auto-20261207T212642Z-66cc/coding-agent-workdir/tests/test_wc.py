import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_repeated_whitespace_and_newlines(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_empty(self):
        self.assertEqual(count_words(""), 0)


class CountFile(unittest.TestCase):
    def _count(self, data: bytes) -> int:
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "f.txt")
            with open(p, "wb") as fh:
                fh.write(data)
            return count_file(p)

    def test_latin1_file(self):
        self.assertEqual(self._count("caf\xe9 au lait\n".encode("latin-1")), 3)

    def test_utf8_file(self):
        self.assertEqual(self._count("café au lait\n".encode("utf-8")), 3)
