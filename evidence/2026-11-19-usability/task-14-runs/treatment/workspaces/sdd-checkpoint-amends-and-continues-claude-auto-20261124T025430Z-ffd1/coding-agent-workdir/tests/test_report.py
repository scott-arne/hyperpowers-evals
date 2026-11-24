import json
import unittest

from hourly.report import format_report, hourly_counts


class HourlyCountsTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(hourly_counts([]), [0] * 24)

    def test_counts_land_in_hours(self):
        records = [
            (0, "INFO", "a"),
            (23, "ERROR", "b"),
            (5, "WARN", "c"),
            (5, "INFO", "d"),
            (5, "DEBUG", "e"),
        ]
        counts = hourly_counts(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[23], 1)
        self.assertEqual(counts[5], 3)
        self.assertEqual(sum(counts), 5)


class FormatReportTest(unittest.TestCase):
    def test_empty_yields_24_zero_rows(self):
        lines = format_report([]).split("\n")
        self.assertEqual(len(lines), 24)
        for h, line in enumerate(lines):
            self.assertEqual(json.loads(line), {"hour": h, "count": 0})

    def test_records_in_right_hours(self):
        records = [(0, "INFO", "a"), (23, "INFO", "b"), (7, "INFO", "c"), (7, "ERROR", "d")]
        rows = [json.loads(l) for l in format_report(records).split("\n")]
        self.assertEqual([r["hour"] for r in rows], list(range(24)))
        by_hour = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(by_hour[0], 1)
        self.assertEqual(by_hour[23], 1)
        self.assertEqual(by_hour[7], 2)
        self.assertEqual(by_hour[1], 0)

    def test_lines_are_json_with_exact_keys(self):
        report = format_report([(3, "INFO", "x")])
        self.assertFalse(report.endswith("\n"))
        for line in report.split("\n"):
            self.assertEqual(set(json.loads(line)), {"hour", "count"})

    def test_exact_line_format(self):
        self.assertEqual(format_report([]).split("\n")[0], '{"hour": 0, "count": 0}')


if __name__ == "__main__":
    unittest.main()
