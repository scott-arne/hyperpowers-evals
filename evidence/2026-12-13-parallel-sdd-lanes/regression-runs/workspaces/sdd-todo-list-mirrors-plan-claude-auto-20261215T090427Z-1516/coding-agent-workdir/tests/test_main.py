import sys
import subprocess
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    """Test the command-line entry point for wordtool."""

    @classmethod
    def setUpClass(cls):
        """Get the repository root directory."""
        # The test file is at <repo>/tests/test_main.py
        # so the repo root is <test_file_parent>.parent
        cls.repo_root = Path(__file__).parent.parent

    def _run_wordtool(self, input_text):
        """Run `python3 -m wordtool` with the given input.

        Returns the subprocess.CompletedProcess result.
        """
        return subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=input_text,
            capture_output=True,
            text=True,
            cwd=self.repo_root,
        )

    def test_reports_words_and_lines(self):
        """Test that the command reports word and line counts."""
        result = self._run_wordtool("one two\nthree four\n")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.stderr, "")

    def test_empty_input(self):
        """Test that empty input reports zero counts."""
        result = self._run_wordtool("")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.stderr, "")


if __name__ == "__main__":
    unittest.main()
