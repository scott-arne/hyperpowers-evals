import os
import subprocess
import sys
import unittest


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")

    def test_non_utf8_input_does_not_crash(self):
        env = dict(os.environ, LC_ALL="en_US.UTF-8", PYTHONUTF8="0")
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input=b"caf\xe9 ok\n",
            capture_output=True,
            env=env,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, b"2 words, 1 lines\n")


if __name__ == "__main__":
    unittest.main()
