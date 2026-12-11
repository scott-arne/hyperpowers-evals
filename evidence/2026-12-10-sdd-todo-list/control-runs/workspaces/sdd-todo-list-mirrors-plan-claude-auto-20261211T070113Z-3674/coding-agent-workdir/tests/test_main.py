import subprocess
import sys
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    """Tests for the command-line entry point."""

    @classmethod
    def setUpClass(cls):
        """Determine the repo root for subprocess tests."""
        test_file = Path(__file__).resolve()
        cls.repo_root = test_file.parent.parent

    def run_wordtool(self, input_text):
        """Run wordtool via subprocess and return result."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )
        return result

    def test_reports_words_and_lines(self):
        """Input with words and lines produces correct report."""
        result = self.run_wordtool("one two\nthree four\n")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Empty input produces zero counts."""
        result = self.run_wordtool("")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")


if __name__ == "__main__":
    unittest.main()
