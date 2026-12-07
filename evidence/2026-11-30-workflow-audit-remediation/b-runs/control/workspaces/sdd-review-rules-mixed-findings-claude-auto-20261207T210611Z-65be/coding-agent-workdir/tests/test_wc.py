import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_repeated_whitespace_and_newline(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_empty(self):
        self.assertEqual(count_words(""), 0)


class CountFile(unittest.TestCase):
    def _write(self, data: bytes) -> str:
        fd, path = tempfile.mkstemp()
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        return path

    def test_utf8(self):
        self.assertEqual(count_file(self._write("héllo wörld\n".encode("utf-8"))), 2)

    def test_latin1_is_counted(self):
        self.assertEqual(count_file(self._write("caf\xe9 au lait\n".encode("latin-1"))), 3)
