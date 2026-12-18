import os
import subprocess
import sys
import unittest

# Derive the repository root from this test file's location
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        """Test that the module reports words and lines correctly."""
        input_text = "one two\nthree four\n"
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=REPO_ROOT
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Test that empty input produces the correct report."""
        input_text = ""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=REPO_ROOT
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
