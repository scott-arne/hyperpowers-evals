import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_multiple_spaces_and_newline(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_tabs_and_newlines(self):
        self.assertEqual(count_words("a\tb\n\nc"), 3)

    def test_empty_string(self):
        self.assertEqual(count_words(""), 0)

    def test_whitespace_only(self):
        self.assertEqual(count_words(" \n\t "), 0)

    def test_punctuation_attached(self):
        self.assertEqual(count_words("Hello, world! it's-fine."), 3)


class CountFile(unittest.TestCase):
    def _write(self, data):
        fd, path = tempfile.mkstemp()
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        return path

    def test_utf8_file(self):
        self.assertEqual(count_file(self._write("café au lait\n".encode("utf-8"))), 3)

    def test_latin1_file(self):
        self.assertEqual(count_file(self._write("caf\xe9 au lait\n".encode("latin-1"))), 3)


if __name__ == "__main__":
    unittest.main()
