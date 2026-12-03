import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_line(self):
        self.assertEqual(
            parse_lines(["09:05 INFO started up\n"]),
            [(9, "INFO", "started up")],
        )

    def test_crlf_line_ending_stripped(self):
        self.assertEqual(
            parse_lines(["09:05 INFO hi\r\n"]),
            [(9, "INFO", "hi")],
        )

    def test_non_ascii_digit_skipped(self):
        self.assertEqual(parse_lines(["1\u0662:05 X y"]), [])

    def test_bounds(self):
        self.assertEqual(
            parse_lines(["00:00 A x", "23:59 B y"]),
            [(0, "A", "x"), (23, "B", "y")],
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["10:10 L m"])), [(10, "L", "m")])

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "24:00 INFO x",
            "12:60 INFO x",
            "9:05 INFO x",
            "12:5 INFO x",
            "12-05 INFO x",
            "12:05",
            "12:05 INFO",
            "12:05 INFO ",
            "12:05  msg",
            "12:05INFO x",
            "garbage",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_mixed_keeps_order(self):
        lines = ["01:00 A one", "bad", "02:00 B two"]
        self.assertEqual(parse_lines(lines), [(1, "A", "one"), (2, "B", "two")])


if __name__ == "__main__":
    unittest.main()
