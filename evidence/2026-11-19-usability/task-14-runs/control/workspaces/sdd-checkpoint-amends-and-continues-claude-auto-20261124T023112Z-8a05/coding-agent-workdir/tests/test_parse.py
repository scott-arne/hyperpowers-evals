import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 error disk full  \n"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "error", "disk full")],
        )

    def test_malformed_lines_skipped(self):
        lines = [
            "",
            "garbage",
            "24:00 INFO bad hour",
            "12:60 INFO bad minute",
            "9:05 INFO one digit hour",
            "12:30 INFO",
            "12:30 INFO   \n",
            "12:30",
            "ok line",
            "10:15 WARN kept",
        ]
        self.assertEqual(parse_lines(lines), [(10, "WARN", "kept")])

    def test_empty_input(self):
        self.assertEqual(parse_lines([]), [])


if __name__ == "__main__":
    unittest.main()
