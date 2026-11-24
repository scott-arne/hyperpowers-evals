import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_counts_per_hour_only_hours_with_records(self):
        records = [
            (13, "INFO", "a"),
            (7, "WARN", "b"),
            (13, "ERROR", "c"),
            (13, "INFO", "d"),
        ]
        result = hourly_counts(records)
        self.assertEqual(result, {13: 3, 7: 1})
        self.assertNotIn(8, result)

    def test_boundary_hours(self):
        self.assertEqual(
            hourly_counts([(0, "INFO", "a"), (23, "INFO", "b")]), {0: 1, 23: 1}
        )


class RenderTableTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_single_digit_hour_padded(self):
        self.assertEqual(render_table({7: 3}), "07  3")

    def test_sorted_ascending_no_trailing_newline(self):
        self.assertEqual(
            render_table({13: 12, 0: 1, 7: 3}), "00  1\n07  3\n13  12"
        )


if __name__ == "__main__":
    unittest.main()
