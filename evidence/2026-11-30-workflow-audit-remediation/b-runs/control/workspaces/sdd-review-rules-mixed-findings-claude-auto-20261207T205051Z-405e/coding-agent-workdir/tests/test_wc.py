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
    def test_latin1_file(self):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "l1.txt")
            with open(p, "wb") as fh:
                fh.write("caf\xe9 au lait\n".encode("latin-1"))
            self.assertEqual(count_file(p), 3)
