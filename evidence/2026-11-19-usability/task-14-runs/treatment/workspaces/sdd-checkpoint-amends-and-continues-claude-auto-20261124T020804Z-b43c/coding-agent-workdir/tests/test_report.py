import unittest

from hourly.parse import parse_lines
from hourly.report import format_jsonl, hourly_counts


class HourlyCountsTest(unittest.TestCase):
    def test_empty_gives_24_zero_pairs(self):
        self.assertEqual(hourly_counts([]), [(h, 0) for h in range(24)])

    def test_counts_land_in_right_hours(self):
        records = [(9, "INFO", "a"), (9, "WARN", "b"), (11, "ERROR", "c")]
        counts = dict(hourly_counts(records))
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[11], 1)
        self.assertEqual(sum(counts.values()), 3)
        self.assertEqual(len(counts), 24)


class FormatJsonlTest(unittest.TestCase):
    def test_exact_line_format(self):
        self.assertEqual(format_jsonl([(9, 2)]), '{"hour": 9, "count": 2}\n')


class EndToEndTest(unittest.TestCase):
    def test_raw_lines_to_report(self):
        lines = [
            "09:15 INFO started",
            "09:45 WARN slow",
            "not a log line",
            "23:59 ERROR boom",
        ]
        out = format_jsonl(hourly_counts(parse_lines(lines)))
        rows = out.splitlines()
        self.assertEqual(len(rows), 24)
        self.assertTrue(out.endswith("\n"))
        self.assertEqual(rows[0], '{"hour": 0, "count": 0}')
        self.assertEqual(rows[9], '{"hour": 9, "count": 2}')
        self.assertEqual(rows[23], '{"hour": 23, "count": 1}')


if __name__ == "__main__":
    unittest.main()
