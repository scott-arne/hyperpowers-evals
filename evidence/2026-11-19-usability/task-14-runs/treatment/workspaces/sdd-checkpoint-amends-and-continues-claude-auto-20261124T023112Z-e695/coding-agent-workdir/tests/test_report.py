import unittest

from hourly.parse import parse_lines
from hourly.report import format_report


class FormatReportTest(unittest.TestCase):
    def test_counts_across_mixed_levels(self):
        recs = [(9, "INFO", "a"), (9, "ERROR", "b"), (10, "WARN", "c")]
        lines = format_report(recs).splitlines()
        self.assertEqual(lines[9], '{"hour": 9, "count": 2}')
        self.assertEqual(lines[10], '{"hour": 10, "count": 1}')

    def test_zero_count_hours_present(self):
        lines = format_report([(3, "INFO", "x")]).splitlines()
        self.assertEqual(lines[0], '{"hour": 0, "count": 0}')
        self.assertEqual(lines[23], '{"hour": 23, "count": 0}')

    def test_ordering_and_exact_text(self):
        out = format_report(iter([(23, "I", "m"), (0, "I", "m")]))
        expected = "".join(
            '{"hour": %d, "count": %d}\n' % (h, 1 if h in (0, 23) else 0)
            for h in range(24)
        )
        self.assertEqual(out, expected)

    def test_parse_into_format_report(self):
        lines = [
            "09:15 INFO a\n",
            "09:45 ERROR b\n",
            "garbage line\n",
            "10:00 WARN c\n",
            "24:00 INFO late\n",
            "23:59 INFO d",
        ]
        out = format_report(parse_lines(lines))
        counts = {9: 2, 10: 1, 23: 1}
        expected = "".join(
            '{"hour": %d, "count": %d}\n' % (h, counts.get(h, 0)) for h in range(24)
        )
        self.assertEqual(out, expected)

    def test_empty_input(self):
        out = format_report([])
        self.assertEqual(out, "".join('{"hour": %d, "count": 0}\n' % h for h in range(24)))
        self.assertEqual(len(out.splitlines()), 24)


if __name__ == "__main__":
    unittest.main()
