import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:15 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            list(parse_lines(lines)),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_malformed_skipped(self):
        lines = [
            "",
            "\n",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:15 INFO one digit hour",
            "12:00 INFO",
            "12:00  INFO double space",
            "12:00 INFO ",
            "12:00INFO nospace",
            "ab:cd INFO x",
            "10:30 WARN ok",
        ]
        self.assertEqual(list(parse_lines(lines)), [(10, "WARN", "ok")])

    def test_non_ascii_digits_skipped(self):
        lines = ["0\u0663:5\u0660 INFO x", "10:30 WARN ok"]
        self.assertEqual(list(parse_lines(lines)), [(10, "WARN", "ok")])


if __name__ == "__main__":
    unittest.main()
