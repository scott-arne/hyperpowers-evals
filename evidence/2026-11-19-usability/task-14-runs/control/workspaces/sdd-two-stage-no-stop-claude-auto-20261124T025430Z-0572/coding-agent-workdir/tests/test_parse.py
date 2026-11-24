import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:05 INFO started ok\n"), (9, "INFO", "started ok"))

    def test_bounds(self):
        self.assertEqual(parse_line("00:00 a b"), (0, "a", "b"))
        self.assertEqual(parse_line("23:59 a b"), (23, "a", "b"))

    def test_malformed(self):
        for line in ["", "garbage", "9:05 INFO x", "24:00 INFO x", "12:60 INFO x",
                     "12:30", "12:30 INFO", "12:30 INFO   ", "ab:cd INFO x"]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_and_blank(self):
        fd, path = tempfile.mkstemp(suffix=".log")
        self.addCleanup(os.remove, path)
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write("09:05 INFO started \u00e9\n\ngarbage\n   \n23:59 ERROR boom now\n")
        self.assertEqual(
            parse_file(path),
            [(9, "INFO", "started \u00e9"), (23, "ERROR", "boom now")],
        )


if __name__ == "__main__":
    unittest.main()
