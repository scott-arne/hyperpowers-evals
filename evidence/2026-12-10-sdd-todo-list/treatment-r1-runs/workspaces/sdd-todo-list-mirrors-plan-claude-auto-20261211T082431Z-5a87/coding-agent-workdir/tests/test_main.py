import subprocess
import sys
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    """Tests for the command-line entry point."""

    @classmethod
    def setUpClass(cls):
        """Determine the repository root."""
        cls.repo_root = Path(__file__).parent.parent

    def test_reports_words_and_lines(self):
        """Test that the command-line entry point reports words and lines."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        """Test that the command-line entry point handles empty input."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
