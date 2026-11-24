import os
import tempfile
import unittest

from logstats.parse import parse_file
from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_counts_per_hour(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
        ]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_only_hours_with_records(self):
        result = hourly_counts([(0, "INFO", "x")])
        self.assertEqual(result, {0: 1})
        self.assertIsInstance(result, dict)

    def test_accepts_iterator(self):
        self.assertEqual(hourly_counts(iter([(3, "INFO", "x")])), {3: 1})


class RenderTableTests(unittest.TestCase):
    def test_sorted_padded_rows(self):
        counts = {14: 1, 9: 3, 0: 2}
        self.assertEqual(render_table(counts), "00  2\n09  3\n14  1")

    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_no_trailing_newline(self):
        self.assertEqual(render_table({23: 10}), "23  10")


class EndToEndTest(unittest.TestCase):
    def test_file_to_table(self):
        content = "09:15 INFO a\ngarbage\n09:45 ERROR b\n14:00 INFO c\n"
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
            table = render_table(hourly_counts(parse_file(path)))
        self.assertEqual(table, "09  2\n14  1")


if __name__ == "__main__":
    unittest.main()
