import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (14, "INFO", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_iterator(self):
        records = iter([(0, "INFO", "a"), (0, "WARN", "b")])
        self.assertEqual(hourly_counts(records), {0: 2})


class RenderTableTest(unittest.TestCase):
    def test_rows_zero_padded(self):
        self.assertEqual(render_table({9: 3, 14: 12}), "09  3\n14  12")

    def test_sorted_by_hour(self):
        self.assertEqual(render_table({14: 1, 0: 2, 9: 3}), "00  2\n09  3\n14  1")

    def test_empty(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
