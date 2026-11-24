import os
import tempfile
import unittest

from logstats.parse import parse_file
from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
        ]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})


class RenderTableTest(unittest.TestCase):
    def test_sorted_and_padded(self):
        self.assertEqual(render_table({14: 1, 9: 22, 0: 3}), "00  3\n09  22\n14  1")

    def test_empty(self):
        self.assertEqual(render_table({}), "")


class EndToEndTest(unittest.TestCase):
    def test_file_to_table(self):
        content = (
            "09:05 INFO a\n"
            "garbage\n"
            "09:30 ERROR b\n"
            "14:00 INFO c\n"
            "00:01 WARN d\n"
        )
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w") as f:
                f.write(content)
            table = render_table(hourly_counts(parse_file(path)))
        self.assertEqual(table, "00  1\n09  2\n14  1")


if __name__ == "__main__":
    unittest.main()
