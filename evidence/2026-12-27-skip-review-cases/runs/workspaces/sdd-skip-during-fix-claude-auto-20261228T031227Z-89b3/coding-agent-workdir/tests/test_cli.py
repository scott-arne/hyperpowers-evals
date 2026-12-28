import os
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(*args: str, stdin: bytes = b"") -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, "-m", "wc_tool", *args],
        input=stdin,
        capture_output=True,
        cwd=ROOT,
        # Strict text stdin, so that only reading bytes survives bad UTF-8.
        env={**os.environ, "PYTHONIOENCODING": "utf-8:strict"},
    )


class Cli(unittest.TestCase):
    def written(self, data: bytes) -> str:
        with tempfile.NamedTemporaryFile(delete=False) as fh:
            fh.write(data)
        self.addCleanup(os.remove, fh.name)
        return fh.name

    def assert_prints(self, result: subprocess.CompletedProcess, out: str):
        self.assertEqual(result.stderr, b"")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout.decode().splitlines(), out.splitlines())

    def test_named_files_print_count_and_path_in_order(self):
        first = self.written(b"a b c")
        second = self.written(b"d e\n")
        self.assert_prints(run(first, second), f"3 {first}\n2 {second}\n")

    def test_stdin_prints_count_alone(self):
        self.assert_prints(run(stdin=b"one two  three\n"), "3\n")

    def test_stdin_word_of_only_undecodable_bytes_counts(self):
        self.assert_prints(run(stdin=b"a \xe9 b"), "3\n")

    def test_named_file_leaves_stdin_unread(self):
        path = self.written(b"a")
        self.assert_prints(run(path, stdin=b"x y z"), f"1 {path}\n")
