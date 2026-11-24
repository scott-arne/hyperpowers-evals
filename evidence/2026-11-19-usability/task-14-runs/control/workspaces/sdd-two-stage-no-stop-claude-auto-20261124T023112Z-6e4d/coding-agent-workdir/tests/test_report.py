import unittest

from logstats.report import hourly_counts, render_table


class HourlyCountsTests(unittest.TestCase):
    def test_counts_per_hour_with_repeats(self):
        records = [
            (9, "INFO", "a"),
            (9, "ERROR", "b"),
            (14, "INFO", "c"),
            (9, "INFO", "d"),
            (0, "WARN", "e"),
            (14, "INFO", "f"),
        ]
        result = hourly_counts(records)
        self.assertEqual(result, {0: 1, 9: 3, 14: 2})
        self.assertIs(type(result), dict)

    def test_empty(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_generator(self):
        self.assertEqual(hourly_counts((h, "INFO", "m") for h in (3, 3)), {3: 2})


class RenderTableTests(unittest.TestCase):
    def test_sorted_zero_padded_rows(self):
        self.assertEqual(
            render_table({14: 2, 9: 3, 0: 1}),
            "00  1\n09  3\n14  2",
        )

    def test_empty(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
