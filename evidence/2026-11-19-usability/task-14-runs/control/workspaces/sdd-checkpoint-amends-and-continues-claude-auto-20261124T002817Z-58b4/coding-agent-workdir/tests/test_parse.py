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
            "9:05 INFO short hour",
            "24:00 INFO bad hour",
            "12:60 INFO bad minute",
            "12:30 INFO",
            "12:30 INFO ",
            "12:30  INFO extra space",
            "ab:cd INFO letters",
            "12:30INFO nospace",
            "10:00 WARN ok\n",
        ]
        self.assertEqual(parse_lines(lines), [(10, "WARN", "ok")])

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["00:00 A b"])), [(0, "A", "b")])


if __name__ == "__main__":
    unittest.main()
