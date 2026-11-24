import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["00:00 INFO started\n", "23:59 ERROR disk  almost full\n"]
        self.assertEqual(
            parse_lines(lines),
            [(0, "INFO", "started"), (23, "ERROR", "disk  almost full")],
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["09:05 WARN x"])), [(9, "WARN", "x")])

    def test_malformed_lines_are_skipped(self):
        bad = [
            "",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "1:05 INFO short hour",
            "12:05 INFO",
            "12:05",
            "12:05INFO x",
            " 12:05 INFO leading space",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_non_ascii_digits_are_skipped(self):
        self.assertEqual(
            parse_lines(["1\u0662:05 INFO x", "12:0\u0665 INFO x"]), []
        )

    def test_bad_lines_do_not_stop_good_ones(self):
        lines = ["junk", "10:00 INFO ok", "25:00 INFO no", "11:30 WARN fine"]
        self.assertEqual(
            parse_lines(lines), [(10, "INFO", "ok"), (11, "WARN", "fine")]
        )


if __name__ == "__main__":
    unittest.main()
