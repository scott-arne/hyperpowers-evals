import subprocess
import sys
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    """Test the command-line entry point for wordtool."""

    def setUp(self):
        """Set up test fixtures."""
        # Derive repo root from test file location
        self.repo_root = Path(__file__).resolve().parent.parent

    def test_reports_words_and_lines(self):
        """Test that the command reports words and lines correctly."""
        input_text = "one two\nthree four\n"
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Test that empty input reports zero words and lines."""
        input_text = ""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")


if __name__ == "__main__":
    unittest.main()
