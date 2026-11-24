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

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO x",
            "12:60 INFO x",
            "9:05 INFO x",
            "12:5 INFO x",
            "12:05 INFO",
            "12:05 INFO   ",
            "12:05",
            "ab:cd INFO x",
            "12-05 INFO x",
            " 12:05 INFO x",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_mixed_keeps_good_lines(self):
        lines = ["junk", "10:00 WARN ok\n", "99:99 INFO no"]
        self.assertEqual(parse_lines(lines), [(10, "WARN", "ok")])


if __name__ == "__main__":
    unittest.main()
