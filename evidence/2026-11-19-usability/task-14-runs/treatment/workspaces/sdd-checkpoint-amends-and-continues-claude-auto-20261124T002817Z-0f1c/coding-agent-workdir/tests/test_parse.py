import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_malformed_skipped(self):
        lines = [
            "",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:05 INFO one digit",
            "10:00 INFO",
            "10:00",
            "10:00 INFO    ",
            "ab:cd INFO x",
            "10:00 WARN ok",
        ]
        self.assertEqual(parse_lines(lines), [(10, "WARN", "ok")])

    def test_empty_input(self):
        self.assertEqual(parse_lines([]), [])

    def test_whitespace_variants(self):
        lines = ["10:00\tINFO\tmsg here", "10:00 INFO a\r\n", "10:00  INFO  x  "]
        self.assertEqual(
            parse_lines(lines),
            [(10, "INFO", "msg here"), (10, "INFO", "a"), (10, "INFO", "x")],
        )


if __name__ == "__main__":
    unittest.main()
