import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_empty(self):
        self.assertEqual(count_words(""), 0)

    def test_repeated_whitespace(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_tabs_and_newlines(self):
        self.assertEqual(count_words("a\tb\nc\r\n d"), 4)

    def test_punctuation_attached(self):
        self.assertEqual(count_words("hi, there! -- ok"), 4)


class CountFile(unittest.TestCase):
    def _count(self, data):
        fd, path = tempfile.mkstemp()
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        return count_file(path)

    def test_latin1(self):
        self.assertEqual(self._count(b"caf\xe9 au lait"), 3)

    def test_utf8(self):
        self.assertEqual(self._count("café au lait".encode("utf-8")), 3)
