import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_multiple_spaces_and_newlines(self):
        self.assertEqual(count_words("a  b\n"), 2)
        self.assertEqual(count_words("a\n\nb\tc  \n"), 3)

    def test_empty(self):
        self.assertEqual(count_words(""), 0)
        self.assertEqual(count_words(" \n "), 0)


class CountFile(unittest.TestCase):
    def _write(self, data: bytes) -> str:
        fd, path = tempfile.mkstemp()
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        return path

    def test_utf8(self):
        self.assertEqual(count_file(self._write("café au lait".encode())), 3)

    def test_invalid_utf8_latin1(self):
        self.assertEqual(count_file(self._write("caf\xe9 au lait".encode("latin-1"))), 3)
