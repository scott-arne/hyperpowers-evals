import json
import unittest

from hourly.report import format_report


class FormatReportTest(unittest.TestCase):
    def parsed(self, records):
        return [json.loads(line) for line in format_report(records).splitlines()]

    def test_counts_per_hour_all_levels(self):
        recs = [(9, "INFO", "a"), (9, "ERROR", "b"), (9, "WARN", "c"), (10, "INFO", "d")]
        rows = self.parsed(recs)
        self.assertEqual(rows[9], {"hour": 9, "count": 3})
        self.assertEqual(rows[10], {"hour": 10, "count": 1})

    def test_zero_filled_hours(self):
        rows = self.parsed([(5, "INFO", "x")])
        for row in rows:
            if row["hour"] != 5:
                self.assertEqual(row["count"], 0)
        self.assertEqual(rows[5]["count"], 1)

    def test_ascending_order_and_24_lines(self):
        rows = self.parsed([(23, "INFO", "x"), (0, "INFO", "y")])
        self.assertEqual([r["hour"] for r in rows], list(range(24)))

    def test_each_line_valid_json_with_exact_keys(self):
        out = format_report([(1, "INFO", "x")])
        self.assertTrue(out.endswith("\n"))
        lines = out.split("\n")[:-1]
        self.assertEqual(len(lines), 24)
        for line in lines:
            obj = json.loads(line)
            self.assertEqual(set(obj), {"hour", "count"})
            self.assertIsInstance(obj["hour"], int)
            self.assertIsInstance(obj["count"], int)
        self.assertEqual(lines[9], '{"hour": 9, "count": 0}')

    def test_empty_input_gives_24_zero_lines(self):
        expected = "".join('{"hour": %d, "count": 0}\n' % h for h in range(24))
        self.assertEqual(format_report([]), expected)


if __name__ == "__main__":
    unittest.main()
