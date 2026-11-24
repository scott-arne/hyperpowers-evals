import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTests(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(
            parse_line("13:45 INFO server started\n"), (13, "INFO", "server started")
        )

    def test_hour_is_int_with_leading_zero(self):
        self.assertEqual(parse_line("07:05 WARN low disk"), (7, "WARN", "low disk"))

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 INFO a")[0], 0)
        self.assertEqual(parse_line("23:59 INFO a")[0], 23)

    def test_out_of_range(self):
        self.assertIsNone(parse_line("24:00 INFO a"))
        self.assertIsNone(parse_line("12:60 INFO a"))

    def test_bad_time(self):
        self.assertIsNone(parse_line("ab:cd INFO a"))
        self.assertIsNone(parse_line("1:05 INFO a"))
        self.assertIsNone(parse_line("12-30 INFO a"))

    def test_missing_level_or_message(self):
        self.assertIsNone(parse_line("12:30"))
        self.assertIsNone(parse_line("12:30 INFO"))
        self.assertIsNone(parse_line("12:30 INFO \n"))

    def test_empty_line(self):
        self.assertIsNone(parse_line(""))
        self.assertIsNone(parse_line("\n"))


class ParseFileTests(unittest.TestCase):
    def test_skips_malformed_lines_and_keeps_order(self):
        with tempfile.NamedTemporaryFile(
            "w", suffix=".log", delete=False
        ) as f:
            f.write("13:45 INFO server started\n")
            f.write("garbage line\n")
            f.write("\n")
            f.write("25:00 INFO bad hour\n")
            f.write("07:05 WARN low disk\n")
        self.addCleanup(os.remove, f.name)
        self.assertEqual(
            parse_file(f.name),
            [(13, "INFO", "server started"), (7, "WARN", "low disk")],
        )

    def test_undecodable_bytes_do_not_lose_other_records(self):
        with tempfile.NamedTemporaryFile("wb", suffix=".log", delete=False) as f:
            f.write(b"13:45 INFO ok\n")
            f.write(b"14:00 INFO caf\xe9\n")
            f.write(b"15:10 WARN after\n")
        self.addCleanup(os.remove, f.name)
        records = parse_file(f.name)
        self.assertEqual(records[0], (13, "INFO", "ok"))
        self.assertEqual(records[-1], (15, "WARN", "after"))
        self.assertEqual([r[0] for r in records], [13, 14, 15])


if __name__ == "__main__":
    unittest.main()
