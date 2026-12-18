import unittest
import subprocess
import sys
import os


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class MainTest(unittest.TestCase):
    def _run(self, text):
        return subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=text,
            capture_output=True,
            text=True,
            cwd=ROOT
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
