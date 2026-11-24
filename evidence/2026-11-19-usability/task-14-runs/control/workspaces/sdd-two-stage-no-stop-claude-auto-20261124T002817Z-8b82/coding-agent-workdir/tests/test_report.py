import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTests(unittest.TestCase):
    def test_empty_returns_empty_dict(self):
        self.assertEqual(hourly_counts([]), {})

    def test_counts_per_hour_only_for_hours_with_records(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
            (0, "WARN", "d"),
        ]
        result = hourly_counts(records)
        self.assertEqual(result, {0: 1, 9: 2, 14: 1})
        self.assertIs(type(result), dict)

    def test_accepts_any_iterable(self):
        records = ((h, "INFO", "m") for h in (3, 3, 23))
        self.assertEqual(hourly_counts(records), {3: 2, 23: 1})


class RenderTableTests(unittest.TestCase):
    def test_empty_returns_empty_string(self):
        self.assertEqual(render_table({}), "")

    def test_single_row_zero_padded_no_trailing_newline(self):
        self.assertEqual(render_table({9: 3}), "09  3")

    def test_rows_sorted_by_hour_from_unordered_dict(self):
        counts = {14: 1, 0: 12, 9: 3}
        self.assertEqual(render_table(counts), "00  12\n09  3\n14  1")


if __name__ == "__main__":
    unittest.main()
