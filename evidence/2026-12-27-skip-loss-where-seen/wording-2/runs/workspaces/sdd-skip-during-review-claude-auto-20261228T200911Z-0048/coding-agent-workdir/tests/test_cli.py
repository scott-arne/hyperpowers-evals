import errno
import os
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def invoke(*args: str, stdin: bytes = b"") -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, "-m", "wc_tool", *args],
        cwd=ROOT,
        input=stdin,
        capture_output=True,
    )


def run(*args: str, stdin: bytes = b"") -> str:
    done = invoke(*args, stdin=stdin)
    done.check_returncode()
    return done.stdout.decode("utf-8")


class Cli(unittest.TestCase):
    def written(self, data: bytes) -> str:
        with tempfile.NamedTemporaryFile(delete=False) as fh:
            fh.write(data)
        self.addCleanup(os.remove, fh.name)
        return fh.name

    def test_one_file(self):
        path = self.written(b"a b c\n")
        self.assertEqual(run(path), f"3 {path}\n")

    def test_several_files_in_argument_order(self):
        first = self.written(b"a b c")
        second = self.written(b"d")
        self.assertEqual(run(second, first), f"1 {second}\n3 {first}\n")

    def test_undecodable_bytes_in_a_named_file_are_a_word(self):
        path = self.written(b"a \xff b")
        self.assertEqual(run(path), f"3 {path}\n")

    def test_missing_file_is_reported_and_the_rest_are_counted(self):
        good = self.written(b"a b c")
        missing = good + ".missing"
        done = invoke(missing, good)
        self.assertEqual(done.stdout.decode("utf-8"), f"3 {good}\n")
        self.assertEqual(
            done.stderr.decode("utf-8"),
            f"wc_tool: {missing}: {os.strerror(errno.ENOENT)}\n",
        )
        self.assertEqual(done.returncode, 1)

    def test_stdin_when_no_file_is_named(self):
        self.assertEqual(run(stdin=b"one two\nthree\n"), "3\n")

    def test_undecodable_bytes_on_stdin_are_a_word(self):
        self.assertEqual(run(stdin=b"a \xe9 b"), "3\n")


if __name__ == "__main__":
    unittest.main()
