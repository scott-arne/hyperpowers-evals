import os
import signal
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run_cli(*args: str, stdin: bytes = b"") -> str:
    result = subprocess.run(
        [sys.executable, "-m", "wc_tool", *args],
        cwd=ROOT,
        input=stdin,
        capture_output=True,
        check=True,
    )
    return result.stdout.decode()


def run_cli_unchecked(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, "-m", "wc_tool", *args],
        cwd=ROOT,
        capture_output=True,
    )


class Cli(unittest.TestCase):
    def written(self, data: bytes) -> str:
        with tempfile.NamedTemporaryFile(delete=False) as fh:
            fh.write(data)
        self.addCleanup(os.remove, fh.name)
        return fh.name

    def test_prints_count_and_path_for_each_file(self):
        first = self.written(b"a b c\n")
        second = self.written(b"a \xe9 b")
        self.assertEqual(
            run_cli(first, second), f"3 {first}\n3 {second}\n"
        )

    def test_prints_count_alone_for_stdin(self):
        self.assertEqual(run_cli(stdin=b"one two  three\n"), "3\n")

    def test_undecodable_stdin_bytes_are_a_word(self):
        self.assertEqual(run_cli(stdin=b"a \xe9 b"), "3\n")

    def test_non_ascii_space_on_stdin_does_not_separate(self):
        self.assertEqual(run_cli(stdin="10\u00a0km".encode()), "1\n")

    def test_missing_file_is_reported_and_later_files_are_counted(self):
        first = self.written(b"a b c\n")
        last = self.written(b"d e\n")
        with tempfile.TemporaryDirectory() as directory:
            missing = os.path.join(directory, "missing")
            result = run_cli_unchecked(first, missing, last)
        self.assertEqual(
            result.stdout.decode().splitlines(),
            [f"3 {first}", f"2 {last}"],
        )
        errors = result.stderr.decode().splitlines()
        self.assertEqual(len(errors), 1, errors)
        self.assertTrue(errors[0].startswith(f"wc_tool: {missing}: "), errors)
        self.assertEqual(result.returncode, 1)

    def test_directory_is_reported_and_later_files_are_counted(self):
        good = self.written(b"a b\n")
        with tempfile.TemporaryDirectory() as directory:
            result = run_cli_unchecked(directory, good)
        self.assertEqual(result.stdout.decode().splitlines(), [f"2 {good}"])
        errors = result.stderr.decode()
        self.assertTrue(errors.startswith(f"wc_tool: {directory}: "), errors)
        self.assertNotIn("Traceback", errors)
        self.assertEqual(result.returncode, 1)

    @unittest.skipUnless(hasattr(signal, "SIGPIPE"), "needs SIGPIPE")
    def test_closed_output_pipe_is_quiet(self):
        process = subprocess.Popen(
            [sys.executable, "-m", "wc_tool"],
            cwd=ROOT,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        # Closed before any input is sent, so the write is sure to fail.
        process.stdout.close()
        _, errors = process.communicate(b"a b\n")
        self.assertEqual(errors, b"")


if __name__ == "__main__":
    unittest.main()
