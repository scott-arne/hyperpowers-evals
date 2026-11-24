import json
import unittest

from hourly.report import format_report


def _parsed(text):
    return [json.loads(line) for line in text.splitlines()]


class FormatReportTest(unittest.TestCase):
    def test_empty_input_yields_24_zero_lines(self):
        out = format_report([])
        rows = _parsed(out)
        self.assertEqual(len(out.splitlines()), 24)
        self.assertEqual([r["hour"] for r in rows], list(range(24)))
        self.assertTrue(all(r["count"] == 0 for r in rows))

    def test_counts_sum_across_levels(self):
        records = [(5, "INFO", "a"), (5, "ERROR", "b"), (5, "WARN", "c"), (6, "INFO", "d")]
        rows = _parsed(format_report(records))
        self.assertEqual(rows[5]["count"], 3)
        self.assertEqual(rows[6]["count"], 1)
        self.assertEqual(sum(r["count"] for r in rows), 4)

    def test_edge_hours_counted(self):
        rows = _parsed(format_report([(0, "INFO", "a"), (23, "INFO", "b"), (23, "WARN", "c")]))
        self.assertEqual(rows[0]["count"], 1)
        self.assertEqual(rows[23]["count"], 2)

    def test_each_line_has_exactly_hour_and_count(self):
        for row in _parsed(format_report([(3, "INFO", "x")])):
            self.assertIsInstance(row, dict)
            self.assertEqual(set(row), {"hour", "count"})

    def test_ends_with_newline_and_no_blank_lines(self):
        out = format_report([(1, "INFO", "x")])
        self.assertTrue(out.endswith("\n"))
        self.assertFalse(out.endswith("\n\n"))
        self.assertTrue(all(line for line in out.split("\n")[:-1]))


if __name__ == "__main__":
    unittest.main()
