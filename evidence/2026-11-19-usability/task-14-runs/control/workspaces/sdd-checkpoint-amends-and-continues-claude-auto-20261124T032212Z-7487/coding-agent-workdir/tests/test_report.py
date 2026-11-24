import json
import unittest

from hourly.report import format_report


class FormatReportTest(unittest.TestCase):
    def counts(self, records):
        out = format_report(records)
        return [json.loads(line)["count"] for line in out.splitlines()]

    def test_mixed_hours(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "WARN", "c"),
        ]
        expected = [0] * 24
        expected[9] = 2
        expected[14] = 1
        self.assertEqual(self.counts(records), expected)

    def test_example_line(self):
        out = format_report([(9, "INFO", "a"), (9, "WARN", "b")])
        self.assertEqual(out.split("\n")[9], '{"hour": 9, "count": 2}')

    def test_empty_input(self):
        out = format_report([])
        lines = out.splitlines()
        self.assertEqual(len(lines), 24)
        self.assertEqual(self.counts([]), [0] * 24)

    def test_hour_0_and_23(self):
        counts = self.counts([(0, "INFO", "a"), (23, "INFO", "b"), (23, "X", "c")])
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[23], 2)

    def test_lines_are_json_with_exact_keys_in_order(self):
        out = format_report([(5, "INFO", "a")])
        lines = out.splitlines()
        self.assertEqual(len(lines), 24)
        for i, line in enumerate(lines):
            obj = json.loads(line)
            self.assertEqual(set(obj), {"hour", "count"})
            self.assertEqual(obj["hour"], i)

    def test_trailing_newline_no_blank_line(self):
        out = format_report([])
        self.assertTrue(out.endswith("\n"))
        self.assertFalse(out.endswith("\n\n"))
        self.assertEqual(out.count("\n"), 24)

    def test_accepts_iterator(self):
        counts = self.counts(iter([(1, "INFO", "a")]))
        self.assertEqual(counts[1], 1)


if __name__ == "__main__":
    unittest.main()
