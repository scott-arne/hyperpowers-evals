import unittest

from retrykit import delays


class Delays(unittest.TestCase):
    def test_count(self):
        self.assertEqual(len(delays(5, seed=1)), 5)

    def test_cap(self):
        self.assertTrue(all(d <= 8.0 for d in delays(20, seed=2)))
