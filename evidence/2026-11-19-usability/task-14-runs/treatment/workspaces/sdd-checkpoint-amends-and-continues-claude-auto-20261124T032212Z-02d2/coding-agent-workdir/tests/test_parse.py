import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:15 INFO started up\n", "23:59 ERROR boom happened"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom happened")],
        )

    def test_midnight_is_zero(self):
        self.assertEqual(parse_lines(["00:00 WARN x"]), [(0, "WARN", "x")])

    def test_malformed_lines_skipped(self):
        lines = [
            "",
            "\n",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:15 INFO short hour",
            "12:15 INFO",
            "12:15 INFO   ",
            "12:15",
            "ab:cd INFO x",
            "12:15INFO x",
            "10:00 INFO ok",
        ]
        self.assertEqual(parse_lines(lines), [(10, "INFO", "ok")])

    def test_crlf_and_trailing_whitespace_stripped(self):
        self.assertEqual(
            parse_lines(["10:00 INFO hello world  \r\n"]),
            [(10, "INFO", "hello world")],
        )

    def test_empty_input(self):
        self.assertEqual(parse_lines([]), [])


if __name__ == "__main__":
    unittest.main()
