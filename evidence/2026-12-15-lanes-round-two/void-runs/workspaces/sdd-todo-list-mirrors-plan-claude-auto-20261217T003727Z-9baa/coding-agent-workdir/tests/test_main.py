import unittest
import subprocess
import sys


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        """main reports words and lines from stdin"""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """main handles empty input"""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")

    def test_mixed_line_endings(self):
        """main handles CRLF and blank lines"""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="One, two\r\n\r\nthree",
            capture_output=True,
            text=True
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "3 words, 2 lines\n")


if __name__ == "__main__":
    unittest.main()
