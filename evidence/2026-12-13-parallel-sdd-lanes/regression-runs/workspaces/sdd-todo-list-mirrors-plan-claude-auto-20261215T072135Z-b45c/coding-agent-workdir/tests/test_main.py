import unittest
import subprocess
import sys
from pathlib import Path


class MainTest(unittest.TestCase):
    def setUp(self):
        """Set the cwd to the repository root derived from the test file's location."""
        self.repo_root = str(Path(__file__).parent.parent)

    def test_reports_words_and_lines(self):
        """Running wordtool as a module should report words and lines."""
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
        """Running wordtool with empty input should report 0 words and 0 lines."""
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


if __name__ == "__main__":
    unittest.main()
