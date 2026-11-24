import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR boom  \n", "00:00 warn x"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom"), (0, "warn", "x")],
        )

    def test_bad_time_skipped(self):
        self.assertEqual(parse_lines(["9:05 INFO hi", "ab:cd INFO hi", "09-05 INFO hi"]), [])

    def test_out_of_range_skipped(self):
        self.assertEqual(parse_lines(["24:00 INFO hi", "12:60 INFO hi"]), [])

    def test_missing_message_skipped(self):
        self.assertEqual(parse_lines(["10:00 INFO", "10:00 INFO   \n", "10:00"]), [])

    def test_blank_skipped(self):
        self.assertEqual(parse_lines(["", "\n", "   "]), [])

    def test_embedded_newline_skipped(self):
        self.assertEqual(parse_lines(["09:05 INFO multi\nline\n"]), [])

    def test_trailing_crlf_parses(self):
        self.assertEqual(parse_lines(["09:05 INFO ok\r\n"]), [(9, "INFO", "ok")])

    def test_mixed(self):
        self.assertEqual(parse_lines(["bad", "01:02 INFO ok", ""]), [(1, "INFO", "ok")])


if __name__ == "__main__":
    unittest.main()
