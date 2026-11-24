import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_counts_per_hour(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
        ]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_missing_hours_absent(self):
        result = hourly_counts([(0, "INFO", "x"), (23, "INFO", "y")])
        self.assertEqual(result, {0: 1, 23: 1})
        self.assertNotIn(12, result)

    def test_accepts_iterator(self):
        self.assertEqual(hourly_counts(iter([(5, "INFO", "x")])), {5: 1})


class RenderTableTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_rows_sorted_and_padded(self):
        self.assertEqual(render_table({14: 1, 9: 3}), "09  3\n14  1")

    def test_only_present_hours(self):
        self.assertEqual(render_table({0: 1, 23: 12}), "00  1\n23  12")


if __name__ == "__main__":
    unittest.main()
