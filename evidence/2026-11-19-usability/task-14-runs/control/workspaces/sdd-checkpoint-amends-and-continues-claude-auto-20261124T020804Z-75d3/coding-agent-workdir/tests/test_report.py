import json
import unittest

from hourly.report import report_lines


class ReportLinesTest(unittest.TestCase):
    def test_counts_per_hour_regardless_of_level(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (14, "WARN", "c")]
        lines = report_lines(records)
        self.assertEqual(lines[9], '{"hour": 9, "count": 2}')
        self.assertEqual(lines[14], '{"hour": 14, "count": 1}')

    def test_all_24_hours_in_order_with_zeros(self):
        lines = report_lines([(3, "INFO", "x")])
        self.assertEqual(len(lines), 24)
        parsed = [json.loads(line) for line in lines]
        self.assertEqual([p["hour"] for p in parsed], list(range(24)))
        self.assertEqual([p["count"] for p in parsed], [1 if h == 3 else 0 for h in range(24)])

    def test_empty_input(self):
        lines = report_lines([])
        self.assertEqual(len(lines), 24)
        self.assertTrue(all(json.loads(line)["count"] == 0 for line in lines))

    def test_accepts_generator(self):
        lines = report_lines((h, "INFO", "m") for h in (0, 0, 23))
        self.assertEqual(lines[0], '{"hour": 0, "count": 2}')
        self.assertEqual(lines[23], '{"hour": 23, "count": 1}')

    def test_each_line_has_exactly_hour_and_count_keys(self):
        for line in report_lines([(5, "INFO", "x")]):
            self.assertEqual(set(json.loads(line)), {"hour", "count"})


if __name__ == "__main__":
    unittest.main()
