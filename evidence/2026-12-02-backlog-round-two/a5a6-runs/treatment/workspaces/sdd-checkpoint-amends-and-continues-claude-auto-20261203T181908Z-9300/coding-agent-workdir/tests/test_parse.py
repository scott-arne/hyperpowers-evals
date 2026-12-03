import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_line(self):
        self.assertEqual(
            parse_lines(["09:30 INFO server started\n"]),
            [(9, "INFO", "server started")],
        )

    def test_multiple_lines_and_any_iterable(self):
        lines = iter(["00:00 WARN a", "23:59 ERROR b c"])
        self.assertEqual(
            parse_lines(lines), [(0, "WARN", "a"), (23, "ERROR", "b c")]
        )

    def test_skips_malformed_lines(self):
        lines = [
            "",
            "\n",
            "garbage",
            "24:00 INFO bad hour",
            "12:60 INFO bad minute",
            "9:30 INFO short hour",
            "12:30 INFO",
            "12:30",
            "ab:cd INFO x",
            "12:30 INFO ok",
        ]
        self.assertEqual(parse_lines(lines), [(12, "INFO", "ok")])


if __name__ == "__main__":
    unittest.main()
