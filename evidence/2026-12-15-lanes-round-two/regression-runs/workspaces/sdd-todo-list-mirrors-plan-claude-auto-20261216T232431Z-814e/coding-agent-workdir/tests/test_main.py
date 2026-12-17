"""Tests for the command-line entry point."""

import os
import subprocess
import sys
import unittest


class MainTest(unittest.TestCase):
    """Test the __main__ module."""

    def setUp(self):
        """Set up the repo root for subprocess cwd."""
        self.repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    def test_reports_words_and_lines(self):
        """Test that the command reports words and lines correctly."""
        input_text = "one two\nthree four\n"
        expected_output = "4 words, 2 lines\n"

        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root
        )

        self.assertEqual(result.stdout, expected_output)
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        """Test that empty input reports 0 words and 0 lines."""
        input_text = ""
        expected_output = "0 words, 0 lines\n"

        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root
        )

        self.assertEqual(result.stdout, expected_output)
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
