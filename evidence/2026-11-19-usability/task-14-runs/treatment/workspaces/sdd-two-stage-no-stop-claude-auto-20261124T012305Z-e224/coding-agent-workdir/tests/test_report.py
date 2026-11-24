import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (14, "INFO", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})


class RenderTableTest(unittest.TestCase):
    def test_rows_sorted_by_hour_without_trailing_newline(self):
        self.assertEqual(render_table({14: 12, 9: 3}), "09  3\n14  12")

    def test_single_row(self):
        self.assertEqual(render_table({0: 1}), "00  1")

    def test_empty(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
