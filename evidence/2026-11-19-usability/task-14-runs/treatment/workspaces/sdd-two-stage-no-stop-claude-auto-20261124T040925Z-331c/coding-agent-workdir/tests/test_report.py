import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [(1, "INFO", "a"), (1, "ERROR", "b"), (14, "INFO", "c")]
        self.assertEqual(hourly_counts(records), {1: 2, 14: 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_iterator(self):
        self.assertEqual(hourly_counts(iter([(0, "INFO", "x")])), {0: 1})


class RenderTableTest(unittest.TestCase):
    def test_sorted_padded_rows(self):
        self.assertEqual(render_table({14: 1, 1: 12}), "01  12\n14  1")

    def test_empty(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
