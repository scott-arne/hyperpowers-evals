import json
import unittest

from hourly.report import build_report


def lines_of(out):
    return out.splitlines()


class BuildReportTests(unittest.TestCase):
    def test_per_hour_counts(self):
        recs = [(9, "INFO", "a"), (9, "WARN", "b"), (10, "INFO", "c")]
        rows = [json.loads(l) for l in lines_of(build_report(recs))]
        self.assertEqual(rows[9], {"hour": 9, "count": 2})
        self.assertEqual(rows[10], {"hour": 10, "count": 1})

    def test_zero_filled(self):
        rows = [json.loads(l) for l in lines_of(build_report([(5, "I", "x")]))]
        self.assertEqual(len(rows), 24)
        for r in rows:
            if r["hour"] != 5:
                self.assertEqual(r["count"], 0)

    def test_empty_input(self):
        out = build_report([])
        self.assertIsInstance(out, str)
        self.assertEqual(
            out, "".join(json.dumps({"hour": h, "count": 0}) + "\n" for h in range(24))
        )

    def test_ascending_order(self):
        recs = [(23, "I", "a"), (0, "I", "b"), (12, "I", "c")]
        hours = [json.loads(l)["hour"] for l in lines_of(build_report(recs))]
        self.assertEqual(hours, list(range(24)))

    def test_lines_are_json_with_exact_keys_and_newline(self):
        out = build_report([(1, "I", "a")])
        self.assertTrue(out.endswith("\n"))
        for l in out.splitlines():
            self.assertEqual(set(json.loads(l)), {"hour", "count"})
        self.assertIn('{"hour": 1, "count": 1}\n', out)


if __name__ == "__main__":
    unittest.main()
