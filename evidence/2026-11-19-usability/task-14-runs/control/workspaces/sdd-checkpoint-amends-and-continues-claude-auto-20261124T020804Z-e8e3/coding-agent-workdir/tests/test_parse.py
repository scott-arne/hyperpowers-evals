import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_midnight(self):
        self.assertEqual(parse_lines(["00:00 WARN x"]), [(0, "WARN", "x")])

    def test_malformed_lines_skipped(self):
        lines = [
            "\n",
            "",
            "24:00 INFO late",
            "9:05 INFO short hour",
            "10:60 INFO bad minute",
            "10:30\n",
            "10:30 INFO\n",
            "garbage",
            "10:30INFO nospace",
            "11:00 INFO ok",
        ]
        self.assertEqual(parse_lines(lines), [(11, "INFO", "ok")])

    def test_accepts_any_iterable(self):
        self.assertEqual(
            parse_lines(iter(["01:02 DEBUG hi"])), [(1, "DEBUG", "hi")]
        )


if __name__ == "__main__":
    unittest.main()
