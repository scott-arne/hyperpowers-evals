import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_lines(self):
        lines = ["09:05 INFO started up\n", "23:59 ERROR disk full"]
        self.assertEqual(
            parse_lines(lines),
            [(9, "INFO", "started up"), (23, "ERROR", "disk full")],
        )

    def test_midnight(self):
        self.assertEqual(parse_lines(["00:00 WARN x"]), [(0, "WARN", "x")])

    def test_malformed_lines_skipped(self):
        bad = [
            "",
            "\n",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:05 INFO one digit hour",
            "12:5 INFO one digit minute",
            "12:00",
            "12:00 INFO",
            "12:00 INFO   \n",
            "12:00INFO nospace",
            "ab:cd INFO text",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_bad_lines_do_not_stop_good_ones(self):
        lines = ["junk", "01:02 INFO ok", "99:99 INFO no", "03:04 WARN fine"]
        self.assertEqual(
            parse_lines(lines), [(1, "INFO", "ok"), (3, "WARN", "fine")]
        )

    def test_message_keeps_inner_spacing(self):
        self.assertEqual(
            parse_lines(["10:00 INFO a  b c\r\n"]), [(10, "INFO", "a  b c")]
        )


if __name__ == "__main__":
    unittest.main()
