import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR disk full"]
        self.assertEqual(
            list(parse_lines(lines)),
            [(9, "INFO", "started up"), (23, "ERROR", "disk full")],
        )

    def test_boundaries(self):
        self.assertEqual(list(parse_lines(["00:00 INFO x"])), [(0, "INFO", "x")])

    def test_malformed_lines_skipped(self):
        lines = [
            "24:00 INFO bad hour\n",
            "12:60 INFO bad minute\n",
            "garbage\n",
            "\n",
            "12:30 INFO\n",
            "12:30\n",
            "1:30 INFO short hour\n",
            "12:30INFO nospace\n",
            "12:30 INFO ok\n",
        ]
        self.assertEqual(list(parse_lines(lines)), [(12, "INFO", "ok")])

    def test_non_ascii_digits_and_space_skipped(self):
        lines = ["1\u0663:00 INFO x", "12:30\u00a0INFO x", "12:30 INFO ok"]
        self.assertEqual(list(parse_lines(lines)), [(12, "INFO", "ok")])


if __name__ == "__main__":
    unittest.main()
