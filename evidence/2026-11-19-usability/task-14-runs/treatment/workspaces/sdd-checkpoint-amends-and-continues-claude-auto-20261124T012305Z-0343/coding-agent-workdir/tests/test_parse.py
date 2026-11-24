import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started\n", "23:59 error disk is full\n"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started"), (23, "error", "disk is full")],
        )

    def test_last_line_without_newline(self):
        self.assertEqual(parse_lines(["00:00 warn x"]), [(0, "warn", "x")])

    def test_crlf_line_ending(self):
        self.assertEqual(
            parse_lines(["10:15 info disk is full\r\n"]),
            [(10, "info", "disk is full")],
        )

    def test_message_keeps_internal_spaces(self):
        self.assertEqual(
            parse_lines(["08:00 warn retry  in 5s"]),
            [(8, "warn", "retry  in 5s")],
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["01:02 info hi"])), [(1, "info", "hi")])

    def test_skips_bad_hour(self):
        self.assertEqual(parse_lines(["24:00 info hi\n", "9:00 info hi\n"]), [])

    def test_skips_bad_minute(self):
        self.assertEqual(parse_lines(["10:60 info hi\n", "10:5 info hi\n"]), [])

    def test_skips_missing_message(self):
        self.assertEqual(parse_lines(["10:00 info\n", "10:00 info \n"]), [])

    def test_skips_blank_and_garbage(self):
        self.assertEqual(parse_lines(["\n", "", "   \n", "garbage\n"]), [])

    def test_mixed_keeps_only_good(self):
        lines = ["bad\n", "12:30 info ok\n", "99:99 info no\n"]
        self.assertEqual(parse_lines(lines), [(12, "info", "ok")])


if __name__ == "__main__":
    unittest.main()
