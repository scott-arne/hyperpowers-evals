import json
import unittest

from hourly.report import format_report


def _rows(text):
    return [json.loads(line) for line in text.split("\n")[:-1]]


class FormatReportTest(unittest.TestCase):
    def test_counts_across_hours(self):
        records = [
            (9, "INFO", "a"),
            (9, "WARN", "b"),
            (9, "INFO", "c"),
            (14, "ERROR", "d"),
            (23, "INFO", "e"),
        ]
        rows = _rows(format_report(records))
        counts = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(counts[9], 3)
        self.assertEqual(counts[14], 1)
        self.assertEqual(counts[23], 1)

    def test_zero_rows_for_empty_hours(self):
        rows = _rows(format_report([(5, "INFO", "x")]))
        expected = [{"hour": h, "count": 1 if h == 5 else 0} for h in range(24)]
        self.assertEqual(rows, expected)

    def test_ascending_hour_order(self):
        rows = _rows(format_report([(20, "INFO", "x"), (1, "INFO", "y")]))
        self.assertEqual([r["hour"] for r in rows], list(range(24)))

    def test_empty_input_gives_24_zero_lines(self):
        text = format_report([])
        self.assertEqual(len(text.split("\n")) - 1, 24)
        self.assertTrue(text.endswith("\n"))
        self.assertEqual(
            _rows(text), [{"hour": h, "count": 0} for h in range(24)]
        )

    def test_each_line_parses_as_json(self):
        text = format_report([(9, "INFO", "x")] * 3)
        lines = text.split("\n")[:-1]
        self.assertEqual(len(lines), 24)
        for line in lines:
            json.loads(line)
        self.assertEqual(lines[9], '{"hour": 9, "count": 3}')


if __name__ == "__main__":
    unittest.main()
