import json
import unittest

from hourly.report import format_report, hourly_counts


class HourlyCountsTest(unittest.TestCase):
    def test_mixed_hours(self):
        records = [(0, "INFO", "a"), (13, "WARN", "b"), (13, "INFO", "c"), (23, "ERROR", "d")]
        counts = hourly_counts(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[13], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts), 4)

    def test_empty(self):
        self.assertEqual(hourly_counts([]), [0] * 24)


class FormatReportTest(unittest.TestCase):
    def test_all_24_lines_with_zeros_in_order(self):
        report = format_report([(5, "INFO", "x"), (5, "INFO", "y"), (20, "WARN", "z")])
        self.assertTrue(report.endswith("\n"))
        lines = report.splitlines()
        self.assertEqual(len(lines), 24)
        expected = [{"hour": h, "count": 0} for h in range(24)]
        expected[5]["count"] = 2
        expected[20]["count"] = 1
        self.assertEqual([json.loads(line) for line in lines], expected)

    def test_empty_input(self):
        report = format_report([])
        self.assertEqual(
            report, "".join(json.dumps({"hour": h, "count": 0}) + "\n" for h in range(24))
        )

    def test_every_line_parses(self):
        for line in format_report([(1, "INFO", "m")]).splitlines():
            self.assertEqual(set(json.loads(line)), {"hour", "count"})


if __name__ == "__main__":
    unittest.main()
