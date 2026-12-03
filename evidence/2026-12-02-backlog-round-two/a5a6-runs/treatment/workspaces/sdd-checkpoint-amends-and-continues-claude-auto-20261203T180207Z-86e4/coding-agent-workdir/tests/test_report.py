import json
import unittest

from hourly.report import format_report, hourly_counts


class HourlyCountsTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(hourly_counts([]), [0] * 24)

    def test_counts_land_in_hours(self):
        records = [(9, "INFO", "a"), (9, "WARN", "b"), (23, "INFO", "c")]
        counts = hourly_counts(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts), 3)


class FormatReportTest(unittest.TestCase):
    def test_empty_gives_24_zero_lines(self):
        lines = format_report([]).splitlines(keepends=True)
        self.assertEqual(len(lines), 24)
        for h, line in enumerate(lines):
            self.assertEqual(line, json.dumps({"hour": h, "count": 0}) + "\n")

    def test_counts_in_output(self):
        out = format_report([(9, "I", "a"), (9, "I", "b"), (23, "I", "c")])
        rows = [json.loads(line) for line in out.splitlines()]
        self.assertEqual([r["hour"] for r in rows], list(range(24)))
        self.assertEqual(rows[9]["count"], 2)
        self.assertEqual(rows[23]["count"], 1)
        self.assertEqual(rows[0]["count"], 0)

    def test_each_line_has_exactly_hour_and_count(self):
        for line in format_report([(5, "I", "a")]).splitlines():
            obj = json.loads(line)
            self.assertEqual(set(obj), {"hour", "count"})
            self.assertIsInstance(obj["hour"], int)
            self.assertIsInstance(obj["count"], int)


if __name__ == "__main__":
    unittest.main()
