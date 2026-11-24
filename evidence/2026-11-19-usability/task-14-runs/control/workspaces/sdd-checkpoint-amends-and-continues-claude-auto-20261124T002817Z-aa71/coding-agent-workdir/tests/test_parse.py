import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_midnight(self):
        self.assertEqual(parse_lines(["00:00 WARN x"]), [(0, "WARN", "x")])

    def test_message_spaces_preserved(self):
        self.assertEqual(
            parse_lines(["10:00 INFO a  b   c"]), [(10, "INFO", "a  b   c")]
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["01:02 INFO ok"])), [(1, "INFO", "ok")])

    def test_skips_malformed(self):
        bad = [
            "24:00 INFO bad hour",
            "12:60 INFO bad minute",
            "12:30 INFO",
            "12:30",
            "garbage",
            "",
            "   \n",
            "9:05 INFO one digit hour",
            "12:30INFO nospace",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_mixed_skips_only_bad(self):
        lines = ["garbage", "08:15 INFO good", "25:00 INFO bad"]
        self.assertEqual(parse_lines(lines), [(8, "INFO", "good")])


if __name__ == "__main__":
    unittest.main()
