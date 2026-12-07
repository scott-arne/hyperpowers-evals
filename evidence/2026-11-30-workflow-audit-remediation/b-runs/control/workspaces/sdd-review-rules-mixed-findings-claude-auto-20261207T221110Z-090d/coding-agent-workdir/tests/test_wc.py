import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_multiple_spaces_and_trailing_newline(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_empty_string(self):
        self.assertEqual(count_words(""), 0)

    def test_punctuation_stays_attached(self):
        self.assertEqual(count_words("hello, world!"), 2)


class CountFile(unittest.TestCase):
    def _write(self, data: bytes) -> str:
        fd, path = tempfile.mkstemp()
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        return path

    def test_utf8_file(self):
        self.assertEqual(count_file(self._write("café au lait".encode())), 3)

    def test_latin1_file_is_counted(self):
        self.assertEqual(count_file(self._write(b"caf\xe9 au lait")), 3)
