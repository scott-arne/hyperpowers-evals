import subprocess
import sys
import unittest


class MainTest(unittest.TestCase):
    """Tests for the wordtool command-line entry point."""

    def test_reports_words_and_lines(self):
        """Test that the command reports words and lines correctly."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="one two\nthree four\n",
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "4 words, 2 lines\n")

    def test_empty_input(self):
        """Test that the command handles empty input correctly."""
        result = subprocess.run(
            [sys.executable, "-m", "wordtool"],
            input="",
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "0 words, 0 lines\n")


if __name__ == "__main__":
    unittest.main()
