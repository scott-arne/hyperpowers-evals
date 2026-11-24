import json
import unittest

from hourly.report import report


class ReportTest(unittest.TestCase):
    def rows(self, records):
        return [json.loads(line) for line in report(records).splitlines()]

    def test_counts_per_hour(self):
        recs = [(3, "INFO", "a"), (3, "WARN", "b"), (17, "ERROR", "c"), (3, "INFO", "d")]
        rows = self.rows(recs)
        self.assertEqual(rows[3], {"hour": 3, "count": 3})
        self.assertEqual(rows[17], {"hour": 17, "count": 1})

    def test_missing_hours_are_zero(self):
        rows = self.rows([(5, "INFO", "x")])
        self.assertEqual(rows[5]["count"], 1)
        for r in rows:
            if r["hour"] != 5:
                self.assertEqual(r["count"], 0)

    def test_empty_input_gives_24_zero_rows(self):
        out = report([])
        self.assertEqual(len(out.splitlines()), 24)
        self.assertTrue(out.endswith("\n"))
        self.assertEqual(self.rows([]), [{"hour": h, "count": 0} for h in range(24)])

    def test_hours_ascend(self):
        rows = self.rows([(23, "a", "b"), (0, "a", "b"), (12, "a", "b")])
        self.assertEqual([r["hour"] for r in rows], list(range(24)))

    def test_each_line_has_exactly_hour_and_count(self):
        out = report([(1, "a", "b")])
        for line in out.splitlines():
            self.assertEqual(set(json.loads(line)), {"hour", "count"})


if __name__ == "__main__":
    unittest.main()
