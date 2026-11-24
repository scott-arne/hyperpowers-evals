import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTest(unittest.TestCase):
    def test_counts_per_hour(self):
        records = [
            ("09", "INFO", "a"),
            ("09", "ERROR", "b"),
            ("10", "INFO", "c"),
        ]
        self.assertEqual(hourly_counts(records), {"09": 2, "10": 1})

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})


class RenderTableTest(unittest.TestCase):
    def test_rows_in_hour_order(self):
        self.assertEqual(render_table({"10": 1, "09": 3}), "09  3\n10  1")

    def test_empty(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
