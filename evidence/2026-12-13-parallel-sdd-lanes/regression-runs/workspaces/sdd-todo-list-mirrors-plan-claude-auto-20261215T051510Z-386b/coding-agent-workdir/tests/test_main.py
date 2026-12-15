import sys
import subprocess
import unittest
import os


class MainTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        """Compute the repository root from this test file's location."""
        # This test file is at tests/test_main.py
        # The repository root is two levels up
        cls.repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    def test_reports_words_and_lines(self):
        """Test that the command-line tool reports words and lines correctly."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=self.repo_root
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
            cwd=self.repo_root
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
