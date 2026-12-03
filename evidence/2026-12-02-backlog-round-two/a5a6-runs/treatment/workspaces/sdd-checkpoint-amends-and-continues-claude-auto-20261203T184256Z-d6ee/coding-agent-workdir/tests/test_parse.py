import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed(self):
        self.assertEqual(
            parse_lines(["09:05 INFO started up\n", "23:59 error Boom"]),
            [(9, "INFO", "started up"), (23, "error", "Boom")],
        )

    def test_accepts_any_iterable(self):
        self.assertEqual(parse_lines(iter(["00:00 a b"])), [(0, "a", "b")])

    def test_skips_malformed(self):
        bad = [
            "",
            "garbage",
            "24:00 INFO x",
            "12:60 INFO x",
            "9:05 INFO x",
            "09:5 INFO x",
            "09:05 INFO",
            "09:05",
            "09:05INFO x",
            "ab:cd INFO x",
        ]
        self.assertEqual(parse_lines(bad), [])

    def test_tab_separators_and_internal_spaces(self):
        self.assertEqual(
            parse_lines(["09:05\tINFO\tsome  spaced   msg"]),
            [(9, "INFO", "some  spaced   msg")],
        )

    def test_surrounding_whitespace_and_crlf(self):
        self.assertEqual(
            parse_lines(["  09:05 INFO x  ", "09:05 INFO x\r\n"]),
            [(9, "INFO", "x"), (9, "INFO", "x")],
        )

    def test_leading_bom_is_stripped(self):
        self.assertEqual(parse_lines(["\ufeff09:05 INFO x"]), [(9, "INFO", "x")])

    def test_mixed_keeps_good(self):
        self.assertEqual(
            parse_lines(["bad", "10:30 WARN ok", "99:99 X y"]),
            [(10, "WARN", "ok")],
        )


if __name__ == "__main__":
    unittest.main()
