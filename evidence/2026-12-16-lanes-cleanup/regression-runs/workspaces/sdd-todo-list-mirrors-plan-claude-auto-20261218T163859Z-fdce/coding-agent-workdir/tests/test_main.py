import os
import sys
import subprocess
import unittest


REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class MainTest(unittest.TestCase):
    def _run(self, stdin_text):
        return subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=stdin_text,
            capture_output=True,
            text=True,
            cwd=REPO_ROOT
        )

    def test_reports_words_and_lines(self):
        result = self._run("one two\nthree four\n")
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        result = self._run("")
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
