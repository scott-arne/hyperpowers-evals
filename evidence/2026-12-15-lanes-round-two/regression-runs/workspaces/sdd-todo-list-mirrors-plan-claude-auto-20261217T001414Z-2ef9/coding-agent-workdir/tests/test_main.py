import sys
import subprocess
import unittest
import os


# Root directory of the repository
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _run_wordtool(input_text):
    """Run the wordtool module with the given input from the repo root."""
    return subprocess.run(
        [sys.executable, "-m", "wordtool"],
        input=input_text,
        capture_output=True,
        text=True,
        cwd=ROOT
    )


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        """Test that command-line entry point reports words and lines."""
        result = _run_wordtool("one two\nthree four\n")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Test that empty input reports 0 words and 0 lines."""
        result = _run_wordtool("")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.stderr, "")
