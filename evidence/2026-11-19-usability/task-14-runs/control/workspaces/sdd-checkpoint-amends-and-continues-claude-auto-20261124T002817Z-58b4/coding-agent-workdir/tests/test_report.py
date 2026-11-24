import json
import unittest

from hourly.parse import parse_lines
from hourly.report import report_lines


class ReportLinesTest(unittest.TestCase):
    def test_empty_gives_24_zero_lines(self):
        lines = report_lines([])
        self.assertEqual(len(lines), 24)
        for h, line in enumerate(lines):
            self.assertEqual(json.loads(line), {"hour": h, "count": 0})

    def test_counts_across_hours_and_levels(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (9, "INFO", "c"),
            (0, "WARN", "d"),
            (23, "ERROR", "e"),
        ]
        counts = {json.loads(l)["hour"]: json.loads(l)["count"] for l in report_lines(records)}
        self.assertEqual(counts[9], 3)
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[23], 1)
        self.assertEqual(counts[10], 0)
        self.assertEqual(sum(counts.values()), 5)

    def test_hour_order(self):
        records = [(23, "INFO", "x"), (3, "INFO", "y")]
        hours = [json.loads(l)["hour"] for l in report_lines(records)]
        self.assertEqual(hours, list(range(24)))

    def test_each_line_has_exactly_hour_and_count(self):
        for line in report_lines([(5, "INFO", "x")]):
            obj = json.loads(line)
            self.assertIsInstance(obj, dict)
            self.assertEqual(set(obj), {"hour", "count"})

    def test_exact_line_format(self):
        lines = report_lines([(9, "INFO", "x")])
        self.assertEqual(lines[9], '{"hour": 9, "count": 1}')

    def test_parse_and_report_end_to_end(self):
        input_lines = [
            "09:30 INFO message one",
            "09:45 ERROR message two",
            "malformed line should be skipped",
            "23:59 WARN final message",
        ]
        parsed = parse_lines(input_lines)
        self.assertEqual(len(parsed), 3)
        lines = report_lines(parsed)
        self.assertEqual(len(lines), 24)
        counts = {json.loads(l)["hour"]: json.loads(l)["count"] for l in lines}
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
