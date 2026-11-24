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
            main([fh.name])
        self.assertTrue(out.getvalue().startswith("3 "))

    def test_stdin(self):
        out = io.StringIO()
        with mock.patch("sys.stdin", io.StringIO("one two  three four")):
            with redirect_stdout(out):
                code = main([])
        self.assertEqual(out.getvalue().strip(), "4")
        self.assertEqual(code, 0)

    def test_missing_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b")
        self.addCleanup(os.unlink, fh.name)
        missing = fh.name + ".nope"
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = main([missing, fh.name])
        self.assertEqual(code, 1)
        self.assertTrue(err.getvalue().startswith(missing + ": "))
        self.assertIn("No such file", err.getvalue())
        self.assertTrue(out.getvalue().startswith("2 "))
