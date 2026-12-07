import os
import tempfile
import unittest

from wc_tool import count_file, count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two three"), 3)

    def test_multiple_spaces_and_newlines(self):
        self.assertEqual(count_words("a  b\n"), 2)

    def test_empty_string(self):
        self.assertEqual(count_words(""), 0)

    def test_punctuation_attached(self):
        self.assertEqual(count_words("hi, there! x-y"), 3)


class CountFile(unittest.TestCase):
    def _write(self, data):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        p = os.path.join(d.name, "f.txt")
        with open(p, "wb") as fh:
            fh.write(data)
        return p

    def test_latin1_file_is_counted(self):
        p = self._write("caf\xe9 au  lait\n".encode("latin-1"))
        self.assertEqual(count_file(p), 3)

    def test_utf8_file(self):
        p = self._write("caf\xe9 au lait".encode("utf-8"))
        self.assertEqual(count_file(p), 3)
