import json
import unittest

from hourly.parse import parse_lines
from hourly.report import count_by_hour, format_report


class CountByHourTest(unittest.TestCase):
    def test_empty_input_has_all_hours_zero(self):
        self.assertEqual(count_by_hour([]), {h: 0 for h in range(24)})

    def test_counts_parsed_records(self):
        records = parse_lines(
            [
                "09:30 INFO a",
                "09:45 WARN b",
                "garbage",
                "23:59 ERROR c",
            ]
        )
        counts = count_by_hour(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(counts[0], 0)
        self.assertEqual(sum(counts.values()), 3)


class FormatReportTest(unittest.TestCase):
    def test_empty_input_is_24_zero_lines(self):
        report = format_report([])
        self.assertTrue(report.endswith("\n"))
        lines = report.splitlines()
        self.assertEqual(len(lines), 24)
        for line in lines:
            self.assertEqual(json.loads(line)["count"], 0)

    def test_lines_in_hour_order_with_counts(self):
        records = parse_lines(["14:00 INFO a", "03:10 INFO b", "14:30 INFO c"])
        parsed = [json.loads(l) for l in format_report(records).splitlines()]
        self.assertEqual([p["hour"] for p in parsed], list(range(24)))
        self.assertEqual(parsed[3]["count"], 1)
        self.assertEqual(parsed[14]["count"], 2)

    def test_each_line_has_exactly_hour_and_count(self):
        for line in format_report([]).splitlines():
            self.assertEqual(set(json.loads(line)), {"hour", "count"})

    def test_line_format(self):
        first = format_report([(0, "INFO", "x")]).splitlines()[0]
        self.assertEqual(first, '{"hour": 0, "count": 1}')


if __name__ == "__main__":
    unittest.main()
