import tempfile
import unittest

from wc_tool import count_file, count_words


def written(data: bytes) -> str:
    with tempfile.NamedTemporaryFile(delete=False) as fh:
        fh.write(data)
    return fh.name


class Counting(unittest.TestCase):
    def test_count_words(self):
        self.assertEqual(count_words("one two  three\n"), 3)

    def test_count_file(self):
        self.assertEqual(count_file(written(b"a b c")), 3)

    def test_undecodable_byte_is_no_error(self):
        self.assertEqual(count_file(written(b"a b\xe9 c")), 3)

    def test_word_of_only_undecodable_bytes_counts(self):
        self.assertEqual(count_file(written(b"a \xe9 b")), 3)
