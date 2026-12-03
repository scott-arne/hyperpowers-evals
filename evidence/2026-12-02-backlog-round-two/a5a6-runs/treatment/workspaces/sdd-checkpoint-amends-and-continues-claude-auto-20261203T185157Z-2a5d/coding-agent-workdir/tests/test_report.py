import json
import unittest

from hourly.parse import parse_lines
from hourly.report import hourly_report


def counts(report):
    return [json.loads(line)["count"] for line in report.splitlines()]


class HourlyReportTest(unittest.TestCase):
    def test_empty_input(self):
        report = hourly_report([])
        self.assertEqual(len(report.splitlines()), 24)
        self.assertEqual(counts(report), [0] * 24)
        self.assertTrue(report.endswith("\n"))

    def test_counts_per_hour(self):
        report = hourly_report([(9, "INFO", "a"), (9, "ERROR", "b"), (23, "INFO", "c")])
        expected = [0] * 24
        expected[9] = 2
        expected[23] = 1
        self.assertEqual(counts(report), expected)

    def test_lines_parse_and_hours_ascend(self):
        report = hourly_report([(5, "INFO", "x")])
        lines = report.split("\n")
        self.assertEqual(lines[-1], "")
        hours = [json.loads(line)["hour"] for line in lines[:-1]]
        self.assertEqual(hours, list(range(24)))
        self.assertEqual(lines[0], json.dumps({"hour": 0, "count": 0}))

    def test_accepts_generator(self):
        gen = (r for r in [(1, "INFO", "a"), (1, "WARN", "b")])
        self.assertEqual(counts(hourly_report(gen))[1], 2)

    def test_accepts_parse_lines_output(self):
        lines = ["09:00 INFO a", "bad", "09:30 WARN b"]
        result = counts(hourly_report(parse_lines(iter(lines))))
        expected = [0] * 24
        expected[9] = 2
        self.assertEqual(result, expected)

    def test_hour_out_of_range_raises(self):
        for hour in (-1, 24):
            with self.subTest(hour=hour):
                with self.assertRaises(ValueError):
                    hourly_report([(hour, "INFO", "m")])


if __name__ == "__main__":
    unittest.main()
