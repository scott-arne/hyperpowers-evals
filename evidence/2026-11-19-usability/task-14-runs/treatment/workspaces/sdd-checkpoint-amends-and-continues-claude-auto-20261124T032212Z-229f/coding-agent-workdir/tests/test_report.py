import unittest

from hourly.report import format_jsonl, hourly_counts


class HourlyCountsTest(unittest.TestCase):
    def test_counts_across_hours(self):
        records = [(0, "INFO", "a"), (0, "WARN", "b"), (5, "INFO", "c"), (23, "ERROR", "d")]
        counts = hourly_counts(records)
        self.assertEqual(len(counts), 24)
        self.assertEqual([h for h, _ in counts], list(range(24)))
        self.assertEqual(dict(counts)[0], 2)
        self.assertEqual(dict(counts)[5], 1)
        self.assertEqual(dict(counts)[23], 1)
        self.assertEqual(dict(counts)[7], 0)

    def test_empty_input(self):
        self.assertEqual(hourly_counts([]), [(h, 0) for h in range(24)])


class FormatJsonlTest(unittest.TestCase):
    def test_exact_text(self):
        self.assertEqual(
            format_jsonl([(0, 2), (1, 0)]),
            '{"hour": 0, "count": 2}\n{"hour": 1, "count": 0}\n',
        )

    def test_empty(self):
        self.assertEqual(format_jsonl([]), "")


if __name__ == "__main__":
    unittest.main()
