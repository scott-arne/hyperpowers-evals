import pathlib
import subprocess
import sys
import unittest

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        """main reads stdin and reports word and line counts."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=REPO_ROOT
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        """main handles empty input."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=REPO_ROOT
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
