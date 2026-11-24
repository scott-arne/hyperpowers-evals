import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_well_formed(self):
        self.assertEqual(
            parse_line("09:05 ERROR disk full"), (9, "ERROR", "disk full")
        )

    def test_message_with_many_spaces(self):
        self.assertEqual(
            parse_line("23:59 INFO a b  c d"), (23, "INFO", "a b  c d")
        )

    def test_trailing_newline_stripped(self):
        self.assertEqual(parse_line("00:00 WARN hi\n"), (0, "WARN", "hi"))

    def test_hour_is_int(self):
        self.assertIsInstance(parse_line("07:30 INFO x")[0], int)

    def test_leading_whitespace_is_accepted(self):
        self.assertEqual(parse_line("  09:05 INFO x"), (9, "INFO", "x"))

    def test_tab_separator_is_malformed(self):
        self.assertIsNone(parse_line("09:05\tINFO x"))

    def test_crlf_line_ending_stripped(self):
        self.assertEqual(parse_line("09:05 INFO x\r\n"), (9, "INFO", "x"))

    def test_malformed_returns_none(self):
        for line in [
            "",
            "\n",
            "garbage",
            "9:05 INFO x",
            "09:5 INFO x",
            "24:00 INFO x",
            "12:60 INFO x",
            "ab:cd INFO x",
            "12:30",
            "12:30 INFO",
            "12:30 INFO   ",
            "12:30INFO x",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def _write(self, text):
        handle = tempfile.NamedTemporaryFile(
            "w", encoding="utf-8", suffix=".log", delete=False
        )
        self.addCleanup(os.remove, handle.name)
        with handle:
            handle.write(text)
        return handle.name

    def test_records_in_file_order_skipping_malformed(self):
        path = self._write(
            "09:05 ERROR disk full\n"
            "garbage\n"
            "10:00 INFO ok é\n"
            "\n"
            "25:00 INFO bad hour\n"
            "09:07 WARN last"
        )
        self.assertEqual(
            parse_file(path),
            [
                (9, "ERROR", "disk full"),
                (10, "INFO", "ok é"),
                (9, "WARN", "last"),
            ],
        )

    def test_invalid_utf8_byte_does_not_lose_other_lines(self):
        handle = tempfile.NamedTemporaryFile(suffix=".log", delete=False)
        self.addCleanup(os.remove, handle.name)
        with handle:
            handle.write(
                b"09:05 ERROR ok\n10:00 INFO \xff bad\n11:00 INFO after\n"
            )
        self.assertEqual(
            parse_file(handle.name),
            [
                (9, "ERROR", "ok"),
                (10, "INFO", "\ufffd bad"),
                (11, "INFO", "after"),
            ],
        )

    def test_empty_file(self):
        self.assertEqual(parse_file(self._write("")), [])


if __name__ == "__main__":
    unittest.main()
