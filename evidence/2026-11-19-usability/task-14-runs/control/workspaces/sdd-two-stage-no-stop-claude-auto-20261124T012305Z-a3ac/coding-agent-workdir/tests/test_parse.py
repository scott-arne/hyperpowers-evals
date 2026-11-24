import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineValid(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(parse_line("09:15 INFO started"), (9, "INFO", "started"))

    def test_message_with_spaces(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full now"),
            (23, "ERROR", "disk is full now"),
        )

    def test_trailing_newline_ignored(self):
        self.assertEqual(parse_line("00:00 WARN hi\n"), (0, "WARN", "hi"))

    def test_hour_is_int(self):
        self.assertIsInstance(parse_line("07:05 INFO x")[0], int)


class ParseLineMalformed(unittest.TestCase):
    def test_malformed_returns_none(self):
        cases = {
            "empty": "",
            "blank": "\n",
            "no_colon": "0915 INFO x",
            "one_digit_hour": "9:15 INFO x",
            "one_digit_minute": "09:5 INFO x",
            "three_digit_hour": "009:15 INFO x",
            "non_digit": "ab:cd INFO x",
            "hour_24": "24:00 INFO x",
            "minute_60": "12:60 INFO x",
            "missing_level": "12:30",
            "missing_level_trailing_space": "12:30 ",
            "missing_message": "12:30 INFO",
            "empty_message": "12:30 INFO \n",
            "negative_hour": "-1:30 INFO x",
            "no_space_after_time": "12:30INFO x",
            "double_space_after_time": "12:30  INFO x",
        }
        for name, line in cases.items():
            with self.subTest(name):
                self.assertIsNone(parse_line(line))


class ParseFile(unittest.TestCase):
    def test_skips_malformed_keeps_order(self):
        content = (
            "09:15 INFO started\n"
            "garbage line\n"
            "10:00 ERROR disk full\n"
            "25:00 INFO bad hour\n"
            "\n"
            "10:30 WARN caf\u00e9 slow"
        )
        fd, path = tempfile.mkstemp(suffix=".log")
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(content)
        self.assertEqual(
            parse_file(path),
            [
                (9, "INFO", "started"),
                (10, "ERROR", "disk full"),
                (10, "WARN", "caf\u00e9 slow"),
            ],
        )

    def test_bom_and_undecodable_line(self):
        data = (
            b"\xef\xbb\xbf09:15 INFO started\n"
            b"10:00 INFO caf\xe9\n"
            b"11:30 ERROR done\n"
        )
        fd, path = tempfile.mkstemp(suffix=".log")
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "wb") as f:
            f.write(data)
        self.assertEqual(
            parse_file(path),
            [
                (9, "INFO", "started"),
                (10, "INFO", "caf\ufffd"),
                (11, "ERROR", "done"),
            ],
        )


if __name__ == "__main__":
    unittest.main()
