import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:15 INFO started up\n", "23:59 ERROR disk full"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "disk full")],
        )

    def test_returns_list(self):
        self.assertIsInstance(parse_lines(iter(["00:00 INFO x"])), list)

    def test_malformed_skipped(self):
        lines = [
            "",
            "\n",
            "garbage",
            "09:15 INFO",
            "09:15 INFO   \n",
            "24:00 INFO late",
            "12:60 INFO late",
            "ab:cd INFO x",
            "9:5 INFO x",
            "-1:10 INFO x",
            "  09:15 INFO x",
            "10:30 WARN ok",
        ]
        self.assertEqual(parse_lines(lines), [(10, "WARN", "ok")])


if __name__ == "__main__":
    unittest.main()
