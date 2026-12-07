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
    def test_latin1_file(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "latin1.txt")
            with open(path, "wb") as fh:
                fh.write("caf\xe9 au lait\n".encode("latin-1"))
            self.assertEqual(count_file(path), 3)
