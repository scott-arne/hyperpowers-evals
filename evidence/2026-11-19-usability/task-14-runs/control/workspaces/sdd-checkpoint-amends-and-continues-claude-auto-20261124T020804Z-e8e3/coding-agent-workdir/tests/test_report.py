import json
import unittest

from hourly.report import report_lines


class ReportLinesTest(unittest.TestCase):
    def test_empty_input_gives_24_zero_lines(self):
        lines = report_lines([])
        self.assertEqual(len(lines), 24)
        for hour, line in enumerate(lines):
            self.assertEqual(line, '{"hour": %d, "count": 0}' % hour)

    def test_counts_per_hour(self):
        records = [(0, "INFO", "a"), (9, "INFO", "b"), (9, "INFO", "c"), (23, "INFO", "d")]
        counts = {json.loads(l)["hour"]: json.loads(l)["count"] for l in report_lines(records)}
        expected = {h: 0 for h in range(24)}
        expected.update({0: 1, 9: 2, 23: 1})
        self.assertEqual(counts, expected)

    def test_each_line_is_json_with_exact_keys(self):
        for line in report_lines([(5, "INFO", "x")]):
            self.assertEqual(set(json.loads(line)), {"hour", "count"})

    def test_mixed_levels_all_count(self):
        records = [(3, "INFO", "a"), (3, "ERROR", "b"), (3, "WARN", "c"), (3, "DEBUG", "d")]
        self.assertEqual(report_lines(records)[3], '{"hour": 3, "count": 4}')


if __name__ == "__main__":
    unittest.main()
