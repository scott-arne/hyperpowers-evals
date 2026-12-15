import sys
import subprocess
import unittest
from pathlib import Path


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        repo_root = Path(__file__).parent.parent
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=str(repo_root)
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.stderr, "")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        repo_root = Path(__file__).parent.parent
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=str(repo_root)
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.stderr, "")
        self.assertEqual(result.returncode, 0)


if __name__ == '__main__':
    unittest.main()
