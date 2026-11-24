import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTests(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:15 INFO started"), (9, "INFO", "started"))

    def test_message_with_spaces_and_newline(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full\n"),
            (23, "ERROR", "disk is full"),
        )

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 INFO x"), (0, "INFO", "x"))

    def test_malformed_returns_none(self):
        for line in [
            "",
            "\n",
            "garbage",
            "09:15",
            "09:15 INFO",
            "ab:cd INFO msg",
            "24:00 INFO msg",
            "12:60 INFO msg",
            "9:15 INFO msg",
            "-1:15 INFO msg",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTests(unittest.TestCase):
    def test_skips_malformed_lines_in_order(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "app.log")
            with open(path, "w", encoding="utf-8") as f:
                f.write(
                    "09:15 INFO started\n"
                    "garbage\n"
                    "\n"
                    "24:00 INFO bad hour\n"
                    "23:59 ERROR disk is full\n"
                    "09:15\n"
                )
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started"), (23, "ERROR", "disk is full")],
            )

    def test_empty_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "empty.log")
            open(path, "w", encoding="utf-8").close()
            self.assertEqual(parse_file(path), [])


if __name__ == "__main__":
    unittest.main()


class ParseFileEncodingTests(unittest.TestCase):
    def _write(self, data):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        path = os.path.join(d.name, "t.log")
        with open(path, "wb") as f:
            f.write(data)
        return path

    def test_bad_byte_mid_file_keeps_good_lines(self):
        path = self._write(
            b"09:15 INFO a\n10:00 INFO caf\xe9\n11:00 INFO b\n"
        )
        hours = [r[0] for r in parse_file(path)]
        self.assertEqual(hours, [9, 10, 11])

    def test_utf8_bom_first_line_kept(self):
        path = self._write(b"\xef\xbb\xbf09:15 INFO a\n10:00 INFO b\n")
        self.assertEqual(
            parse_file(path), [(9, "INFO", "a"), (10, "INFO", "b")]
        )
