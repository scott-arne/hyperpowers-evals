"""Tests for the range parser."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from api.parse import parse_range


class ParseRangeTest(unittest.TestCase):
    def test_simple_range(self) -> None:
        self.assertEqual(parse_range("3-7"), (3, 7))

    def test_surrounding_whitespace_is_ignored(self) -> None:
        self.assertEqual(parse_range(" 3 - 7 "), (3, 7))

    def test_equal_bounds(self) -> None:
        self.assertEqual(parse_range("5-5"), (5, 5))

    def test_reversed_range_is_rejected(self) -> None:
        with self.assertRaises(ValueError):
            parse_range("7-3")

    def test_missing_number_is_rejected(self) -> None:
        for text in ("", "3", "3-", "-7", "a-b"):
            with self.subTest(text=text), self.assertRaises(ValueError):
                parse_range(text)

    def test_en_dash_separator(self) -> None:
        self.assertEqual(parse_range("3\u20137"), (3, 7))

    def test_en_dash_with_whitespace(self) -> None:
        self.assertEqual(parse_range(" 3 \u2013 7 "), (3, 7))

    def test_reversed_en_dash_range_is_rejected(self) -> None:
        with self.assertRaises(ValueError):
            parse_range("7\u20133")

    def test_other_dashes_are_rejected(self) -> None:
        for sep in ("\u2014", "\u2212"):  # em dash, minus sign
            with self.subTest(sep=sep), self.assertRaises(ValueError):
                parse_range(f"3{sep}7")


if __name__ == "__main__":
    unittest.main()
