import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def _tmp(self, text):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write(text)
        self.addCleanup(os.unlink, fh.name)
        return fh.name

    def test_file(self):
        name = self._tmp("a b c")
        out = io.StringIO()
        with redirect_stdout(out):
            main([name])
        self.assertTrue(out.getvalue().startswith("3 "))

    def test_stdin(self):
        out = io.StringIO()
        with mock.patch("sys.stdin", io.StringIO("one two")), redirect_stdout(out):
            status = main([])
        self.assertEqual(out.getvalue(), "2\n")
        self.assertEqual(status, 0)

    def test_two_files(self):
        a, b = self._tmp("a b c"), self._tmp("x y")
        out = io.StringIO()
        with redirect_stdout(out):
            status = main([a, b])
        self.assertEqual(out.getvalue().splitlines(), [f"3 {a}", f"2 {b}"])
        self.assertEqual(status, 0)

    def test_missing_file_then_good_file(self):
        good = self._tmp("a b")
        missing = os.path.join(tempfile.gettempdir(), "wc_no_such_file.txt")
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main([missing, good])
        self.assertEqual(status, 1)
        self.assertTrue(err.getvalue().startswith(f"wc: {missing}: "))
        self.assertEqual(out.getvalue(), f"2 {good}\n")
