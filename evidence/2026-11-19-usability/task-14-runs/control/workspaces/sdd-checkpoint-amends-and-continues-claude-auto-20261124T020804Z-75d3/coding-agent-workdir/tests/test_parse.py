import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:15 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            list(parse_lines(lines)),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_hour_is_int_and_bounds(self):
        self.assertEqual(list(parse_lines(["00:00 INFO x"])), [(0, "INFO", "x")])

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO x",
            "12:60 INFO x",
            "1:05 INFO x",
            "ab:cd INFO x",
            "12:30",
            "12:30 INFO",
            "12:30 INFO   \n",
            "12:30INFO x",
        ]
        self.assertEqual(list(parse_lines(bad)), [])

    def test_bad_lines_do_not_stop_good_ones(self):
        lines = ["junk", "01:02 WARN a b c", "99:99 INFO x", "02:03 INFO d"]
        self.assertEqual(
            list(parse_lines(lines)),
            [(1, "WARN", "a b c"), (2, "INFO", "d")],
        )


if __name__ == "__main__":
    unittest.main()
