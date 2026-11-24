import json
import unittest

from hourly.parse import parse_lines
from hourly.report import count_by_hour, to_json_lines


class CountByHourTest(unittest.TestCase):
    def test_empty_input_is_24_zeros(self):
        self.assertEqual(count_by_hour([]), [0] * 24)

    def test_counts_across_hours(self):
        records = [(9, "INFO", "a"), (9, "WARN", "b"), (0, "INFO", "c"), (23, "ERROR", "d")]
        counts = count_by_hour(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual((counts[0], counts[9], counts[23]), (1, 2, 1))
        self.assertEqual(sum(counts), 4)

    def test_out_of_range_hour_raises(self):
        for bad in (-1, 24):
            with self.assertRaises(ValueError):
                count_by_hour([(bad, "INFO", "x")])


class ToJsonLinesTest(unittest.TestCase):
    def test_exact_text(self):
        counts = [0] * 24
        counts[9] = 3
        lines = to_json_lines(counts).split("\n")
        self.assertEqual(lines[9], '{"hour": 9, "count": 3}')
        self.assertEqual(lines[0], '{"hour": 0, "count": 0}')
        self.assertEqual(lines[24], "")
        self.assertEqual(len(lines), 25)

    def test_hour_order_and_newline_terminated(self):
        out = to_json_lines(list(range(24)))
        self.assertTrue(out.endswith("\n"))
        parsed = [json.loads(line) for line in out.splitlines()]
        self.assertEqual(parsed, [{"hour": h, "count": h} for h in range(24)])


class EndToEndTest(unittest.TestCase):
    def test_parse_then_report_skips_malformed(self):
        lines = ["09:00 INFO start\n", "garbage\n", "09:30 WARN slow\n", "23:59 ERROR boom\n"]
        out = to_json_lines(count_by_hour(parse_lines(lines)))
        rows = [json.loads(line) for line in out.splitlines()]
        self.assertEqual(len(rows), 24)
        self.assertEqual(rows[9], {"hour": 9, "count": 2})
        self.assertEqual(rows[23], {"hour": 23, "count": 1})
        self.assertEqual(sum(r["count"] for r in rows), 3)


if __name__ == "__main__":
    unittest.main()
