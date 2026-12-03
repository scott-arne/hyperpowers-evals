import json
import unittest

from hourly.parse import parse_lines
from hourly.report import render_report


class RenderReportTest(unittest.TestCase):
    def test_empty_input_gives_24_zero_rows(self):
        out = render_report([])
        self.assertTrue(out.endswith("\n"))
        lines = out.splitlines()
        self.assertEqual(len(lines), 24)
        self.assertEqual(
            [json.loads(line) for line in lines],
            [{"hour": h, "count": 0} for h in range(24)],
        )

    def test_counts_across_hours(self):
        records = [
            (0, "INFO", "a"),
            (9, "WARN", "b"),
            (9, "ERROR", "c"),
            (23, "INFO", "d"),
            (9, "INFO", "e"),
        ]
        rows = [json.loads(line) for line in render_report(records).splitlines()]
        counts = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(counts[0], 1)
        self.assertEqual(counts[9], 3)
        self.assertEqual(counts[23], 1)
        self.assertEqual(sum(counts.values()), 5)
        self.assertEqual([r["hour"] for r in rows], list(range(24)))

    def test_pipeline_parse_then_render(self):
        raw = [
            "09:05 INFO a\n",
            "garbage\n",
            "09:59 WARN b\n",
            "24:00 INFO bad\n",
            "23:00 ERROR c\n",
            "12:05 INFO\n",
        ]
        rows = [
            json.loads(line)
            for line in render_report(parse_lines(raw)).splitlines()
        ]
        counts = {r["hour"]: r["count"] for r in rows}
        self.assertEqual(counts[9], 2)
        self.assertEqual(counts[23], 1)
        self.assertEqual(
            [h for h, n in counts.items() if n == 0],
            [h for h in range(24) if h not in (9, 23)],
        )
        self.assertEqual(len(rows), 24)

    def test_input_order_irrelevant(self):
        records = [(5, "INFO", "a"), (1, "WARN", "b"), (5, "ERROR", "c")]
        self.assertEqual(
            render_report(records), render_report(list(reversed(records)))
        )

    def test_every_line_parses_as_json(self):
        for line in render_report([(3, "INFO", "x")]).splitlines():
            obj = json.loads(line)
            self.assertEqual(set(obj), {"hour", "count"})

    def test_exact_line_format(self):
        lines = render_report([(1, "INFO", "x")]).split("\n")
        self.assertEqual(lines[0], '{"hour": 0, "count": 0}')
        self.assertEqual(lines[1], '{"hour": 1, "count": 1}')
        self.assertEqual(lines[24], "")
