import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_boundaries(self):
        self.assertEqual(parse_lines(["00:00 a b"]), [(0, "a", "b")])

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["01:02 WARN x"])), [(1, "WARN", "x")])

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO minute",
            "1:05 INFO short",
            "12:5 INFO short",
            "ab:cd INFO letters",
            "12:00 INFO",
            "12:00",
            "12:00  INFO double space",
            " 12:00 INFO leading space",
            "12:00INFO nospace",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_bad_lines_do_not_stop_good_ones(self):
        lines = ["junk", "10:00 INFO ok", "99:99 INFO bad", "11:30 WARN fine"]
        self.assertEqual(
            parse_lines(lines), [(10, "INFO", "ok"), (11, "WARN", "fine")]
        )


if __name__ == "__main__":
    unittest.main()
