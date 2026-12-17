import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        self.assertEqual(count_lines(""), 0)

    def test_bare_carriage_return_is_a_line_break(self):
        self.assertEqual(count_lines("one\rtwo\rthree\r"), 3)


if __name__ == "__main__":
    unittest.main()
