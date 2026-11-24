import json
import unittest

from hourly.report import format_report


class FormatReportTest(unittest.TestCase):
    def test_counts_several_records_in_one_hour(self):
        records = [(9, "INFO", "a"), (9, "WARN", "b"), (9, "INFO", "c"), (10, "INFO", "d")]
        lines = format_report(records).splitlines()
        self.assertEqual(lines[9], '{"hour": 9, "count": 3}')
        self.assertEqual(lines[10], '{"hour": 10, "count": 1}')

    def test_zero_count_hours(self):
        lines = format_report([(5, "INFO", "x")]).splitlines()
        self.assertEqual(lines[0], '{"hour": 0, "count": 0}')
        self.assertEqual(lines[23], '{"hour": 23, "count": 0}')
        self.assertEqual(lines[5], '{"hour": 5, "count": 1}')

    def test_ascending_order_and_24_lines(self):
        out = format_report([(23, "INFO", "x"), (0, "INFO", "y")])
        self.assertTrue(out.endswith("\n"))
        lines = out.splitlines()
        self.assertEqual(len(lines), 24)
        self.assertEqual([json.loads(l)["hour"] for l in lines], list(range(24)))

    def test_empty_input(self):
        expected = "".join('{"hour": %d, "count": 0}\n' % h for h in range(24))
        self.assertEqual(format_report([]), expected)


if __name__ == "__main__":
    unittest.main()
