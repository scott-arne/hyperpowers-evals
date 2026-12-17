import sys
import subprocess
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures, ensuring repo root as cwd for subprocess."""
        # Get the repo root from the test file path
        # tests/test_main.py -> repo root
        self.repo_root = str(Path(__file__).parent.parent.resolve())

    def test_reports_words_and_lines(self):
        """Test that wordtool counts words and lines correctly."""
        input_text = "one two\nthree four\n"
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        """Test that wordtool handles empty input correctly."""
        input_text = ""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)


if __name__ == '__main__':
    unittest.main()
