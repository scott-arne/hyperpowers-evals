import json
import unittest

from hourly.parse import parse_lines
from hourly.report import count_by_hour, format_report


class CountByHourTest(unittest.TestCase):
    def test_counts_across_hours_and_levels(self):
        records = [(0, "INFO", "a"), (0, "ERROR", "b"), (13, "WARN", "c")]
        counts = count_by_hour(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual(counts[0], 2)
        self.assertEqual(counts[13], 1)

    def test_zero_filled_hours(self):
        counts = count_by_hour([(5, "INFO", "x")])
        self.assertEqual(sum(counts), 1)
        self.assertEqual(counts[4], 0)
        self.assertEqual(counts[23], 0)

    def test_empty_input(self):
        self.assertEqual(count_by_hour([]), [0] * 24)


class FormatReportTest(unittest.TestCase):
    def test_empty_input_yields_24_zero_lines(self):
        out = format_report([])
        expected = "".join(
            json.dumps({"hour": h, "count": 0}) + "\n" for h in range(24)
        )
        self.assertEqual(out, expected)

    def test_key_order_hour_then_count(self):
        first = format_report([(0, "INFO", "x")]).split("\n")[0]
        self.assertEqual(first, '{"hour": 0, "count": 1}')

    def test_line_count_and_trailing_newline(self):
        out = format_report([(3, "INFO", "x"), (3, "WARN", "y")])
        self.assertTrue(out.endswith("\n"))
        lines = out.split("\n")[:-1]
        self.assertEqual(len(lines), 24)
        parsed = [json.loads(line) for line in lines]
        self.assertEqual([p["hour"] for p in parsed], list(range(24)))
        self.assertEqual(parsed[3]["count"], 2)

    def test_end_to_end_with_malformed_line(self):
        lines = [
            "00:05 INFO start",
            "00:59 ERROR boom",
            "garbage line",
            "23:00 WARN late",
        ]
        parsed = [json.loads(l) for l in format_report(parse_lines(lines)).splitlines()]
        counts = {p["hour"]: p["count"] for p in parsed}
        self.assertEqual(counts[0], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts.values()), 3)


if __name__ == "__main__":
    unittest.main()
