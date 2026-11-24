import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(9, "INFO", "a"), (9, "ERROR", "b"), (14, "INFO", "c")]
        self.assertEqual(hourly_counts(records), {9: 2, 14: 1})

    def test_empty_input(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_iterator(self):
        records = iter([(0, "INFO", "a"), (0, "INFO", "b")])
        self.assertEqual(hourly_counts(records), {0: 2})

    def test_returns_plain_dict(self):
        self.assertIs(type(hourly_counts([(1, "INFO", "a")])), dict)


class RenderTableTest(unittest.TestCase):
    def test_rows_sorted_by_hour(self):
        self.assertEqual(render_table({14: 1, 9: 2}), "09  2\n14  1")

    def test_empty_counts(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
