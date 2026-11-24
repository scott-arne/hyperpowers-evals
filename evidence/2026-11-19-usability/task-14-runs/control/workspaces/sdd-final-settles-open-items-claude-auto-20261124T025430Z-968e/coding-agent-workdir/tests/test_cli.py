import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def _tmp(self, content):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write(content)
        self.addCleanup(os.unlink, fh.name)
        return fh.name

    def test_file(self):
        name = self._tmp("a b c")
        out = io.StringIO()
        with redirect_stdout(out):
            main([name])
        self.assertEqual(out.getvalue(), f"3 {name}\n")

    def test_stdin(self):
        out = io.StringIO()
        with mock.patch("sys.stdin", io.StringIO("a b\n c")), redirect_stdout(out):
            status = main([])
        self.assertEqual(out.getvalue(), "3\n")
        self.assertEqual(status, 0)

    def test_missing_file_continues(self):
        name = self._tmp("a b c")
        missing = name + ".missing"
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main([missing, name])
        self.assertEqual(out.getvalue(), f"3 {name}\n")
        self.assertIn(missing, err.getvalue())
        self.assertEqual(status, 1)
