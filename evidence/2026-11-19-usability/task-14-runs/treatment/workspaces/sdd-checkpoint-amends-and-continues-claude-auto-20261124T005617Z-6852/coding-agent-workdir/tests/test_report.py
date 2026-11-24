import json
import unittest

from hourly.parse import parse_lines
from hourly.report import hourly_counts, format_report


class HourlyCountsTest(unittest.TestCase):
    def test_empty_input(self):
        """Empty input yields all zeros."""
        counts = hourly_counts([])
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts, [0] * 24)

    def test_single_record(self):
        """Single record increments the right hour."""
        records = [(5, "INFO", "message")]
        counts = hourly_counts(records)
        self.assertEqual(counts[5], 1)
        self.assertEqual(sum(counts), 1)

    def test_multiple_records_same_hour(self):
        """Multiple records in same hour increment count."""
        records = [(5, "INFO", "msg1"), (5, "WARN", "msg2"), (5, "ERROR", "msg3")]
        counts = hourly_counts(records)
        self.assertEqual(counts[5], 3)

    def test_records_across_hours(self):
        """Records are counted in correct hours."""
        records = [
            (0, "INFO", "midnight"),
            (5, "INFO", "early"),
            (12, "INFO", "noon"),
            (23, "INFO", "late"),
        ]
        counts = hourly_counts(records)
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[5], 1)
        self.assertEqual(counts[12], 1)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts), 4)


class FormatReportTest(unittest.TestCase):
    def test_empty_input(self):
        """Empty input yields 24 zero-count lines."""
        result = format_report([])
        lines = result.split("\n")
        # 24 lines + trailing newline gives 25 pieces; the last is empty.
        self.assertEqual(len(lines), 25)
        self.assertEqual(lines[-1], "")
        self.assertEqual(lines[0], '{"hour": 0, "count": 0}')
        for i in range(24):
            obj = json.loads(lines[i])
            self.assertEqual(obj["hour"], i)
            self.assertEqual(obj["count"], 0)

    def test_single_record(self):
        """Single record appears in correct hour."""
        records = [(5, "INFO", "message")]
        result = format_report(records)
        lines = result.split("\n")
        # 24 lines + trailing newline gives 25 pieces; the last is empty.
        self.assertEqual(len(lines), 25)
        self.assertEqual(lines[5], '{"hour": 5, "count": 1}')
        obj = json.loads(lines[5])
        self.assertEqual(obj["hour"], 5)
        self.assertEqual(obj["count"], 1)

    def test_lines_ordered_0_to_23(self):
        """Lines are ordered 0-23."""
        records = [(23, "INFO", "x"), (0, "INFO", "y"), (5, "INFO", "z")]
        result = format_report(records)
        lines = result.split("\n")
        for i in range(24):
            obj = json.loads(lines[i])
            self.assertEqual(obj["hour"], i)

    def test_line_format(self):
        """Each line is valid JSON with exactly hour and count keys."""
        records = [(3, "INFO", "msg"), (3, "WARN", "msg2")]
        result = format_report(records)
        lines = result.split("\n")
        for i in range(24):
            obj = json.loads(lines[i])
            self.assertEqual(set(obj.keys()), {"hour", "count"})
            self.assertIsInstance(obj["hour"], int)
            self.assertIsInstance(obj["count"], int)

    def test_exact_line_with_count(self):
        """Exact string for a non-empty hour."""
        records = [(1, "INFO", "a"), (1, "INFO", "b")]
        lines = format_report(records).split("\n")
        self.assertEqual(lines[1], '{"hour": 1, "count": 2}')

    def test_parse_to_report_end_to_end(self):
        """parse_lines output feeds format_report."""
        raw = ["01:00 INFO a\n", "01:30 WARN b\r\n", "bad line", "23:59 ERROR c"]
        lines = format_report(parse_lines(raw)).split("\n")
        self.assertEqual(lines[1], '{"hour": 1, "count": 2}')
        self.assertEqual(lines[23], '{"hour": 23, "count": 1}')
        self.assertEqual(sum(json.loads(l)["count"] for l in lines[:24]), 3)

    def test_ends_with_newline(self):
        """Report ends with exactly one newline."""
        records = [(5, "INFO", "msg")]
        result = format_report(records)
        self.assertTrue(result.endswith("\n"))
        self.assertFalse(result.endswith("\n\n"))


if __name__ == "__main__":
    unittest.main()
