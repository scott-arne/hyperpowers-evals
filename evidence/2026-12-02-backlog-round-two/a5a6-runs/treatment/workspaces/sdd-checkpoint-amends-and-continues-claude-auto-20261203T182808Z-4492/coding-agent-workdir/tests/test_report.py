import json
import unittest

from hourly.report import report_lines


def counts(records):
    return [json.loads(line)["count"] for line in report_lines(records)]


class ReportLinesTest(unittest.TestCase):
    def test_counts_several_records_in_one_hour(self):
        out = list(report_lines([(9, "INFO", "a"), (9, "WARN", "b")]))
        self.assertIn('{"hour": 9, "count": 2}', out)
        self.assertEqual(out[9], '{"hour": 9, "count": 2}')

    def test_zero_count_hours(self):
        out = list(report_lines([(9, "INFO", "a")]))
        self.assertEqual(out[0], '{"hour": 0, "count": 0}')
        self.assertEqual(out[23], '{"hour": 23, "count": 0}')
        self.assertEqual(sum(counts([(9, "INFO", "a")])), 1)

    def test_ascending_order_exactly_24_lines(self):
        out = list(report_lines([(23, "INFO", "a"), (0, "INFO", "b")]))
        self.assertEqual(len(out), 24)
        self.assertEqual([json.loads(l)["hour"] for l in out], list(range(24)))

    def test_empty_input(self):
        out = list(report_lines([]))
        self.assertEqual(len(out), 24)
        self.assertEqual(counts([]), [0] * 24)


if __name__ == "__main__":
    unittest.main()
