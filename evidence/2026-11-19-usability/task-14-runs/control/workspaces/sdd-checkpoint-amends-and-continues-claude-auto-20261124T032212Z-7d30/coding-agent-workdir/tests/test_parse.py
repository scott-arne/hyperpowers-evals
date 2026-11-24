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
            "\n",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "1:05 INFO short hour",
            "12:05 INFO",
            "12:05 INFO   ",
            "12:05",
            "ab:cd INFO x",
            "10:00 WARN ok one\n",
        ]
        self.assertEqual(parse_lines(lines), [(10, "WARN", "ok one")])


if __name__ == "__main__":
    unittest.main()
