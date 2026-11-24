import json
import unittest

from hourly.report import report


class ReportTests(unittest.TestCase):
    def rows(self, records):
        return [json.loads(l) for l in report(records).split("\n")]

    def test_empty_gives_24_zero_rows(self):
        rows = self.rows([])
        self.assertEqual(len(rows), 24)
        self.assertTrue(all(r["count"] == 0 for r in rows))

    def test_mixed_counts(self):
        rows = self.rows([(9, "INFO", "a"), (9, "ERROR", "b"), (23, "WARN", "c")])
        counts = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts.values()), 3)
        self.assertEqual(counts[0], 0)

    def test_hours_in_order(self):
        rows = self.rows([(23, "INFO", "x"), (0, "INFO", "y")])
        self.assertEqual([r["hour"] for r in rows], list(range(24)))

    def test_every_line_parses(self):
        for line in report([(5, "INFO", "x")]).split("\n"):
            self.assertEqual(set(json.loads(line)), {"hour", "count"})

    def test_hour_24_raises(self):
        with self.assertRaises(ValueError):
            report([(24, "INFO", "x")])

    def test_negative_hour_raises(self):
        with self.assertRaises(ValueError):
            report([(-1, "INFO", "x")])


if __name__ == "__main__":
    unittest.main()
