import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_line(self):
        self.assertEqual(
            parse_lines(["09:05 INFO service started\n"]),
            [(9, "INFO", "service started")],
        )

    def test_boundaries(self):
        self.assertEqual(
            parse_lines(["00:00 WARN a", "23:59 ERROR b"]),
            [(0, "WARN", "a"), (23, "ERROR", "b")],
        )

    def test_last_line_without_newline(self):
        self.assertEqual(parse_lines(["10:00 INFO x"]), [(10, "INFO", "x")])

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO x",
            "12:60 INFO x",
            "9:05 INFO x",
            "12:5 INFO x",
            "12:05INFO x",
            "12:05 INFO",
            "12:05 INFO   \n",
            "12:05",
            "ab:cd INFO x",
        ]
        for line in bad:
            with self.subTest(line=line):
                self.assertEqual(parse_lines([line]), [])

    def test_crlf_line_ending(self):
        self.assertEqual(
            parse_lines(["09:05 INFO a\r\n"]), [(9, "INFO", "a")]
        )

    def test_tab_separators(self):
        self.assertEqual(
            parse_lines(["23:00\tERR\tc"]), [(23, "ERR", "c")]
        )

    def test_mixed_keeps_good_in_order(self):
        lines = ["01:00 INFO a\n", "bad\n", "02:30 ERROR b c\n"]
        self.assertEqual(
            parse_lines(lines),
            [(1, "INFO", "a"), (2, "ERROR", "b c")],
        )

    def test_returns_list(self):
        self.assertIsInstance(parse_lines(iter([])), list)


if __name__ == "__main__":
    unittest.main()
