import os
import sys
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class MainTest(unittest.TestCase):
    """Test the __main__ module that provides the command-line entry point."""

    def test_reports_words_and_lines(self):
        """Test that the command reads input and outputs words and lines."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=ROOT
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        """Test that empty input reports 0 words and 0 lines."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=ROOT
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_non_utf8_input_does_not_crash(self):
        """Test that bytes that are not valid UTF-8 are still counted."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=b"caf\xe9\n",
            capture_output=True,
            cwd=ROOT
        )
        self.assertEqual(result.stdout, b"1 words, 1 lines\n")
        self.assertEqual(result.returncode, 0)
