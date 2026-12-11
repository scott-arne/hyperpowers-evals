import os
import subprocess
import sys
import unittest

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run_wordtool(data, env=None):
    return subprocess.run(
        [sys.executable, "-m", "wordtool"],
        input=data,
        capture_output=True,
        cwd=REPO_ROOT,
        env=env,
    )


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        result = run_wordtool(b"one two\nthree four\n")
        self.assertEqual(result.stdout, b"4 words, 2 lines\n")
        self.assertEqual(result.stderr, b"")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        result = run_wordtool(b"")
        self.assertEqual(result.stdout, b"0 words, 0 lines\n")
        self.assertEqual(result.stderr, b"")
        self.assertEqual(result.returncode, 0)

    def test_invalid_utf8_does_not_crash(self):
        # Force strict locale decoding: UTF-8 locale, UTF-8 mode off.
        env = dict(os.environ)
        env.pop("PYTHONIOENCODING", None)
        env["PYTHONUTF8"] = "0"
        env["LC_ALL"] = "en_US.UTF-8"
        result = run_wordtool(b"caf\xe9 ol\xe9\n", env=env)
        self.assertEqual(result.stdout, b"2 words, 1 lines\n")
        self.assertEqual(result.stderr, b"")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
