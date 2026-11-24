import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_empty_input_returns_empty_dict(self):
        self.assertEqual(hourly_counts([]), {})

    def test_counts_per_hour_only_for_hours_with_records(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
            (9, "WARN", "d"),
        ]
        result = hourly_counts(records)
        self.assertEqual(result, {9: 3, 14: 1})
        self.assertIsInstance(result, dict)

    def test_accepts_any_iterable(self):
        self.assertEqual(hourly_counts(iter([(0, "INFO", "x")])), {0: 1})


class RenderTableTest(unittest.TestCase):
    def test_empty_dict_returns_empty_string(self):
        self.assertEqual(render_table({}), "")

    def test_rows_zero_padded_two_spaces_no_trailing_newline(self):
        self.assertEqual(render_table({9: 3, 14: 12}), "09  3\n14  12")

    def test_rows_sorted_ascending_by_hour(self):
        self.assertEqual(render_table({23: 1, 0: 2, 5: 7}), "00  2\n05  7\n23  1")


if __name__ == "__main__":
    unittest.main()
