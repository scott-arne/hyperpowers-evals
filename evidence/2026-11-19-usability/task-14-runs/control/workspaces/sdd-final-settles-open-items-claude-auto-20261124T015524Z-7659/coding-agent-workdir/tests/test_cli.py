import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def test_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        self.addCleanup(os.unlink, fh.name)
        out = io.StringIO()
        with redirect_stdout(out):
            status = main([fh.name])
        self.assertEqual(status, 0)
        self.assertEqual(out.getvalue(), f"3 {fh.name}\n")

    def test_stdin(self):
        out = io.StringIO()
        with mock.patch("sys.stdin", io.StringIO("a b")), redirect_stdout(out):
            status = main([])
        self.assertEqual(status, 0)
        self.assertEqual(out.getvalue(), "2\n")

    def test_missing_file(self):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main(["/nonexistent/nope.txt"])
        self.assertEqual(status, 1)
        self.assertEqual(out.getvalue(), "")
        self.assertTrue(err.getvalue().startswith("wc_tool: /nonexistent/nope.txt: "))
