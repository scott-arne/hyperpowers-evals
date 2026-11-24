import json
import unittest

from hourly.report import count_by_hour, report_lines


class CountByHourTests(unittest.TestCase):
    def test_counts_all_levels_together(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (23, "WARN", "c")]
        counts = count_by_hour(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts), 3)


class ReportLinesTests(unittest.TestCase):
    def _rows(self, lines):
        out = report_lines(lines)
        self.assertTrue(out.endswith("\n"))
        return [json.loads(line) for line in out.splitlines()]

    def test_empty_input_gives_24_zero_lines(self):
        rows = self._rows([])
        self.assertEqual(len(rows), 24)
        self.assertEqual([r["hour"] for r in rows], list(range(24)))
        self.assertTrue(all(r["count"] == 0 for r in rows))

    def test_counts_land_in_right_hours(self):
        rows = self._rows(["09:05 info a", "09:50 error b", "23:59 info c"])
        counts = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts.values()), 3)

    def test_malformed_lines_not_counted(self):
        rows = self._rows(["garbage", "25:00 info x", "09:05 info ok", ""])
        self.assertEqual(sum(r["count"] for r in rows), 1)

    def test_each_line_has_exactly_hour_and_count(self):
        for r in self._rows(["01:00 info x"]):
            self.assertEqual(set(r), {"hour", "count"})


if __name__ == "__main__":
    unittest.main()
