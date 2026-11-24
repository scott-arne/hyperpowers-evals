import json
import unittest

from hourly.parse import parse_lines
from hourly.report import format_report


def _lines(records):
    return format_report(records).splitlines()


class FormatReportTest(unittest.TestCase):
    def test_empty_input_gives_24_zero_lines(self):
        out = format_report([])
        expected = "".join(
            json.dumps({"hour": h, "count": 0}) + "\n" for h in range(24)
        )
        self.assertEqual(out, expected)

    def test_counts_per_hour_regardless_of_level(self):
        records = [
            (3, "INFO", "a"),
            (3, "ERROR", "b"),
            (3, "WARN", "c"),
            (0, "INFO", "d"),
            (23, "ERROR", "e"),
        ]
        counts = {json.loads(l)["hour"]: json.loads(l)["count"] for l in _lines(records)}
        self.assertEqual(counts[3], 3)
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts.values()), 5)
        self.assertEqual(counts[4], 0)

    def test_lines_are_ordered_json_objects_with_hour_and_count(self):
        lines = _lines([(5, "INFO", "x")])
        self.assertEqual(len(lines), 24)
        for expected_hour, line in enumerate(lines):
            obj = json.loads(line)
            self.assertEqual(list(obj), ["hour", "count"])
            self.assertEqual(obj["hour"], expected_hour)
        self.assertEqual(lines[5], '{"hour": 5, "count": 1}')

    def test_parse_then_format_skips_malformed_lines(self):
        raw = ["07:01 INFO a\n", "garbage\n", "07:59 ERROR b\n", "13:00 WARN c\n"]
        lines = _lines(parse_lines(raw))
        self.assertEqual(len(lines), 24)
        self.assertEqual(lines[7], '{"hour": 7, "count": 2}')
        self.assertEqual(lines[13], '{"hour": 13, "count": 1}')
        self.assertEqual(lines[0], '{"hour": 0, "count": 0}')


if __name__ == "__main__":
    unittest.main()
