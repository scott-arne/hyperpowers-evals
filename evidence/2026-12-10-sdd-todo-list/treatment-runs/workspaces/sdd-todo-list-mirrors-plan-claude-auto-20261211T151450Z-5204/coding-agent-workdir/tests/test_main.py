import sys
import subprocess
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures."""
        # Repo root is parent of tests directory
        self.repo_root = Path(__file__).parent.parent

    def test_reports_words_and_lines(self):
        """Test that the command-line entry point reports words and lines correctly."""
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
        """Test that the command-line entry point handles empty input."""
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
