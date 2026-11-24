import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
        ]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_iterator_and_returns_dict(self):
        result = hourly_counts(iter([(0, "INFO", "x")]))
        self.assertIs(type(result), dict)
        self.assertEqual(result, {0: 1})


class RenderTableTest(unittest.TestCase):
    def test_rows_zero_padded_two_spaces(self):
        self.assertEqual(render_table({9: 3, 14: 12}), "09  3\n14  12")

    def test_sorted_regardless_of_insertion_order(self):
        self.assertEqual(
            render_table({14: 1, 0: 2, 9: 3}), "00  2\n09  3\n14  1"
        )

    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_single_row_no_trailing_newline(self):
        self.assertEqual(render_table({23: 1}), "23  1")


if __name__ == "__main__":
    unittest.main()
