import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_counts_by_hour(self):
        records = [(9, "INFO", "a"), (9, "WARN", "b"), (14, "ERROR", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_only_hours_with_records(self):
        records = [(1, "INFO", "a"), (5, "INFO", "b"), (5, "WARN", "c")]
        result = hourly_counts(records)
        self.assertEqual(result, {1: 1, 5: 2})
        for hour in (2, 3, 4):
            self.assertNotIn(hour, result)


class RenderTableTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_sorted_and_padded(self):
        self.assertEqual(render_table({14: 1, 9: 2, 0: 3}), "00  3\n09  2\n14  1")


if __name__ == "__main__":
    unittest.main()
