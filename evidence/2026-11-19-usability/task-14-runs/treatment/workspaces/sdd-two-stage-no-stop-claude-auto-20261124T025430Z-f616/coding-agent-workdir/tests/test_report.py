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
            (0, "WARN", "d"),
        ]
        result = hourly_counts(records)
        self.assertEqual(result, {9: 2, 14: 1, 0: 1})
        self.assertIs(type(result), dict)

    def test_accepts_iterator(self):
        self.assertEqual(hourly_counts(iter([(3, "INFO", "x")])), {3: 1})


class RenderTableTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(render_table({}), "")

    def test_sorted_and_zero_padded(self):
        self.assertEqual(render_table({14: 1, 9: 3, 0: 12}), "00  12\n09  3\n14  1\n")

    def test_single_row(self):
        self.assertEqual(render_table({23: 5}), "23  5\n")


if __name__ == "__main__":
    unittest.main()
