import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR disk full"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "disk full")],
        )

    def test_strips_trailing_whitespace(self):
        self.assertEqual(parse_lines(["00:00 WARN hi  \r\n"]), [(0, "WARN", "hi")])

    def test_malformed_lines_skipped(self):
        lines = [
            "",
            "garbage",
            "24:00 INFO bad hour",
            "12:60 INFO bad minute",
            "9:05 INFO one digit hour",
            "12:5 INFO one digit minute",
            "12:05 INFO",
            "12:05 INFO   ",
            "12:05",
            "12:05INFO nospace",
            " 12:05 INFO leading space",
            "12:05 INFO ok",
        ]
        self.assertEqual(parse_lines(lines), [(12, "INFO", "ok")])

    def test_empty_input(self):
        self.assertEqual(parse_lines([]), [])

    def test_non_ascii_digits_skipped(self):
        """Non-ASCII digits should be skipped (regex is ASCII-only)."""
        lines = ["1٢:05 INFO x"]
        self.assertEqual(parse_lines(lines), [])

    def test_tabs_and_repeated_spaces(self):
        """Tabs between fields and repeated spaces in message parse correctly."""
        lines = ["12:05\tINFO\tmsg  with  spaces"]
        self.assertEqual(parse_lines(lines), [(12, "INFO", "msg  with  spaces")])


if __name__ == "__main__":
    unittest.main()
