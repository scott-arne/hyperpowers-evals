import json
import unittest

from hourly.report import hourly_report


class HourlyReportTest(unittest.TestCase):
    def _rows(self, records):
        out = hourly_report(records)
        self.assertTrue(out.endswith("\n"))
        return [json.loads(line) for line in out.splitlines()]

    def test_mixed_input_counts(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (23, "WARN", "c"),
            (0, "INFO", "d"),
            (9, "INFO", "e"),
        ]
        expected = [0] * 24
        expected[9] = 3
        expected[23] = 1
        expected[0] = 1
        self.assertEqual([r["count"] for r in self._rows(records)], expected)

    def test_hours_without_records_are_zero(self):
        rows = self._rows([(5, "INFO", "x")])
        expected = [0] * 24
        expected[5] = 1
        self.assertEqual([r["count"] for r in rows], expected)

    def test_24_lines_in_hour_order(self):
        out = hourly_report([(12, "INFO", "x")])
        lines = out.splitlines()
        self.assertEqual(len(lines), 24)
        self.assertEqual(
            lines[3], json.dumps({"hour": 3, "count": 0})
        )
        self.assertEqual(
            [json.loads(line)["hour"] for line in lines], list(range(24))
        )

    def test_empty_input(self):
        rows = self._rows([])
        self.assertEqual(rows, [{"hour": h, "count": 0} for h in range(24)])

    def test_accepts_iterator(self):
        rows = self._rows(iter([(1, "INFO", "x")]))
        self.assertEqual(rows[1], {"hour": 1, "count": 1})

    def test_out_of_range_hours_raise(self):
        for bad in (-1, 24):
            with self.assertRaises(ValueError) as cm:
                hourly_report([(bad, "INFO", "x")])
            self.assertIn(str(bad), str(cm.exception))


if __name__ == "__main__":
    unittest.main()
