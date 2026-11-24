import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        lines = ["09:15 INFO started up\n", "23:59 ERROR boom"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "boom")],
        )

    def test_boundaries(self):
        self.assertEqual(parse_lines(["00:00 INFO x"]), [(0, "INFO", "x")])

    def test_malformed_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO x",
            "12:60 INFO x",
            "9:15 INFO x",
            "ab:cd INFO x",
            "12:15",
            "12:15 INFO",
            "12:15 INFO \n",
            "12:15INFO x",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_non_ascii_digits_skipped(self):
        self.assertEqual(parse_lines(["0\u0669:15 INFO x"]), [])
        self.assertEqual(parse_lines(["12:\u06615 INFO x"]), [])

    def test_double_space_before_message_skipped(self):
        self.assertEqual(parse_lines(["12:15 INFO  x"]), [])

    def test_crlf_line(self):
        self.assertEqual(parse_lines(["12:15 INFO x\r\n"]), [(12, "INFO", "x")])

    def test_mixed(self):
        self.assertEqual(
            parse_lines(["bad", "01:02 WARN ok fine", "99:99 X y"]),
            [(1, "WARN", "ok fine")],
        )


if __name__ == "__main__":
    unittest.main()
