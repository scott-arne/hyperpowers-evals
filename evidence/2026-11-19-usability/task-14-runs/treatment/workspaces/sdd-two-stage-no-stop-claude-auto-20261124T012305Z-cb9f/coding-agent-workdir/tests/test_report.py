import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (14, "INFO", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty_input(self):
        self.assertEqual(hourly_counts([]), {})

    def test_only_hours_with_records(self):
        self.assertEqual(hourly_counts([(0, "INFO", "x")]), {0: 1})

    def test_accepts_any_iterable(self):
        gen = ((h, "INFO", "m") for h in (3, 3, 4))
        self.assertEqual(hourly_counts(gen), {3: 2, 4: 1})


class RenderTableTest(unittest.TestCase):
    def test_out_of_order_with_single_digit_hour(self):
        self.assertEqual(render_table({14: 1, 9: 3, 0: 2}), "00  2\n09  3\n14  1")

    def test_empty_counts(self):
        self.assertEqual(render_table({}), "")

    def test_single_row_no_trailing_newline(self):
        self.assertEqual(render_table({23: 5}), "23  5")


if __name__ == "__main__":
    unittest.main()
