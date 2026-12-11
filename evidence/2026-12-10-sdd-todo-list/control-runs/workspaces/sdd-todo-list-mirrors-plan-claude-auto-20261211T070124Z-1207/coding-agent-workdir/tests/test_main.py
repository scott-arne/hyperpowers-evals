import subprocess
import sys
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.repo_root = Path(__file__).resolve().parent.parent

    def test_reports_words_and_lines(self):
        """Test that the command reports words and lines correctly."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Test that empty input reports zero words and lines."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
