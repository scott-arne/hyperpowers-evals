import json
import unittest

from hourly.report import format_report


class FormatReportTest(unittest.TestCase):
    def test_counts_across_several_hours(self):
        records = [
            (0, "INFO", "a"),
            (0, "ERROR", "b"),
            (5, "INFO", "c"),
            (23, "WARN", "d"),
            (23, "INFO", "e"),
            (23, "INFO", "f"),
        ]
        lines = format_report(records).splitlines()
        parsed = [json.loads(line) for line in lines]
        counts = {entry["hour"]: entry["count"] for entry in parsed}
        self.assertEqual(counts[0], 2)
        self.assertEqual(counts[5], 1)
        self.assertEqual(counts[23], 3)
        self.assertEqual(counts[1], 0)
        self.assertEqual(sum(counts.values()), 6)

    def test_empty_input_gives_24_zero_lines(self):
        out = format_report([])
        expected = "".join(
            json.dumps({"hour": h, "count": 0}) + "\n" for h in range(24)
        )
        self.assertEqual(out, expected)
        self.assertEqual(len(out.splitlines()), 24)

    def test_each_line_is_json_with_exactly_hour_and_count(self):
        out = format_report([(3, "INFO", "x")])
        self.assertTrue(out.endswith("\n"))
        for line in out.splitlines():
            self.assertEqual(set(json.loads(line)), {"hour", "count"})

    def test_out_of_range_hour_raises(self):
        for bad in (-1, 24):
            with self.assertRaisesRegex(ValueError, str(bad)):
                format_report([(bad, "INFO", "x")])

    def test_lines_in_hour_order(self):
        out = format_report([(23, "INFO", "x"), (0, "INFO", "y")])
        hours = [json.loads(l)["hour"] for l in out.splitlines()]
        self.assertEqual(hours, list(range(24)))


if __name__ == "__main__":
    unittest.main()
