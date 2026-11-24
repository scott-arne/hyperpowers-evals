import json
import unittest

from hourly.report import report_lines


class ReportLinesTest(unittest.TestCase):
    def counts(self, records):
        out = report_lines(records)
        self.assertTrue(out.endswith("\n"))
        return [json.loads(l) for l in out.splitlines()]

    def test_empty_gives_24_zero_lines(self):
        rows = self.counts([])
        self.assertEqual(len(rows), 24)
        self.assertEqual([r["hour"] for r in rows], list(range(24)))
        self.assertTrue(all(r["count"] == 0 for r in rows))

    def test_counts_by_hour_regardless_of_level(self):
        rows = self.counts([(9, "INFO", "a"), (9, "ERROR", "b"), (23, "WARN", "c")])
        by_hour = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(by_hour[9], 2)
        self.assertEqual(by_hour[23], 1)
        self.assertEqual(sum(by_hour.values()), 3)

    def test_keys_are_exactly_hour_and_count(self):
        for r in self.counts([(1, "INFO", "x")]):
            self.assertEqual(set(r), {"hour", "count"})


if __name__ == "__main__":
    unittest.main()
