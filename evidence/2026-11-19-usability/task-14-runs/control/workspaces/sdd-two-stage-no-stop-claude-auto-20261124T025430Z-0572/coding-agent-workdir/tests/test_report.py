import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(9, "INFO", "a"), (9, "WARN", "b"), (14, "INFO", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_only_hours_with_records(self):
        self.assertNotIn(0, hourly_counts([(23, "INFO", "x")]))


class RenderTableTest(unittest.TestCase):
    def test_sorted_rows_zero_padded(self):
        self.assertEqual(render_table({14: 2, 9: 10}), "09  10\n14  2")

    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_single_row_no_trailing_newline(self):
        self.assertEqual(render_table({0: 1}), "00  1")
