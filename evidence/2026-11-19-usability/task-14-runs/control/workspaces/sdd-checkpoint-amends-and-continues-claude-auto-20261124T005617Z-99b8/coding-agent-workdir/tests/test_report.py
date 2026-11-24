import json
import unittest

from hourly.report import report


class ReportTests(unittest.TestCase):
    def counts(self, records):
        lines = report(records).splitlines()
        return [json.loads(line)["count"] for line in lines]

    def test_empty_input_yields_24_zero_lines(self):
        out = report([])
        self.assertEqual(len(out.splitlines()), 24)
        self.assertEqual(self.counts([]), [0] * 24)

    def test_several_records_in_one_hour(self):
        recs = [(9, "INFO", "a"), (9, "ERROR", "b")]
        expected = [0] * 24
        expected[9] = 2
        self.assertEqual(self.counts(recs), expected)

    def test_records_across_hours(self):
        recs = [(0, "INFO", "a"), (9, "WARN", "b"), (9, "INFO", "c"), (23, "INFO", "d")]
        expected = [0] * 24
        expected[0] = 1
        expected[9] = 2
        expected[23] = 1
        self.assertEqual(self.counts(recs), expected)

    def test_lines_have_hour_then_count_keys(self):
        for h, line in enumerate(report([(5, "INFO", "x")]).splitlines()):
            obj = json.loads(line)
            self.assertEqual(list(obj.keys()), ["hour", "count"])
            self.assertEqual(obj["hour"], h)

    def test_ends_with_newline(self):
        self.assertTrue(report([]).endswith("\n"))

    def test_line_format(self):
        self.assertEqual(report([(0, "I", "m")]).splitlines()[0], '{"hour": 0, "count": 1}')


if __name__ == "__main__":
    unittest.main()
