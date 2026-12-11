import os
import subprocess
import sys
import unittest

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run_cli(text):
    return subprocess.run(
        [sys.executable, "-m", "wordtool"],
        input=text,
        capture_output=True,
        text=True,
        cwd=REPO_ROOT,
    )


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        result = run_cli("one two\nthree four\n")
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.stderr, "")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        result = run_cli("")
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.stderr, "")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
