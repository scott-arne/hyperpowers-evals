import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR disk full"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "disk full")],
        )

    def test_returns_list_from_any_iterable(self):
        self.assertEqual(parse_lines(iter(["00:00 WARN x"])), [(0, "WARN", "x")])

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:05 INFO one digit hour",
            "12:5 INFO one digit minute",
            "12:05 INFO",
            "12:05",
            "12:05 INFO   ",
            "ab:cd INFO text",
            " 12:05 INFO leading space",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_bad_lines_do_not_stop_good_ones(self):
        lines = ["nonsense", "10:00 INFO ok", "99:99 INFO no", "11:30 WARN fine"]
        self.assertEqual(
            parse_lines(lines), [(10, "INFO", "ok"), (11, "WARN", "fine")]
        )


if __name__ == "__main__":
    unittest.main()
