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


class CountFile(unittest.TestCase):
    def _write(self, data: bytes) -> str:
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        path = os.path.join(d.name, "f.txt")
        with open(path, "wb") as fh:
            fh.write(data)
        return path

    def test_basic(self):
        self.assertEqual(count_file(self._write(b"one two\nthree\n")), 3)

    def test_latin1_file(self):
        self.assertEqual(count_file(self._write("caf\xe9 cr\xe8me br\xfbl\xe9e\n".encode("latin-1"))), 3)


if __name__ == "__main__":
    unittest.main()
