import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (14, "WARN", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty_input(self):
        self.assertEqual(hourly_counts([]), {})

    def test_hours_without_records_absent(self):
        self.assertNotIn(10, hourly_counts([(9, "INFO", "a"), (11, "INFO", "b")]))


class RenderTableTest(unittest.TestCase):
    def test_rows_sorted_by_hour_zero_padded(self):
        self.assertEqual(render_table({14: 1, 9: 2}), "09  2\n14  1")

    def test_boundary_hours_render(self):
        self.assertEqual(render_table({0: 3, 23: 1}), "00  3\n23  1")

    def test_empty_counts_render_empty_string(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
