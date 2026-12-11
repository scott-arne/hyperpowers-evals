import unittest
import subprocess
import sys
import os


class MainTest(unittest.TestCase):
    def test_reports_words_and_lines(self):
        """Test that the command reads input and reports word and line counts."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
            cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        )
        self.assertEqual(result.stdout, "4 words, 2 lines\n")
        self.assertEqual(result.stderr, "")
        self.assertEqual(result.returncode, 0)

    def test_empty_input(self):
        """Test that empty input reports zero counts."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
            cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        )
        self.assertEqual(result.stdout, "0 words, 0 lines\n")
        self.assertEqual(result.stderr, "")
        self.assertEqual(result.returncode, 0)


if __name__ == '__main__':
    unittest.main()
