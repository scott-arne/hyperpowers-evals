import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_records_per_hour(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
            (9, "WARN", "d"),
        ]
        self.assertEqual(hourly_counts(records), {9: 3, 14: 1})

    def test_empty_input_returns_empty_dict(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_any_iterable(self):
        counts = hourly_counts(r for r in [(0, "INFO", "x"), (23, "INFO", "y")])
        self.assertIsInstance(counts, dict)
        self.assertEqual(counts, {0: 1, 23: 1})

    def test_omits_hours_without_records(self):
        counts = hourly_counts([(0, "INFO", "x"), (23, "INFO", "y")])
        self.assertNotIn(12, counts)
        self.assertEqual(sorted(counts), [0, 23])


class RenderTableTest(unittest.TestCase):
    def test_rows_sorted_by_hour_regardless_of_insertion_order(self):
        self.assertEqual(render_table({14: 1, 9: 3, 0: 2}), "00  2\n09  3\n14  1")

    def test_hour_is_zero_padded_to_two_digits(self):
        self.assertEqual(render_table({7: 5}), "07  5")

    def test_hour_23_and_double_digit_count(self):
        self.assertEqual(render_table({23: 12, 7: 3}), "07  3\n23  12")

    def test_empty_counts_render_empty_string(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
