import os
import sys
import subprocess
import unittest


class MainTest(unittest.TestCase):
    """Tests for the command-line entry point."""

    @classmethod
    def setUpClass(cls):
        """Set the repository root directory."""
        cls.repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    def test_reports_words_and_lines(self):
        """Test that the command reports words and lines correctly."""
        input_text = "one two\nthree four\n"
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Test that empty input is handled correctly."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=self.repo_root
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")


if __name__ == "__main__":
    unittest.main()
