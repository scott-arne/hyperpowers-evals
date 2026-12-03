import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:05 INFO server started\n", "23:59 ERROR disk  full"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "server started"), (23, "ERROR", "disk  full")],
        )

    def test_midnight(self):
        self.assertEqual(parse_lines(["00:00 WARN x"]), [(0, "WARN", "x")])

    def test_surrounding_whitespace_stripped(self):
        self.assertEqual(parse_lines(["  10:30 INFO hi  \n"]), [(10, "INFO", "hi")])

    def test_tab_separators(self):
        self.assertEqual(
            parse_lines(["09:15\tINFO\tstarted"]), [(9, "INFO", "started")]
        )

    def test_malformed_skipped(self):
        bad = [
            "",
            "garbage",
            "24:00 INFO late hour",
            "12:60 INFO bad minute",
            "9:05 INFO one digit hour",
            "09:5 INFO one digit minute",
            "09:05INFO nospace",
            "09:05 INFO",
            "09:05 INFO   ",
            "ab:cd INFO msg",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_malformed_mixed_with_good(self):
        lines = ["bad", "01:02 INFO ok", "25:00 INFO no", "03:04 WARN fine"]
        self.assertEqual(
            parse_lines(lines), [(1, "INFO", "ok"), (3, "WARN", "fine")]
        )


if __name__ == "__main__":
    unittest.main()
