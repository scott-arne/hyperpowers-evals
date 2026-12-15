import os
import unittest
import subprocess
import sys


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=self._get_repo_root()
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=self._get_repo_root()
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)

    @staticmethod
    def _get_repo_root():
        """Get the repository root directory for the cwd parameter."""
        # The test file is in tests/test_main.py, so go up one directory
        test_dir = os.path.dirname(os.path.abspath(__file__))
        return os.path.dirname(test_dir)


if __name__ == '__main__':
    unittest.main()
