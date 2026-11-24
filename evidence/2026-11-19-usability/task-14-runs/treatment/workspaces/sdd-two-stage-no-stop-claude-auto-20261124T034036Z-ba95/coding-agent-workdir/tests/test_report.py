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

    def test_only_hours_with_records(self):
        result = hourly_counts([(0, "INFO", "a"), (23, "INFO", "b")])
        self.assertEqual(sorted(result), [0, 23])

    def test_empty_input(self):
        self.assertEqual(hourly_counts([]), {})

    def test_accepts_any_iterable(self):
        gen = ((h, "INFO", "m") for h in (1, 1, 2))
        result = hourly_counts(gen)
        self.assertIs(type(result), dict)
        self.assertEqual(result, {1: 2, 2: 1})


class RenderTableTest(unittest.TestCase):
    def test_sorted_rows_exact_output(self):
        counts = {14: 12, 9: 3, 0: 1}
        self.assertEqual(render_table(counts), "00  1\n09  3\n14  12")

    def test_only_present_hours_no_trailing_newline(self):
        out = render_table({23: 2, 5: 1})
        self.assertEqual(out, "05  1\n23  2")
        self.assertFalse(out.endswith("\n"))

    def test_empty_dict(self):
        self.assertEqual(render_table({}), "")


if __name__ == "__main__":
    unittest.main()
