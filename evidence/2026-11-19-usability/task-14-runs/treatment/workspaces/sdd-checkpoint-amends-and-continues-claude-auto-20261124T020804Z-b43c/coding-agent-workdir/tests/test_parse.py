import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_line(self):
        self.assertEqual(
            list(parse_lines(["09:05 ERROR disk full\n"])),
            [(9, "ERROR", "disk full")],
        )

    def test_bounds(self):
        self.assertEqual(
            list(parse_lines(["00:00 INFO a", "23:59 WARN b"])),
            [(0, "INFO", "a"), (23, "WARN", "b")],
        )

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO x",
            "12:60 INFO x",
            "9:05 INFO x",
            "12:05 INFO",
            "12:05",
            "ab:cd INFO x",
            "12:05INFO x",
        ]
        self.assertEqual(list(parse_lines(bad)), [])

    def test_non_ascii_digit_skipped(self):
        self.assertEqual(list(parse_lines(["1\uff11:05 INFO x"])), [])

    def test_blank_message_skipped(self):
        self.assertEqual(
            list(parse_lines(["12:05 INFO  ", "12:05 INFO \t\n"])), []
        )

    def test_crlf_line_ending(self):
        self.assertEqual(
            list(parse_lines(["12:05 INFO x\r\n"])), [(12, "INFO", "x")]
        )

    def test_tab_separator_skipped(self):
        self.assertEqual(list(parse_lines(["12:05\tINFO x"])), [])

    def test_mixed_keeps_good_in_order(self):
        lines = ["01:00 INFO a", "bad", "02:00 WARN b"]
        self.assertEqual(
            list(parse_lines(lines)), [(1, "INFO", "a"), (2, "WARN", "b")]
        )


if __name__ == "__main__":
    unittest.main()
