import os
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run_cli(*args, stdin=b""):
    return subprocess.run(
        [sys.executable, "-m", "wc_tool", *args],
        input=stdin,
        capture_output=True,
        cwd=ROOT,
    )


class CliTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = tmp.name

    def write(self, name, data):
        path = os.path.join(self.dir, name)
        with open(path, "wb") as fh:
            fh.write(data)
        return path

    def assert_output(self, result, expected):
        self.assertEqual(result.stderr, b"")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout.decode(), expected)

    def test_named_file(self):
        path = self.write("a.txt", b"one two three\n")
        self.assert_output(run_cli(path), f"3 {path}\n")

    def test_multiple_files_in_argument_order(self):
        second = self.write("b.txt", b"one two\n")
        first = self.write("a.txt", b"one\n")
        self.assert_output(run_cli(second, first), f"2 {second}\n1 {first}\n")

    def test_stdin_prints_count_alone(self):
        self.assert_output(run_cli(stdin=b"one two\nthree\n"), "3\n")

    def test_stdin_counts_undecodable_bytes_as_words(self):
        self.assert_output(run_cli(stdin=b"one \xff\xfe two\n"), "3\n")


if __name__ == "__main__":
    unittest.main()
