import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTests(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:05 INFO started\n"), (9, "INFO", "started"))

    def test_message_with_spaces(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full now"),
            (23, "ERROR", "disk is full now"),
        )

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 INFO x"), (0, "INFO", "x"))

    def test_malformed_returns_none(self):
        for line in [
            "",
            "\n",
            "garbage",
            "09:05 INFO",
            "09:05",
            "9:05 INFO msg",
            "09:5 INFO msg",
            "ab:cd INFO msg",
            "24:00 INFO msg",
            "12:60 INFO msg",
            "09:05:11 INFO msg",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTests(unittest.TestCase):
    def test_skips_malformed_and_keeps_order(self):
        content = (
            "09:05 INFO started\n"
            "garbage\n"
            "\n"
            "10:30 ERROR disk is full\n"
            "25:00 INFO bad hour\n"
            "23:59 WARN last"
        )
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w") as f:
                f.write(content)
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started"), (10, "ERROR", "disk is full"), (23, "WARN", "last")],
            )

    def test_undecodable_bytes_do_not_lose_other_lines(self):
        content = b"09:05 INFO ok\n10:00 WARN caf\xe9\n\xff\xfe garbage\n11:00 INFO end\n"
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(content)
            records = parse_file(path)
        self.assertEqual(records[0], (9, "INFO", "ok"))
        self.assertEqual(records[1], (10, "WARN", "caf�"))
        self.assertEqual(records[-1], (11, "INFO", "end"))
        self.assertEqual(len(records), 3)


if __name__ == "__main__":
    unittest.main()
