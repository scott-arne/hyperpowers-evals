import os
import tempfile
import unittest

from logstats.parse import parse_file
from logstats.report import hourly_counts, render_table


class EndToEndTests(unittest.TestCase):
    def test_file_to_table(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "t.log")
            with open(path, "w", encoding="utf-8") as f:
                f.write(
                    "10:05 INFO a\n"
                    "garbage\n"
                    "09:15 ERROR b\n"
                    "10:30 WARN c\n"
                    "25:00 INFO bad\n"
                )
            out = render_table(hourly_counts(parse_file(path)))
        self.assertEqual(out, "09  1\n10  2")
