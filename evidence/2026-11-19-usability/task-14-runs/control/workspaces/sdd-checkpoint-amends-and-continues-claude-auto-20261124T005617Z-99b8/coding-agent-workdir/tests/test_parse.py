import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR boom\r\n", "00:00 WARN x"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom"), (0, "WARN", "x")],
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["01:02 A b"])), [(1, "A", "b")])

    def test_malformed_lines_skipped(self):
        lines = [
            "",
            "\n",
            "   ",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:05 INFO short hour",
            "09:5 INFO short minute",
            "09:05",
            "09:05 INFO",
            "09:05 INFO ",
            "09:05  INFO double space",
            "09:05INFO nospace",
            "garbage",
        ]
        self.assertEqual(parse_lines(lines), [])

    def test_mixed_keeps_good_lines_in_order(self):
        lines = ["10:00 INFO a", "bad", "11:30 WARN b c"]
        self.assertEqual(
            parse_lines(lines), [(10, "INFO", "a"), (11, "WARN", "b c")]
        )


if __name__ == "__main__":
    unittest.main()
