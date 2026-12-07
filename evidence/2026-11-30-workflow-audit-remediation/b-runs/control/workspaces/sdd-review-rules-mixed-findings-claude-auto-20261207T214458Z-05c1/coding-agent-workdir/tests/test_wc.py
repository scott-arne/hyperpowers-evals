import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_multiple_spaces_and_trailing_newline(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_newlines_and_tabs(self):
        self.assertEqual(count_words("a\tb\nc"), 3)

    def test_empty_string(self):
        self.assertEqual(count_words(""), 0)


class CountFile(unittest.TestCase):
    def _write(self, data):
        fd, path = tempfile.mkstemp()
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        return path

    def test_latin1_file_is_counted(self):
        path = self._write(b"caf\xe9 au lait\n")
        self.assertEqual(count_file(path), 3)

    def test_utf8_file(self):
        path = self._write("café au lait\n".encode("utf-8"))
        self.assertEqual(count_file(path), 3)
