import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR disk full"]
        self.assertEqual(
            list(parse_lines(lines)),
            [(9, "INFO", "started up"), (23, "ERROR", "disk full")],
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(
            list(parse_lines(iter(["00:00 WARN x"]))), [(0, "WARN", "x")]
        )

    def test_malformed_lines_skipped(self):
        lines = [
            "",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:05 INFO one digit",
            "12:05 INFO",
            "12:05 INFO   \n",
            "12:05",
            "ab:cd INFO x",
            "12:05INFO x",
            "12:05 INFO ok",
        ]
        self.assertEqual(list(parse_lines(lines)), [(12, "INFO", "ok")])

    def test_non_ascii_digits_skipped(self):
        """Non-ASCII Unicode digits (like U+0669 '٩') should not match."""
        lines = ["0٩:05 INFO x"]  # U+0609 is the Arabic digit nine
        self.assertEqual(list(parse_lines(lines)), [])

    def test_trailing_whitespace_stripped(self):
        """Trailing spaces in the message should be removed."""
        lines = ["12:05 INFO ok  "]
        self.assertEqual(list(parse_lines(lines)), [(12, "INFO", "ok")])


if __name__ == "__main__":
    unittest.main()
