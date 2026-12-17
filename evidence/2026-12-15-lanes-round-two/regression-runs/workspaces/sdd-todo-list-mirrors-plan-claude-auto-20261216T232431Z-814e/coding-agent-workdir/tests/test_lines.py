import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        result = count_lines("one\ntwo\nthree")
        self.assertEqual(result, 3)

    def test_skips_blank_lines(self):
        result = count_lines("one\n\n  \ntwo\n")
        self.assertEqual(result, 2)

    def test_empty_text(self):
        result = count_lines("")
        self.assertEqual(result, 0)

    def test_counts_carriage_return_line_breaks(self):
        result = count_lines("one\rtwo\r")
        self.assertEqual(result, 2)


if __name__ == "__main__":
    unittest.main()
