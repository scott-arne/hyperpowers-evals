import json
import unittest

from hourly.report import format_report


def counts(output):
    return [json.loads(line)["count"] for line in output.splitlines()]


class FormatReportTest(unittest.TestCase):
    def test_empty_gives_24_zero_lines(self):
        out = format_report([])
        self.assertEqual(len(out.splitlines()), 24)
        self.assertEqual(counts(out), [0] * 24)

    def test_counts_per_hour_across_levels(self):
        records = [
            (0, "INFO", "a"),
            (0, "ERROR", "b"),
            (9, "WARN", "c"),
            (23, "INFO", "d"),
            (23, "INFO", "e"),
            (23, "ERROR", "f"),
        ]
        expected = [0] * 24
        expected[0] = 2
        expected[9] = 1
        expected[23] = 3
        self.assertEqual(counts(format_report(records)), expected)

    def test_lines_have_exactly_hour_and_count_keys(self):
        for line in format_report([(5, "INFO", "x")]).splitlines():
            self.assertEqual(set(json.loads(line)), {"hour", "count"})

    def test_ends_with_newline_and_hours_in_order(self):
        out = format_report([(7, "INFO", "x")])
        self.assertTrue(out.endswith("\n"))
        hours = [json.loads(line)["hour"] for line in out.splitlines()]
        self.assertEqual(hours, list(range(24)))


if __name__ == "__main__":
    unittest.main()
